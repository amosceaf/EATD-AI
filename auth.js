import { createAuthClient } from "https://esm.sh/@neon/auth";

const AUTH_URL = "https://ep-dry-leaf-bhl34k4z.neonauth.c-10.eu-central-1.aws.neon.tech/eatd_ai/auth";
const DATA_URL = "https://ep-dry-leaf-bhl34k4z.apirest.c-10.eu-central-1.aws.neon.tech/eatd_ai/rest/v1";
const auth = createAuthClient(AUTH_URL);

const style = document.createElement("style");
style.textContent = `
#eatd-auth-gate{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:22px;overflow-y:auto;background:rgba(10,18,38,.78);backdrop-filter:blur(12px)}
#eatd-auth-card{width:min(100%,460px);max-height:calc(100vh - 32px);overflow-y:auto;background:#fff;color:#17233b;border-radius:24px;padding:30px;box-shadow:0 24px 90px #0005;font-family:inherit}
#eatd-auth-card h2{font-size:26px;margin:0 0 8px;color:#18243b}#eatd-auth-card p{color:#667085;line-height:1.55}
#eatd-auth-card label{display:block;font-size:13px;font-weight:700;margin:13px 0 6px}
#eatd-auth-card input{width:100%;box-sizing:border-box;border:1px solid #d8deea;border-radius:11px;padding:13px;font:inherit;background:#fff;color:#17233b}
#eatd-auth-card button{border:0;border-radius:11px;padding:13px 16px;font-weight:700;cursor:pointer}
#eatd-auth-actions{display:flex;margin-top:16px;width:100%}#eatd-auth-actions button{width:100%;margin:0;padding:13px 10px}
#eatd-auth-submit{background:#243d70;color:#fff}
#eatd-auth-message{font-size:13px;min-height:20px;color:#9b3b35}
#eatd-auth-brand{font-weight:800;letter-spacing:.08em;color:#304f8d;margin-bottom:15px}
#eatd-logout{border:1px solid #d8deea;background:#fff;color:#243d70;border-radius:9px;padding:8px 12px;margin-left:10px;cursor:pointer}
`;
document.head.append(style);

const gate = document.getElementById("eatd-auth-gate") || document.createElement("div");
gate.id = "eatd-auth-gate";
if (!gate.isConnected) gate.innerHTML = `
<section id="eatd-auth-card" aria-live="polite">
  <div id="eatd-auth-brand">EATD AI · UVCI</div>
  <h2>Bienvenue sur EATD AI</h2>
  <p>Connectez-vous avec votre compte étudiant autorisé pour accéder à votre espace d’apprentissage.</p>
  <form id="eatd-auth-form">
    <label for="eatd-email">Adresse e-mail UVCI</label>
    <input id="eatd-email" type="email" autocomplete="username" required placeholder="Votre adresse e-mail UVCI">
    <label for="eatd-password">Mot de passe</label>
    <input id="eatd-password" type="password" autocomplete="current-password" required placeholder="Votre mot de passe">
    <p id="eatd-auth-message" aria-live="polite"></p>
    <div id="eatd-auth-actions"><button id="eatd-auth-submit" type="submit">Se connecter</button></div>
  </form>
  <p style="font-size:12px;margin:14px 0 0">L’accès est réservé aux étudiants dont le compte a été autorisé par l’administration de EATD AI.</p>
</section>`;
if (!gate.isConnected) document.body.append(gate);

const $ = (id) => document.getElementById(id);
const message = (value, bad = true) => {
  $("eatd-auth-message").style.color = bad ? "#9b3b35" : "#19724b";
  $("eatd-auth-message").textContent = value;
};

async function getToken() {
  if (typeof auth?.token === "function") {
    const result = await auth.token();
    const token = result?.data?.token || result?.token;
    if (token) return token;
  }
  if (typeof auth?.getJWTToken === "function") {
    const token = await auth.getJWTToken();
    if (token) return token;
  }
  if (typeof auth?.getSession === "function") {
    const result = await auth.getSession();
    const token = result?.data?.session?.access_token || result?.session?.access_token;
    if (token) return token;
  }
  return null;
}

async function dataRequest(table, query = "", options = {}) {
  const token = await getToken();
  if (!token) throw new Error("Jeton d’accès indisponible après connexion. Reconnectez-vous.");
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
    const code = data?.code ? " [" + data.code + "]" : "";
    const detail = data?.message || data?.error_description || data?.error || data?.hint || data?.details || (typeof data === "string" ? data : JSON.stringify(data));
    const requestUrl = DATA_URL + "/" + table + query;
    throw new Error("Erreur du profil HTTP " + response.status + code + " : " + detail + " · Requête : " + requestUrl);
  }
  return data;
}
window.eatdDataRequest = dataRequest;

async function establishProfile(user) {
  const existing = await dataRequest("student_profiles", "?select=*&auth_user_id=eq." + encodeURIComponent(user.id));
  if (!existing?.length) {
    throw new Error("Aucun profil étudiant autorisé n’est associé à ce compte. Contactez l’administration EATD AI.");
  }
  const profile = existing[0];
  if (profile.account_status !== "active") {
    throw new Error("Ce compte n’est pas encore autorisé. Contactez l’administration EATD AI.");
  }
  return profile;
}

function revealApp(user, profile) {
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
    logout.addEventListener("click", async () => { await auth.signOut(); location.reload(); });
    top.append(logout);
  }
  window.dispatchEvent(new CustomEvent("eatd-auth-ready", { detail: { user, profile } }));
}

async function restoreSession() {
  try {
    const result = await auth.getSession();
    if (result?.error) throw result.error;    const user = result?.data?.user || result?.user;
    if (!user?.id) return;
    const profile = await establishProfile(user);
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
    if (!email.includes("uvci")) throw new Error("Utilisez votre adresse e-mail étudiante UVCI.");
    const result = await auth.signIn.email({ email, password });
    const sessionResult = await auth.getSession();
    if (result?.error) throw result.error;    const user = sessionResult?.data?.user || sessionResult?.user || result?.data?.user || result?.user;
    if (!user?.id) throw new Error("La connexion n’a pas été confirmée. Vérifiez vos identifiants.");
    message("Connexion réussie. Chargement de votre espace…", false);
    const profile = await establishProfile(user);
    revealApp(user, profile);
  } catch (error) {
    message(error?.message || "Impossible de se connecter. Vérifiez vos identifiants.");
  } finally {
    submit.disabled = false;
    submit.textContent = "Se connecter";
  }
});

restoreSession().catch(error => message("Initialisation de session : " + (error?.message || error)));
