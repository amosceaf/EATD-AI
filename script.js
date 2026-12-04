(() => {
  const keys=["algo","anglais","bureautique","droit","entrepreneuriat","expression","management","medias","recherche","sociologie"];
  const values=Object.fromEntries(keys.map(k=>[k,0]));
  const read=(key,fallback)=>{try{const v=localStorage.getItem(key);return v===null?fallback:v}catch(_){return fallback}};
  try{const saved=JSON.parse(read("eatd_progress_v2","{}"));keys.forEach(k=>values[k]=Math.max(0,Math.min(100,Number(saved[k])||0)))}catch(_){}
  const $=s=>document.querySelector(s);
  const $$=s=>Array.from(document.querySelectorAll(s));
  const overallTrack=$("#overallTrack"),overallFill=$("#overallFill"),overallValue=$("#overallValue"),overallCaption=$("#overallCaption"),doneCount=$("#doneCount");
  const toast=$("#toast");let toastTimer;
  function notify(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2200)}
  function refresh(){
    let total=0,completed=0;
    keys.forEach(key=>{const value=values[key];total+=value;if(value===100)completed++;const track=$('[data-progress="'+key+'"]');if(!track)return;track.querySelector(".progress-fill").style.width=value+"%";const label=$('[data-value-for="'+key+'"]');if(label)label.textContent=value+"%";track.setAttribute("aria-valuenow",String(value))});
    const average=Math.round(total/keys.length);overallFill.style.width=average+"%";overallValue.textContent=average+"%";overallTrack.setAttribute("aria-valuenow",String(average));overallCaption.textContent=average===0?"Votre parcours commence ici.":average===100?"Félicitations, votre parcours est complété !":"Continuez à avancer, étape après étape.";doneCount.textContent=String(completed);
    try{localStorage.setItem("eatd_progress_v2",JSON.stringify(values))}catch(_){}
  }
  function change(key,delta){values[key]=Math.max(0,Math.min(100,values[key]+delta));refresh()}
  $$("[data-progress]").forEach(track=>{
    const key=track.dataset.progress;
    track.addEventListener("click",event=>{const r=track.getBoundingClientRect();values[key]=Math.round(Math.max(0,Math.min(1,(event.clientX-r.left)/r.width))*10)*10;refresh()});
    track.addEventListener("contextmenu",event=>{event.preventDefault();change(key,-10)});
    track.addEventListener("keydown",event=>{if(["ArrowRight","ArrowUp"].includes(event.key)){event.preventDefault();change(key,10)}if(["ArrowLeft","ArrowDown"].includes(event.key)){event.preventDefault();change(key,-10)}if(event.key==="Home"){values[key]=0;refresh()}if(event.key==="End"){values[key]=100;refresh()}});
  });
  overallTrack.addEventListener("click",event=>{const r=overallTrack.getBoundingClientRect();const target=Math.round(Math.max(0,Math.min(1,(event.clientX-r.left)/r.width))*10)*10;const diff=target-Math.round(keys.reduce((s,k)=>s+values[k],0)/keys.length);let remaining=Math.abs(diff)/10;for(const key of keys){if(!remaining)break;if((diff>0&&values[key]<100)||(diff<0&&values[key]>0)){change(key,diff>0?10:-10);remaining--}}});
  const backdrop=$("#modalBackdrop");
  function openModal(title){$("#modalTitle").textContent=title;backdrop.hidden=false;document.body.style.overflow="hidden"}
  function closeModal(){backdrop.hidden=true;document.body.style.overflow=""}
  $("#modalClose").addEventListener("click",closeModal);
  backdrop.addEventListener("click",e=>{if(e.target===backdrop)closeModal()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!backdrop.hidden)closeModal()});
  const navTargets={overview:"overview",courses:"courses",resources:"resources",revision:"revision",journey:"journey"};
  $$("[data-nav]").forEach(button=>button.addEventListener("click",()=>{
    $$("[data-nav]").forEach(b=>b.classList.toggle("selected",b===button));
    const target=button.dataset.nav;if(target==="settings"){openModal("Paramètres");return}
    const el=$("#"+navTargets[target]);if(el)el.scrollIntoView({behavior:"smooth",block:"start"});
  }));
  $$("[data-theme-choice]").forEach(button=>button.addEventListener("click",()=>{
    document.body.classList.remove("theme-violet","theme-sunset","theme-dark");
    const theme=button.dataset.themeChoice;if(theme==="violet")document.body.classList.add("theme-violet");if(theme==="sunset")document.body.classList.add("theme-sunset");if(theme==="dark")document.body.classList.add("theme-dark");
    try{localStorage.setItem("eatd_theme",theme)}catch(_){}notify("Thème mis à jour.");
  }));
  const savedTheme=read("eatd_theme","default");if(savedTheme==="violet")document.body.classList.add("theme-violet");if(savedTheme==="sunset")document.body.classList.add("theme-sunset");if(savedTheme==="dark")document.body.classList.add("theme-dark");
  const profileName=$("#profileName"),profileInitial=$("#profileInitial"),profileImage=$("#profileImage"),photoInput=$("#photoInput");
  const savedName=read("eatd_profile_name","");if(savedName){profileName.textContent=savedName;$("#nameInput").value=savedName;profileInitial.textContent=savedName.trim().split(/\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase()}
  const savedPhoto=read("eatd_profile_photo","");if(savedPhoto){profileImage.src=savedPhoto;profileImage.hidden=false;profileInitial.hidden=true}
  function choosePhoto(){photoInput.click()}
  $("#profileTrigger").addEventListener("click",choosePhoto);$("#changePhoto").addEventListener("click",choosePhoto);
  photoInput.addEventListener("change",()=>{
    const file=photoInput.files&&photoInput.files[0];if(!file)return;
    if(!file.type.startsWith("image/")){notify("Choisissez un fichier image.");return}
    if(file.size>1800000){notify("Photo trop lourde : choisissez une image de moins de 1,8 Mo.");return}
    const reader=new FileReader();reader.onload=()=>{try{localStorage.setItem("eatd_profile_photo",reader.result);profileImage.src=reader.result;profileImage.hidden=false;profileInitial.hidden=true;notify("Photo de profil mise à jour.")}catch(_){notify("Espace de stockage insuffisant pour cette photo.")}};reader.readAsDataURL(file);
  });
  $("#saveName").addEventListener("click",()=>{const name=$("#nameInput").value.trim();if(!name){notify("Saisissez un nom.");return}profileName.textContent=name;profileInitial.textContent=name.split(/\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase();try{localStorage.setItem("eatd_profile_name",name)}catch(_){}notify("Nom enregistré.")});
  $("#resetProgress").addEventListener("click",()=>{if(!window.confirm("Réinitialiser les progressions des dix ECUE ?"))return;keys.forEach(k=>values[k]=0);refresh();notify("Progressions réinitialisées.")});
  const courseKeys={"Algorithme et programmation 1":"algo","Anglais 1":"anglais","Bureautique":"bureautique","Droit":"droit","Entrepreneuriat":"entrepreneuriat","Expression écrite":"expression","Management général":"management","Médias sociaux":"medias","Recherche documentaire":"recherche","Sociologie générale":"sociologie"};
  $$(".course-open").forEach(button=>button.addEventListener("click",()=>{
    const card=button.closest(".course-card");const name=card.querySelector("h3").textContent;const key=courseKeys[name];openModal(name);
    const group=$$(".settings-group")[0];group.innerHTML="<h3>Votre espace de cours</h3><p>Vous pourrez retrouver ici vos supports, vos notes personnelles, vos exercices et votre accompagnement pédagogique pour cet ECUE.</p><button class='primary-action' id='markDone' type='button'>Marquer cet ECUE comme terminé</button>";
    $("#markDone").addEventListener("click",()=>{values[key]=100;refresh();notify("Progression de l'ECUE mise à jour.");closeModal()});
  }));
  refresh();
})();