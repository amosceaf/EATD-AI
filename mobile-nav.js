// Menu de navigation EATD AI — tiroir repliable sur ordinateur et mobile
(() => {
  const button = document.getElementById("mobileMenuToggle");
  const sidebar = document.getElementById("mainSidebar");
  const backdrop = document.getElementById("sidebarBackdrop");
  if (!button || !sidebar || !backdrop) return;

  const closeMenu = () => {
    document.body.classList.remove("mobile-menu-open");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", "Ouvrir le menu de navigation");
    backdrop.hidden = true;
  };
  const openMenu = () => {
    document.body.classList.add("mobile-menu-open");
    button.setAttribute("aria-expanded", "true");
    button.setAttribute("aria-label", "Fermer le menu de navigation");
    backdrop.hidden = false;
  };

  button.addEventListener("click", () => {
    document.body.classList.contains("mobile-menu-open") ? closeMenu() : openMenu();
  });
  backdrop.addEventListener("click", closeMenu);
  sidebar.querySelectorAll("[data-nav]").forEach(item => item.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });
})();
