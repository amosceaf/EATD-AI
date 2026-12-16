import { createInternalNeonAuth } from "https://esm.sh/@neondatabase/auth?bundle";

const AUTH_URL = "https://ep-dry-leaf-bhl34k4z.neonauth.c-10.eu-central-1.aws.neon.tech/eatd_ai/auth";
const neonAuth = createInternalNeonAuth(AUTH_URL);
const authClient = neonAuth.adapter;
const $ = (selector) => document.querySelector(selector);
const gate = $("#eatdAuthGate");
const emailForm = $("#eatdAuthEmailForm");
const codeForm = $("#eatdAuthCodeForm");
const emailInput = $("#eatdAuthEmail");
const codeInput = $("#eatdAuthCode");
const message = $("#eatdAuthMessage");
const sendButton = $("#eatdAuthSend");
const verifyButton = $("#eatdAuthVerify");
const resendButton = $("#eatdAuthResend");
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
  const raw = error?.message || error?.error?.message || "";
  if (/invalid.?otp|otp.?invalid/i.test(raw)) {
    return "Code invalide ou expiré. Vérifiez que vous utilisez le dernier code reçu pour cette adresse UVCI, ou demandez un nouveau code.";
  }
  if (/otp.?expired|expired.?otp/i.test(raw)) {
    return "Ce code a expiré. Demandez un nouveau code de connexion.";
  }
  if (/too.?many.?attempts|rate.?limit/i.test(raw)) {
    return "Trop de tentatives. Patientez quelques minutes avant de demander un nouveau code.";
  }
  return raw || "Une erreur est survenue. Réessayez.";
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
    if (user?.id) { showAuthenticated(user); return; }
  } catch (error) {
    console.warn("EATD AI: restauration de session Neon impossible:", error);
  }
  gate.hidden = false;
  signOutButton.hidden = true;
  emailForm.hidden = false;
  codeForm.hidden = true;
  setMessage("Saisissez votre adresse e-mail institutionnelle pour recevoir un code de connexion temporaire.");
}

emailForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = emailInput.value.trim().toLowerCase();
  emailInput.value = email;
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
    codeInput.value = "";
    codeInput.focus();
  } catch (error) {
    // Conserver l'adresse saisie si Neon refuse ou échoue à envoyer le code.
    emailInput.value = email;
    emailForm.hidden = false;
    codeForm.hidden = true;
    setMessage(getError(error));
  } finally {
    setBusy(sendButton, false, "Recevoir mon code de connexion");
  }
});

codeForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const otp = codeInput.value.replace(/[\\s-]/g, "");
  codeInput.value = otp;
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

// Nettoyer les espaces ou tirets ajoutés lors du copier-coller du code.
codeInput.addEventListener("input", () => {
  codeInput.value = codeInput.value.replace(/[\\s-]/g, "").slice(0, 8);
});

// Un nouveau code remplace l'ancien : cette action est volontaire et explicite.
resendButton?.addEventListener("click", async () => {
  if (!pendingEmail) return setMessage("Revenez à l'étape de l'adresse e-mail puis recommencez.");
  setBusy(resendButton, true, "Envoi d'un nouveau code…");
  setMessage("");
  try {
    const result = await authClient.emailOtp.sendVerificationOtp({ email: pendingEmail, type: "sign-in" });
    if (result?.error) throw result.error;
    codeInput.value = "";
    codeInput.focus();
    setMessage("Un nouveau code vient d'être envoyé. Utilisez uniquement ce dernier code ; les précédents peuvent ne plus fonctionner.", true);
  } catch (error) {
    setMessage(getError(error));
  } finally {
    setBusy(resendButton, false, "Renvoyer un code");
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

  // Utiliser le helper officiel Neon Auth : il récupère le JWT signé de la session.
  try {
    const token = await neonAuth.getJWTToken();
    if (isFreshJwt(token)) return token;
    console.warn("EATD AI: Neon Auth n'a pas fourni de JWT valide.");
  } catch (error) {
    console.warn("EATD AI: récupération du JWT via Neon Auth impossible:", error);
  }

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
