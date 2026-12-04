import { createClient } from "https://esm.sh/@neon/neon-js";

const AUTH_URL = "https://ep-dry-leaf-bhl34k4z.neonauth.c-10.eu-central-1.aws.neon.tech/eatd_ai/auth";
const DATA_URL = "https://ep-dry-leaf-bhl34k4z.apirest.c-10.eu-central-1.aws.neon.tech/eatd_ai/rest/v1";
const neon = createClient({ auth: { url: AUTH_URL }, dataApi: { url: DATA_URL } });

const style = document.createElement("style");
style.textContent = `
#eatd-auth-gate{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:22px;background:rgba(10,18,38,.78);backdrop-filter:blur(12px)}
#eatd-auth-card{width:min(100%,460px);background:#fff;color:#17233b;border-radius:24px;padding:30px;box-shadow:0 24px 90px #0005;font-family:inherit}
#eatd-auth-card h2{font-size:26px;margin:0 0 8px;color:#18243b}#eatd-auth-card p{color:#667085;line-height:1.55}
#eatd-auth-card label{display:block;font-size:13px;font-weight:700;margin:13px 0 6px}
#eatd-auth-card input{width:100%;box-sizing:border-box;border:1px solid #d8deea;border-radius:11px;padding:13px;font:inherit;background:#fff;color:#17233b}
#eatd-auth-card button{border:0;border-radius:11px;padding:13px 16px;font-weight:700;cursor:pointer}
#eatd-auth-submit{width:100%;margin-top:18px;background:#243d70;color:#fff}
#eatd-auth-toggle{background:transparent;color:#294b83;margin-top:8px}
#eatd-auth-message{font-size:13px;min-height:20px;color:#9b3b35}\n#eatd-otp-wrap[hidden]{display:none}\n#eatd-otp{letter-spacing:.35em;text-align:center;font-size:22px}
#eatd-auth-fields{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}#eatd-auth-fields[hidden]{display:none}
#eatd-auth-brand{font-weight:800;letter-spacing:.08em;color:#304f8d;margin-bottom:15px}
#eatd-logout{border:1px solid #d8deea;background:#fff;color:#243d70;border-radius:9px;padding:8px 12px;margin-left:10px;cursor:pointer}
`;
document.head.append(style);

const gate = document.getElementById("eatd-auth-gate") || document.createElement("div");
gate.id = "eatd-auth-gate";
if (!gate.isConnected) gate.innerHTML = `
<section id="eatd-auth-card" aria-live="polite">
  <div id="eatd-auth-brand">EATD AI · UVCI</div>
  <h2 id="eatd-auth-title">Bienvenue sur EATD AI</h2>
  <p id="eatd-auth-intro">Connectez-vous avec votre compte étudiant pour accéder à votre espace d’apprentissage.</p>
  <form id="eatd-auth-form">
    <div id="eatd-auth-fields" hidden>
      <div><label for="eatd-first">Prénom</label><input id="eatd-first" autocomplete="given-name"></div>
      <div><label for="eatd-last">Nom</label><input id="eatd-last" autocomplete="family-name"></div>
    </div>
    <label for="eatd-email">Adresse e-mail UVCI</label>
    <input id="eatd-email" type="email" autocomplete="username" required placeholder="votre.adresse@...">
    <label for="eatd-password">Mot de passe</label>
    <input id="eatd-password" type="password" autocomplete="current-password" required minlength="8" placeholder="8 caractères minimum">
    <div id="eatd-otp-wrap" hidden><label for="eatd-otp">Code de vérification reçu par e-mail</label><input id="eatd-otp" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" placeholder="000000"></div>\n    <p id="eatd-auth-message"></p>
    <button id="eatd-auth-submit" type="submit">Se connecter</button>
  </form>
  <button id="eatd-auth-toggle" type="button">Créer un compte étudiant</button>
  <p style="font-size:11px;margin:14px 0 0">Les cours et ressources de démonstration ne remplacent pas les supports officiels de l’UVCI.</p>
</section>`;
if (!gate.isConnected) document.body.append(gate);

let registering = false;
let otpPending = false;
let pendingEmail = "";
let currentUser = null;
let currentProfile = null;
const $ = (id) => document.getElementById(id);
const message = (text, bad = true) => { $("eatd-auth-message").style.color = bad ? "#9b3b35" : "#19724b"; $("eatd-auth-message").textContent = text; };
const setMode = (signup) => {
  registering = signup;
  $("eatd-auth-title").textContent = signup ? "Créer votre compte étudiant" : "Bienvenue sur EATD AI";
  $("eatd-auth-intro").textContent = signup ? "Utilisez vos informations étudiantes pour créer votre accès." : "Connectez-vous avec votre compte étudiant pour accéder à votre espace d’apprentissage.";
  $("eatd-auth-fields").hidden = !signup;
  $("eatd-first").required = signup;
  $("eatd-last").required = signup;
  $("eatd-auth-submit").textContent = signup ? "Créer mon compte" : "Se connecter";
  $("eatd-auth-toggle").textContent = signup ? "J’ai déjà un compte" : "Créer un compte étudiant";
  $("eatd-password").autocomplete = signup ? "new-password" : "current-password";
  message("");
};
$("eatd-auth-toggle").addEventListener("click", () => setMode(!registering));

async function getToken() {
  // Neon Auth exposes the Data API JWT on neon.auth.getJWTToken().
  // Do not use the opaque Better Auth session cookie as a bearer token.
  if (typeof neon.auth?.getJWTToken === "function") {
    const token = await neon.auth.getJWTToken();
    if (token) return token;
  }
  // Compatibility fallback: Managed Better Auth includes the JWT in the session.
  if (typeof neon.auth?.getSession === "function") {
    const result = await neon.auth.getSession();
    const token = result?.data?.session?.access_token || result?.session?.access_token;
    if (token) return token;
  }
  return null;
}
async function dataRequest(table, query = "", options = {}) {
  const token = await getToken();
  if (!token) throw new Error("Session expirée. Reconnectez-vous.");
  const response = await fetch(DATA_URL + "/" + table + query, {
    method: options.method || "GET",
    headers: {
      "Authorization": "Bearer " + token,
      "Content-Type": "application/json",
      ...(options.prefer ? { "Prefer": options.prefer } : {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const raw = await response.text();
  let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  if (!response.ok) {
    const detail = data?.message || data?.hint || data?.details || (typeof data === "string" ? data : "Réponse sans détail");
    throw new Error("Data API " + response.status + " — " + detail);
  }
  return data;
}
window.eatdDataRequest = dataRequest;

async function establishProfile(user, pending = null) {
  const email = (user.email || "").toLowerCase();
  const existing = await dataRequest("student_profiles", "?select=*&auth_user_id=eq." + encodeURIComponent(user.id));
  if (existing?.length) return existing[0];
  const fullName = pending?.name || user.name || "";
  const parts = fullName.trim().split(/\s+/);
  const firstName = pending?.first_name || parts.shift() || "Étudiant";
  const lastName = pending?.last_name || parts.join(" ") || "UVCI";
  const rows = await dataRequest("student_profiles", "", {
    method: "POST",
    prefer: "return=representation",
    body: [{ auth_user_id: user.id, email, first_name: firstName, last_name: lastName, program: "E-administration et transformation digitale" }]
  });
  return rows?.[0] || null;
}
function revealApp(user, profile) {
  currentUser = user;
  currentProfile = profile;
  window.eatdUser = user;
  window.eatdUserProfile = profile;
  $("eatd-auth-gate").remove();
  const name = [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") || user.name || "Étudiant UVCI";
  const nameNode = document.getElementById("profileName");
  const initialNode = document.getElementById("profileInitial");
  if (nameNode) nameNode.textContent = name;
  if (initialNode) initialNode.textContent = name.split(/\s+/).map(x => x[0]).slice(0,2).join("").toUpperCase();
  const top = document.querySelector(".top-profile");
  if (top && !document.getElementById("eatd-logout")) {
    const logout = document.createElement("button");
    logout.id = "eatd-logout";
    logout.type = "button";
    logout.textContent = "Déconnexion";
    logout.addEventListener("click", async () => { await neon.auth.signOut(); location.reload(); });
    top.append(logout);
  }
  window.dispatchEvent(new CustomEvent("eatd-auth-ready", { detail: { user, profile } }));
}
async function restoreSession() {
  try {
    const result = await neon.auth.getSession();
    const user = result?.data?.user || result?.user || result?.data?.session?.user;
    if (!user?.id) return;
    const profile = await establishProfile(user, JSON.parse(sessionStorage.getItem("eatd_pending_profile") || "null"));
    sessionStorage.removeItem("eatd_pending_profile");
    revealApp(user, profile);
  } catch (error) {
    message(error.message || "Impossible de restaurer la session.");
  }
}
$("eatd-auth-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = $("eatd-email").value.trim().toLowerCase();
  const password = $("eatd-password").value;
  const submit = $("eatd-auth-submit");
  submit.disabled = true;
  submit.textContent = "Connexion…";
  message("");
  try {
    if (otpPending) {
      const otp = $("eatd-otp").value.trim();
      if (!/^\d{6}$/.test(otp)) throw new Error("Saisissez le code à 6 chiffres reçu par e-mail.");
      const verified = await neon.auth.emailOtp.verifyEmail({ email: pendingEmail, otp });
      if (verified?.error) throw new Error(verified.error.message || "Code incorrect ou expiré.");
      let sessionResult = await neon.auth.getSession();
      let user = sessionResult?.data?.user || sessionResult?.user || sessionResult?.data?.session?.user || verified?.data?.user;
      if (!user?.id) {
        const login = await neon.auth.signIn.email({ email: pendingEmail, password });
        if (login?.error) throw new Error(login.error.message || "Adresse vérifiée, mais connexion impossible.");
        sessionResult = await neon.auth.getSession();
        user = sessionResult?.data?.user || sessionResult?.user || login?.data?.user || login?.user;
      }
      if (!user?.id) throw new Error("Adresse vérifiée. Reconnectez-vous avec votre mot de passe.");
      const pending = JSON.parse(sessionStorage.getItem("eatd_pending_profile") || "null");
      const profile = await establishProfile(user, pending);
      sessionStorage.removeItem("eatd_pending_profile");
      revealApp(user, profile);
      return;
    }
    if (registering) {
      if (!email.includes("uvci")) throw new Error("L’adresse doit être une adresse étudiante contenant « uvci ». Le domaine officiel exact reste à confirmer.");
      const first = $("eatd-first").value.trim();
      const last = $("eatd-last").value.trim();
      if (!first || !last) throw new Error("Saisissez votre prénom et votre nom.");
      pendingEmail = email;
      sessionStorage.setItem("eatd_pending_profile", JSON.stringify({ first_name: first, last_name: last, name: first + " " + last }));
      const result = await neon.auth.signUp.email({ email, password, name: first + " " + last });
      if (result?.error) throw new Error(result.error.message || "Inscription impossible.");
      const user = result?.data?.user || result?.user;
      if (user?.id) {
        try {
          const profile = await establishProfile(user, { first_name: first, last_name: last });
          revealApp(user, profile);
          return;
        } catch { /* Verification is required before a session can be established. */ }
      }
      otpPending = true;
      $("eatd-otp-wrap").hidden = false;
      $("eatd-email").disabled = true;
      $("eatd-password").disabled = true;
      $("eatd-auth-title").textContent = "Vérifiez votre adresse e-mail";
      $("eatd-auth-intro").textContent = "Un code à 6 chiffres vient d’être envoyé. Saisissez-le pour activer votre compte étudiant.";
      submit.textContent = "Vérifier le code";
      message("Consultez votre boîte de réception et vos courriers indésirables.", false);
    } else {
      if (!email.includes("uvci")) throw new Error("Utilisez votre adresse e-mail étudiante UVCI.");
      let result;
      try {
        result = await neon.auth.signIn.email({ email, password });
        if (result?.error) throw new Error(result.error.message || "Identifiants incorrects.");
      } catch (signInError) {
        const reason = signInError?.message || "";
        if (!/email.*not verified|email.*is not verified|email verification required|verification required/i.test(reason)) throw signInError;
        await neon.auth.emailOtp.sendVerificationOtp({ email, type: "email-verification" });
        pendingEmail = email;
        otpPending = true;
        $("eatd-otp-wrap").hidden = false;
        $("eatd-email").disabled = true;
        $("eatd-password").disabled = true;
        $("eatd-auth-title").textContent = "Vérifiez votre adresse e-mail";
        $("eatd-auth-intro").textContent = "Votre compte existe mais l’adresse n’est pas encore vérifiée. Saisissez le nouveau code envoyé par e-mail.";
        submit.textContent = "Vérifier le code";
        message("Un nouveau code vient d’être envoyé. Consultez votre boîte mail.", false);
        return;
      }
      const sessionResult = await neon.auth.getSession();
      const user = sessionResult?.data?.user || sessionResult?.user || sessionResult?.data?.session?.user || result?.data?.user || result?.user;
      if (!user?.id) throw new Error("Connexion reçue, mais la session n’a pas pu être confirmée. Vérifiez votre e-mail.");
      const pending = JSON.parse(sessionStorage.getItem("eatd_pending_profile") || "null");
      const profile = await establishProfile(user, pending);
      sessionStorage.removeItem("eatd_pending_profile");
      revealApp(user, profile);
    }
  } catch (error) {
    message(error.message || "Une erreur est survenue.");
  } finally {
    submit.disabled = false;
    if (!otpPending) submit.textContent = registering ? "Créer mon compte" : "Se connecter";
    else submit.textContent = "Vérifier le code";
  }
});
restoreSession();
