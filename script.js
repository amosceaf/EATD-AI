(() => {
  const keys = ["algo","anglais","bureautique","droit","entrepreneuriat","expression","management","medias","recherche","sociologie"];
  const values = Object.fromEntries(keys.map(key => [key, 0]));
  try {
    const saved = JSON.parse(localStorage.getItem("eatd_progress_v2") || "{}");
    keys.forEach(key => { values[key] = Math.max(0, Math.min(100, Number(saved[key]) || 0)); });
  } catch (_) {}
  const overallTrack = document.getElementById("overallTrack");
  const overallFill = document.getElementById("overallFill");
  const overallValue = document.getElementById("overallValue");
  const overallCaption = document.getElementById("overallCaption");
  const doneCount = document.getElementById("doneCount");

  function refresh() {
    let total = 0;
    let completed = 0;
    keys.forEach(key => {
      const value = values[key];
      total += value;
      if (value === 100) completed++;
      const track = document.querySelector('[data-progress="' + key + '"]');
      const fill = track.querySelector(".progress-fill");
      const label = document.querySelector('[data-value-for="' + key + '"]');
      fill.style.width = value + "%";
      label.textContent = value + "%";
      track.setAttribute("aria-valuenow", String(value));
    });
    const average = Math.round(total / keys.length);
    overallFill.style.width = average + "%";
    overallValue.textContent = average + "%";
    overallTrack.setAttribute("aria-valuenow", String(average));
    overallCaption.textContent = average === 0 ? "Votre parcours commence ici." : average === 100 ? "Félicitations, votre parcours est complété !" : "Continuez à avancer, étape après étape.";
    doneCount.textContent = String(completed);
    try { localStorage.setItem("eatd_progress_v2", JSON.stringify(values)); } catch (_) {}
  }

  function changeProgress(key, amount) {
    values[key] = Math.max(0, Math.min(100, values[key] + amount));
    refresh();
  }

  document.querySelectorAll("[data-progress]").forEach(track => {
    const key = track.dataset.progress;
    track.addEventListener("click", event => {
      const rect = track.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      values[key] = Math.round(ratio * 10) * 10;
      refresh();
    });
    track.addEventListener("contextmenu", event => {
      event.preventDefault();
      changeProgress(key, -10);
    });
    track.addEventListener("keydown", event => {
      if (event.key === "ArrowRight" || event.key === "ArrowUp") { event.preventDefault(); changeProgress(key, 10); }
      if (event.key === "ArrowLeft" || event.key === "ArrowDown") { event.preventDefault(); changeProgress(key, -10); }
      if (event.key === "Home") { event.preventDefault(); values[key] = 0; refresh(); }
      if (event.key === "End") { event.preventDefault(); values[key] = 100; refresh(); }
    });
  });

  overallTrack.addEventListener("click", event => {
    const rect = overallTrack.getBoundingClientRect();
    const target = Math.round(Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) * 10) * 10;
    const current = Math.round(keys.reduce((sum, key) => sum + values[key], 0) / keys.length);
    const difference = target - current;
    if (difference !== 0) {
      const direction = difference > 0 ? 10 : -10;
      let remaining = Math.abs(difference);
      for (let i = 0; i < keys.length && remaining > 0; i++) {
        const key = keys[i];
        if ((direction > 0 && values[key] < 100) || (direction < 0 && values[key] > 0)) {
          changeProgress(key, direction);
          remaining -= 1;
        }
      }
    }
    refresh();
  });
  overallTrack.addEventListener("keydown", event => {
    if (event.key === "ArrowRight" || event.key === "ArrowUp") { event.preventDefault(); changeProgress(keys[0], 10); }
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") { event.preventDefault(); changeProgress(keys[0], -10); }
  });
  refresh();
})();