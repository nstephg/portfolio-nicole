import { reducedMotion, refreshScrollTrigger } from "./state";

declare global {
  interface Window {
    __ncSelectedService?: string;
    ncSelectService?: (serviceId: string) => void;
  }
}

export function preselectContactService(serviceId: string | null): void {
  if (!serviceId) return;
  window.__ncSelectedService = serviceId;
  try {
    sessionStorage.setItem("nc-selected-service", serviceId);
  } catch {
    // Ignora errores de almacenamiento en iframes restringidos
  }

  window.dispatchEvent(
    new CustomEvent("nc:select-service", {
      detail: { serviceId },
    })
  );

  const contactSection = document.getElementById("contacto");
  if (!contactSection) return;

  const serviceSelect = contactSection.querySelector<HTMLSelectElement>(
    "select[data-contact-service], select[name='servicio'], select[name='service'], select"
  );
  if (serviceSelect) {
    const matchingOption = Array.from(serviceSelect.options).find(
      (opt) => opt.value === serviceId || opt.dataset.service === serviceId
    );
    if (matchingOption) {
      serviceSelect.value = matchingOption.value;
      serviceSelect.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  const serviceOptions = contactSection.querySelectorAll<HTMLElement>("[data-service-option]");
  serviceOptions.forEach((optEl) => {
    const isMatch = optEl.getAttribute("data-service-option") === serviceId;
    if (optEl instanceof HTMLInputElement && (optEl.type === "radio" || optEl.type === "checkbox")) {
      optEl.checked = isMatch;
      if (isMatch) optEl.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
      optEl.classList.toggle("is-active", isMatch);
      optEl.setAttribute("aria-pressed", String(isMatch));
    }
  });

  contactSection.scrollIntoView({
    behavior: reducedMotion.matches ? "auto" : "smooth",
    block: "start",
  });
}

export function initServices(): void {
  const serviceRows = Array.from(document.querySelectorAll<HTMLElement>("[data-service-row]"));
  const serviceRequestLinks = Array.from(
    document.querySelectorAll<HTMLElement>("[data-request-service]")
  );

  serviceRows.forEach((row) => {
    const trigger = row.querySelector<HTMLElement>("[data-service-trigger]");
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      const willOpen = !row.classList.contains("is-open");
      serviceRows.forEach((otherRow) => {
        const otherTrigger = otherRow.querySelector<HTMLElement>("[data-service-trigger]");
        const shouldBeOpen = otherRow === row && willOpen;
        otherRow.classList.toggle("is-open", shouldBeOpen);
        otherTrigger?.setAttribute("aria-expanded", String(shouldBeOpen));
      });

      refreshScrollTrigger(420);
    });
  });

  window.ncSelectService = preselectContactService;

  serviceRequestLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const serviceId = link.getAttribute("data-request-service");
      preselectContactService(serviceId);
    });
  });
}
