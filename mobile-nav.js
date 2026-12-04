// Navigation mobile EATD AI : tiroir latéral accessible
(() => {
  const button = document.getElementById("mobileMenuToggle");
  const sidebar = document.getElementById("mainSidebar");
  const backdrop = document.getElementById("sidebarBackdrop");
  if (!button || !sidebar || !backdrop) return;

  const isMobile = () => window.matchMedia("(max-width: 900px)").matches;
  const closeMenu = () => {
    document.body.classList.remove("mobile-menu-open");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", "Ouvrir le menu de navigation");
    backdrop.hidden = true;
  };
  const openMenu = () => {
    if (!isMobile()) return;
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
  window.addEventListener("resize", () => {
    if (!isMobile()) closeMenu();
  });
})();
