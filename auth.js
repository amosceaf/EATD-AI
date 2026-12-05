import { createAuthClient } from "https://esm.sh/@neon/auth@latest?bundle";

const AUTH_URL = "https://ep-dry-leaf-bhl34k4z.neonauth.c-10.eu-central-1.aws.neon.tech/eatd_ai/auth";
const authClient = createAuthClient(AUTH_URL);
const $ = (selector) => document.querySelector(selector);
const gate = $("#eatdAuthGate");
const emailForm = $("#eatdAuthEmailForm");
const codeForm = $("#eatdAuthCodeForm");
const emailInput = $("#eatdAuthEmail");
const codeInput = $("#eatdAuthCode");
const message = $("#eatdAuthMessage");
const sendButton = $("#eatdAuthSend");
const verifyButton = $("#eatdAuthVerify");
const signOutButton = $("#eatdSignOut");
let pendingEmail = "";

function setMessage(text, success = false) {
  message.textContent = text;
  message.classList.toggle("success", success);
}
function setBusy(button, busy, label) {
  button.disabled = busy;
  if (label) button.textContent = label;
}
function getError(error) {
  return error?.message || error?.error?.message || "Une erreur est survenue. Réessayez.";
}
function showAuthenticated(user) {
  if (!user?.id) throw new Error("La session n'a pas pu être confirmée.");
  gate.hidden = true;
  signOutButton.hidden = false;
  window.eatdUserProfile = { id: user.id, name: user.name || user.email || "Étudiant UVCI", email: user.email };
  const profileName = $("#profileName");
  const profileInitial = $("#profileInitial");
  if (profileName) profileName.textContent = user.name || user.email || "Étudiant UVCI";
  if (profileInitial) profileInitial.textContent = (user.name || user.email || "U").trim().charAt(0).toUpperCase();
  window.dispatchEvent(new CustomEvent("eatd-auth-ready", { detail: { profile: window.eatdUserProfile, user } }));
}
async function restoreSession() {
  try {
    const result = await authClient.getSession();
    if (result?.error) throw result.error;
    const user = result?.data?.user || result?.data?.session?.user;
    if (user) showAuthenticated(user);
    else gate.hidden = false;
  } catch (error) {
    console.warn("EATD AI session:", error);
    gate.hidden = false;
    setMessage("Impossible de vérifier votre session. Vérifiez votre connexion puis réessayez.");
  }
}

emailForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = emailInput.value.trim().toLowerCase();
  if (!/^[^\s@]+@uvci\.edu\.ci$/.test(email)) {
    setMessage("Adresse non reconnue. Utilisez votre adresse institutionnelle se terminant par @uvci.edu.ci.");
    emailInput.focus();
    return;
  }
  setBusy(sendButton, true, "Envoi du code…");
  setMessage("");
  try {
    const result = await authClient.emailOtp.sendVerificationOtp({ email, type: "sign-in" });
    if (result?.error) throw result.error;
    pendingEmail = email;
    emailForm.hidden = true;
    codeForm.hidden = false;
    setMessage("Code envoyé. Consultez votre boîte e-mail UVCI et saisissez le code reçu.", true);
    codeInput.focus();
  } catch (error) {
    setMessage(getError(error));
  } finally {
    setBusy(sendButton, false, "Recevoir mon code");
  }
});

codeForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const otp = codeInput.value.trim();
  if (!pendingEmail || !otp) return setMessage("Saisissez le code reçu par e-mail.");
  setBusy(verifyButton, true, "Vérification…");
  setMessage("");
  try {
    const result = await authClient.signIn.emailOtp({ email: pendingEmail, otp });
    if (result?.error) throw result.error;
    const sessionResult = await authClient.getSession();
    if (sessionResult?.error) throw sessionResult.error;
    const user = sessionResult?.data?.user || sessionResult?.data?.session?.user || result?.data?.user;
    showAuthenticated(user);
  } catch (error) {
    setMessage(getError(error));
  } finally {
    setBusy(verifyButton, false, "Vérifier et accéder à EATD AI");
  }
});

$("#eatdAuthBack").addEventListener("click", () => {
  pendingEmail = "";
  codeInput.value = "";
  codeForm.hidden = true;
  emailForm.hidden = false;
  setMessage("");
  emailInput.focus();
});

signOutButton?.addEventListener("click", async () => {
  signOutButton.disabled = true;
  try {
    const result = await authClient.signOut();
    if (result?.error) throw result.error;
    window.eatdUserProfile = null;
    signOutButton.hidden = true;
    gate.hidden = false;
    codeForm.hidden = true;
    emailForm.hidden = false;
    codeInput.value = "";
    setMessage("Vous êtes déconnecté.");
  } catch (error) {
    setMessage(getError(error));
  } finally {
    signOutButton.disabled = false;
  }
});

window.eatdGetAuthToken = async () => {
  const isJwt = (value) => typeof value === "string" && value.split(".").length === 3;

  // Certaines réponses Managed Auth exposent directement le JWT dans la session.
  // Lire cette valeur avant les méthodes de repli.
  let sessionResult = null;
  try {
    sessionResult = await authClient.getSession();
    if (sessionResult?.error) throw sessionResult.error;
    const sessionToken = sessionResult?.data?.session?.access_token
      || sessionResult?.data?.session?.token
      || sessionResult?.data?.access_token;
    if (isJwt(sessionToken)) return sessionToken;
  } catch (error) {
    console.warn("EATD AI: lecture du JWT depuis la session impossible:", error);
  }

  // Méthode officielle Neon Managed Auth.
  try {
    const tokenResult = await authClient.token();
    if (tokenResult?.error) throw tokenResult.error;
    const token = tokenResult?.data?.token
      || tokenResult?.data?.session?.access_token
      || tokenResult?.data?.access_token;
    if (isJwt(token)) return token;
  } catch (error) {
    console.warn("EATD AI: authClient.token() indisponible, essai HTTP:", error);
  }

  // Endpoint JWT Managed Auth : les cookies de session sont transmis explicitement.
  let tokenResponse = null;
  try {
    tokenResponse = await fetch(`${(AUTH_URL.endsWith("/") ? AUTH_URL.slice(0, -1) : AUTH_URL)}/token`, {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" }
    });
    const tokenPayload = await tokenResponse.json().catch(() => ({}));
    const directToken = tokenPayload?.token
      || tokenPayload?.data?.token
      || tokenPayload?.data?.session?.access_token;
    if (tokenResponse.ok && isJwt(directToken)) return directToken;
  } catch (error) {
    console.warn("EATD AI: endpoint /token indisponible:", error);
  }

  // Dernier recours : lire le JWT exposé dans set-auth-jwt.
  let responseJwt = "";
  try {
    const headerResult = await authClient.getSession({
      fetchOptions: {
        onSuccess: (ctx) => {
          responseJwt = ctx.response?.headers?.get("set-auth-jwt") || "";
        }
      }
    });
    if (headerResult?.error) throw headerResult.error;
    const sessionToken = headerResult?.data?.session?.access_token
      || headerResult?.data?.access_token;
    if (isJwt(sessionToken)) return sessionToken;
  } catch (error) {
    console.warn("EATD AI: récupération du JWT via en-tête impossible:", error);
  }
  if (isJwt(responseJwt)) return responseJwt;

  const status = tokenResponse?.status ? `HTTP ${tokenResponse.status}` : "réponse réseau indisponible";
  throw new Error(`Session Neon active, mais aucun JWT exploitable n'a été retourné (${status}). Vérifiez la session et l'accès à l'endpoint JWT.`);
};
