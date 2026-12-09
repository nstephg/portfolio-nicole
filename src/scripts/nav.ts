import { t } from "./state";

export function initNav(): void {
  const navContainer = document.querySelector<HTMLElement>("[data-nav]");
  const navHighlight = document.querySelector<HTMLElement>("[data-nav-highlight]");
  const navLinks = navContainer
    ? Array.from(navContainer.querySelectorAll<HTMLElement>(".nav-link"))
    : [];
  const mobileToggle = document.querySelector<HTMLElement>("[data-mobile-toggle]");
  const mobileDrawer = document.querySelector<HTMLElement>("[data-mobile-drawer]");

  function moveHighlight(link: HTMLElement): void {
    if (!navContainer || !navHighlight) return;
    const navRect = navContainer.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const offsetX = linkRect.left - navRect.left;
    navHighlight.style.width = `${linkRect.width}px`;
    navHighlight.style.transform = `translate3d(${offsetX}px, 0, 0)`;
    navHighlight.style.opacity = "1";
  }

  navLinks.forEach((link) => {
    link.addEventListener("mouseenter", () => moveHighlight(link));
    link.addEventListener("focus", () => moveHighlight(link));
  });

  if (navContainer && navHighlight) {
    navContainer.addEventListener("mouseleave", () => {
      navHighlight.style.opacity = "0";
    });

    navContainer.addEventListener("focusout", (e) => {
      if (!navContainer.contains(e.relatedTarget as Node | null)) {
        navHighlight.style.opacity = "0";
      }
    });
  }

  function setMobileMenu(open: boolean): void {
    if (!mobileToggle || !mobileDrawer) return;
    mobileToggle.setAttribute("aria-expanded", String(open));
    mobileToggle.setAttribute("aria-label", open ? t("aria.closeMenu") : t("aria.openMenu"));
    mobileDrawer.classList.toggle("is-open", open);
  }

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener("click", () => {
      const isOpen = mobileToggle.getAttribute("aria-expanded") === "true";
      setMobileMenu(!isOpen);
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileMenu(false));
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileToggle.getAttribute("aria-expanded") === "true") {
        setMobileMenu(false);
        mobileToggle.focus();
      }
    });
  }
}
