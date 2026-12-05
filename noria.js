const API_URL = "https://br-spring-block-bh7nz2k6-noria.compute.c-10.eu-central-1.aws.neon.tech/";
const LOCAL_API_URL = "http://127.0.0.1:8000/ai/chat";
const $ = (selector) => document.querySelector(selector);
const panel = $("#noriaPanel"), view = $("#view-course-detail"), title = $("#detailTitle");
const avatar = $("#noriaAvatar"), heading = $("#noriaTitle"), kicker = $(".noria-kicker");
const messages = $("#noriaMessages"), form = $("#noriaForm"), input = $("#noriaInput");
const send = $("#noriaSend"), mode = $("#noriaMode"), useCourse = $("#noriaUseCourse");
const profiles = {
 algo:{name:"Assistant IA · Algorithmique",icon:"💻",welcome:"Je t'aide à comprendre les algorithmes, les variables, les conditions, les boucles et la logique de programmation."},
 anglais:{name:"Assistant IA · Anglais 1",icon:"🇬🇧",welcome:"I can help you practise English grammar, vocabulary, reading and communication. You can ask in French or English."},
 bureautique:{name:"NORIA · Bureautique",icon:"🖥️",welcome:"Je suis NORIA. Je peux t'aider avec Word, Excel, PowerPoint, les fichiers et les outils bureautiques."},
 droit:{name:"Assistant IA · Droit",icon:"⚖️",welcome:"Je t'aide à comprendre les notions juridiques, les règles de droit, les obligations et les principes fondamentaux. Je distingue les explications pédagogiques des conseils juridiques."},
 entrepreneuriat:{name:"Assistant IA · Entrepreneuriat",icon:"🚀",welcome:"Je t'accompagne dans la création d'entreprise, l'étude de marché, le modèle économique et la construction d'un projet."},
 expression:{name:"Assistant IA · Expression écrite",icon:"✍️",welcome:"Je t'aide à structurer tes idées, améliorer tes phrases, organiser un texte et maîtriser les règles de l'expression écrite."},
 management:{name:"Assistant IA · Management",icon:"📊",welcome:"Je t'aide à comprendre les organisations, les fonctions du management, la coordination et le travail en équipe."},
 medias:{name:"Assistant IA · Médias sociaux",icon:"📱",welcome:"Je t'aide à comprendre les plateformes sociales, les stratégies de contenu, les communautés et la communication numérique."},
 recherche:{name:"Assistant IA · Recherche documentaire",icon:"📚",welcome:"Je t'aide à formuler une recherche, identifier des sources fiables, évaluer l'information et construire une bibliographie."},
 sociologie:{name:"Assistant IA · Sociologie",icon:"👥",welcome:"Je t'aide à analyser les faits sociaux, les groupes, les normes, les institutions et les dynamiques collectives."}
};
let history = [], authenticated = false, activeAgent = "";
const localMode = () => ["localhost","127.0.0.1"].includes(window.location.hostname);
const currentProfile = () => profiles[window.eatdCurrentEcue] || profiles.bureautique;
function addMessage(role, content, extraClass = "") {
 const node=document.createElement("div"); node.className="noria-message "+role+(extraClass?" "+extraClass:"");
 if(role==="assistant"){const badge=document.createElement("span");badge.className="noria-message-avatar";badge.textContent=currentProfile().icon;badge.setAttribute("aria-hidden","true");const body=document.createElement("span");body.className="noria-message-content";body.textContent=content;node.append(badge,body);}else node.textContent=content;
 messages.appendChild(node);messages.scrollTop=messages.scrollHeight;
}
function getCourseContext(){if(!useCourse.checked)return "";try{const key=window.eatdCurrentEcue||"bureautique";const saved=JSON.parse(localStorage.getItem("eatd_course_"+key)||"null");return typeof saved?.text==="string"?saved.text.slice(0,12000):"";}catch{return "";}}
function resetAgent(){const key=window.eatdCurrentEcue||"bureautique",profile=currentProfile();activeAgent=key;history=[];if(avatar)avatar.textContent=profile.icon;if(heading)heading.textContent=profile.name;if(kicker)kicker.textContent="ASSISTANT PÉDAGOGIQUE IA";if(messages){messages.replaceChildren();const welcome=document.createElement("div");welcome.className="noria-welcome";const strong=document.createElement("b");strong.textContent="Bonjour ! "+profile.name+".";const p=document.createElement("p");p.textContent=profile.welcome;welcome.append(strong,p);messages.appendChild(welcome);}}
function updateVisibility(){if(!panel||!view)return;panel.hidden=!view.classList.contains("active");if(!panel.hidden&&activeAgent!==(window.eatdCurrentEcue||"bureautique"))resetAgent();}
window.addEventListener("eatd-auth-ready",()=>{authenticated=true;});
window.addEventListener("eatd-ecue-changed",updateVisibility);
const observer=new MutationObserver(updateVisibility);if(view)observer.observe(view,{attributes:true,attributeFilter:["class"]});if(title)observer.observe(title,{childList:true,characterData:true,subtree:true});updateVisibility();
form?.addEventListener("submit",async(event)=>{event.preventDefault();const message=input.value.trim();if(!message||send.disabled)return;if(!localMode()&&(!authenticated||!window.eatdGetAuthToken)){addMessage("assistant","Connectez-vous à votre compte étudiant pour utiliser cet assistant.","error");return;}const agent=window.eatdCurrentEcue||"bureautique",previous=history.slice(-12);addMessage("user",message);history.push({role:"user",content:message});input.value="";send.disabled=true;send.textContent="L'assistant réfléchit…";try{const token=window.eatdGetAuthToken?await window.eatdGetAuthToken():"";const headers={"Content-Type":"application/json"};if(token)headers.Authorization="Bearer "+token;const response=await fetch(localMode()?LOCAL_API_URL:API_URL,{method:"POST",headers,body:JSON.stringify({message,history:previous,mode:mode.value,context:getCourseContext(),agent})});const payload=await response.json().catch(()=>({}));if(!response.ok)throw new Error(payload.error||payload.detail||"Le service IA est temporairement indisponible.");const answer=String(payload.answer||"").trim();if(!answer)throw new Error("L'assistant n'a pas retourné de réponse.");addMessage("assistant",answer);history.push({role:"assistant",content:answer});}catch(error){addMessage("assistant",error.message||"Une erreur est survenue. Réessayez.","error");}finally{send.disabled=false;send.innerHTML="Envoyer <span>➤</span>";input.focus();}});
