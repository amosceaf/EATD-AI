const API_URL = "https://br-spring-block-bh7nz2k6-noria.compute.c-10.eu-central-1.aws.neon.tech/";
const $ = (selector) => document.querySelector(selector);
const panel = $("#noriaPanel");
const view = $("#view-course-detail");
const title = $("#detailTitle");
const messages = $("#noriaMessages");
const form = $("#noriaForm");
const input = $("#noriaInput");
const send = $("#noriaSend");
const mode = $("#noriaMode");
const useCourse = $("#noriaUseCourse");
let history = [];
let authenticated = false;

function updateVisibility() {
  if (!panel || !view || !title) return;
  panel.hidden = !(view.classList.contains("active") && title.textContent.trim() === "Bureautique");
}
function addMessage(role, content, extraClass = "") {
  const node = document.createElement("div");
  node.className = "noria-message " + role + (extraClass ? " " + extraClass : "");
  node.textContent = content;
  messages.appendChild(node);
  messages.scrollTop = messages.scrollHeight;
}
function getCourseContext() {
  if (!useCourse.checked) return "";
  try {
    const saved = JSON.parse(localStorage.getItem("eatd_course_bureautique") || "null");
    return typeof saved?.text === "string" ? saved.text.slice(0, 12000) : "";
  } catch { return ""; }
}
window.addEventListener("eatd-auth-ready", () => { authenticated = true; });
const observer = new MutationObserver(updateVisibility);
observer.observe(view, { attributes: true, attributeFilter: ["class"] });
observer.observe(title, { childList: true, characterData: true, subtree: true });
updateVisibility();

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = input.value.trim();
  if (!message || send.disabled) return;
  if (!authenticated || !window.eatdGetAuthToken) {
    addMessage("assistant", "Connectez-vous à votre compte étudiant pour utiliser NORIA.", "error");
    return;
  }
  const previous = history.slice(-12);
  addMessage("user", message);
  history.push({ role: "user", content: message });
  input.value = "";
  send.disabled = true;
  send.textContent = "NORIA réfléchit…";
  try {
    const token = await window.eatdGetAuthToken();
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
      body: JSON.stringify({ message, history: previous, mode: mode.value, context: getCourseContext(), agent: "bureautique" })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "Le service NORIA est temporairement indisponible.");
    const answer = String(payload.answer || "").trim();
    if (!answer) throw new Error("NORIA n'a pas retourné de réponse.");
    addMessage("assistant", answer);
    history.push({ role: "assistant", content: answer });
  } catch (error) {
    addMessage("assistant", error.message || "Une erreur est survenue. Réessayez.", "error");
  } finally {
    send.disabled = false;
    send.innerHTML = "Envoyer <span>➤</span>";
    input.focus();
  }
});
