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
  const isFreshJwt = (value) => {
    if (typeof value !== "string" || value.split(".").length !== 3) return false;
    try {
      const part = value.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      const payload = JSON.parse(atob(part.padEnd(Math.ceil(part.length / 4) * 4, "=")));
      return Number.isFinite(payload.exp) && payload.exp > Math.floor(Date.now() / 1000) + 30;
    } catch { return false; }
  };

  try {
    const base = AUTH_URL.endsWith("/") ? AUTH_URL.slice(0, -1) : AUTH_URL;
    const response = await fetch(`${base}/token`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      headers: { Accept: "application/json", "Cache-Control": "no-cache" }
    });
    const payload = await response.json().catch(() => ({}));
    const token = payload?.token || payload?.data?.token
      || payload?.data?.session?.access_token || payload?.access_token;
    if (response.ok && isFreshJwt(token)) return token;
    console.warn("EATD AI: le endpoint /token n'a pas fourni de JWT valide.", response.status);
  } catch (error) {
    console.warn("EATD AI: endpoint /token indisponible:", error);
  }

  // API officielle Neon Auth : getJWTToken() renvoie directement le JWT de la session.
  try {
    if (typeof authClient.getJWTToken === "function") {
      const result = await authClient.getJWTToken();
      const token = typeof result === "string" ? result
        : result?.data?.token || result?.token || result?.access_token;
      if (isFreshJwt(token)) return token;
      console.warn("EATD AI: getJWTToken() n'a pas retourné de JWT exploitable.");
    }
  } catch (error) {
    console.warn("EATD AI: authClient.getJWTToken() indisponible:", error);
  }

  // Compatibilité avec les versions du SDK qui exposent token().
  try {
    if (typeof authClient.token === "function") {
      const result = await authClient.token();
      if (result?.error) throw result.error;
      const token = typeof result === "string" ? result
        : result?.data?.token || result?.token || result?.data?.access_token;
      if (isFreshJwt(token)) return token;
    }
  } catch (error) {
    console.warn("EATD AI: authClient.token() indisponible:", error);
  }

  try {
    const result = await authClient.getSession();
    if (result?.error) throw result.error;
    const token = result?.data?.session?.access_token || result?.data?.access_token;
    if (isFreshJwt(token)) return token;
  } catch (error) {
    console.warn("EATD AI: lecture du JWT depuis la session impossible:", error);
  }

  throw new Error("Impossible d'obtenir un jeton d'accès valide. Reconnectez-vous à EATD AI puis réessayez.");
};

// Restaurer la session au chargement : sans cet appel, NORIA reste marqué non authentifié après actualisation.
restoreSession();
