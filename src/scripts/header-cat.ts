import { reducedMotion } from "./state";

const MAX_OFFSET = 5.4;
const LERP = 0.18;

let catCenterX = 48;
let catCenterY = 52;
let maxViewportDim = Math.max(window.innerWidth, window.innerHeight);
let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;
let pupilRafId: number | null = null;
let debugging = false;

let catSvg: SVGElement | null = null;
let pupils: SVGElement[] = [];

function applyPupils(x: number, y: number): void {
  const transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
  for (let i = 0; i < pupils.length; i++) {
    pupils[i].style.transform = transform;
  }
}

function tickPupils(): void {
  const dx = targetX - currentX;
  const dy = targetY - currentY;

  if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
    currentX += dx * LERP;
    currentY += dy * LERP;
    applyPupils(currentX, currentY);
    pupilRafId = requestAnimationFrame(tickPupils);
  } else {
    currentX = targetX;
    currentY = targetY;
    applyPupils(currentX, currentY);
    pupilRafId = null;
  }
}

export function updateCatTarget(clientX: number, clientY: number): void {
  if (!pupils.length) return;
  const dx = clientX - catCenterX;
  const dy = clientY - catCenterY;
  const dist = Math.hypot(dx, dy);
  const factor = Math.min(1, dist / (maxViewportDim * 0.35));
  const angle = Math.atan2(dy, dx);

  targetX = Math.cos(angle) * MAX_OFFSET * factor;
  targetY = Math.sin(angle) * MAX_OFFSET * factor;
  if (pupilRafId === null) {
    pupilRafId = requestAnimationFrame(tickPupils);
  }
}

export function resetCatTarget(): void {
  if (!pupils.length) return;
  targetX = 0;
  targetY = 0;
  if (reducedMotion.matches) {
    currentX = 0;
    currentY = 0;
    applyPupils(0, 0);
  } else if (pupilRafId === null) {
    pupilRafId = requestAnimationFrame(tickPupils);
  }
}

export function initHeaderCat(): void {
  const catTrigger = document.querySelector<HTMLElement>("[data-cat-logo]");
  const debugToast = document.querySelector<HTMLElement>("[data-debug-toast]");
  catSvg = catTrigger?.querySelector<SVGElement>(".nc-cat-svg") ?? null;
  pupils = catTrigger ? Array.from(catTrigger.querySelectorAll<SVGElement>(".nc-cat__pupil")) : [];

  function cacheCatGeometry(): void {
    if (!catSvg) return;
    const rect = catSvg.getBoundingClientRect();
    catCenterX = rect.left + rect.width / 2;
    catCenterY = rect.top + rect.height / 2;
    maxViewportDim = Math.max(window.innerWidth, window.innerHeight);
  }

  cacheCatGeometry();
  window.addEventListener("resize", cacheCatGeometry, { passive: true });

  if (catTrigger) {
    catTrigger.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion.matches ? "auto" : "smooth",
      });
    });

    catTrigger.addEventListener("dblclick", (e) => {
      e.preventDefault();
      debugging = !debugging;
      catTrigger.dataset.debugging = String(debugging);
      catTrigger.setAttribute("aria-pressed", String(debugging));
      document.body.setAttribute("data-debug-mode", String(debugging));
      debugToast?.classList.toggle("is-visible", debugging);
    });
  }
}
