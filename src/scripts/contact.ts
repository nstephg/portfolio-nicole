import type { Lang, TranslationKey } from "../data/i18n";
import {
  getCurrentLang,
  reducedMotion,
  refreshScrollTrigger,
  registerSyncContactLanguage,
  t,
} from "./state";

const SERVICE_PLACEHOLDERS: Record<string, Record<Lang, string>> = {
  "sitios-web-landing": {
    es: "Cuéntame sobre tu sitio web o landing page: objetivo principal, secciones estimadas, referencias visuales y fecha ideal de lanzamiento.",
    en: "Tell me about your website or landing page: main goal, key sections, visual references, and ideal launch timeline.",
  },
  "ecommerce-aplicaciones": {
    es: "Describe tu tienda online o aplicación web: tipo de productos o usuarios, filtros, integraciones necesarias y si ya cuentas con catálogo o base de datos.",
    en: "Describe your online store or web app: products or users, filters, required integrations, and whether you already have a catalog or database.",
  },
  "rediseno-modernizacion": {
    es: "Comparte la URL de tu sitio actual y qué quieres mejorar: diseño visual, experiencia móvil, velocidad de carga o conversión.",
    en: "Share your current website URL and what you want to improve: visual design, mobile UX, load speed, or conversion.",
  },
  "identidad-3d": {
    es: "Cuéntame sobre tu marca o producto digital: identidad visual, guía de marca o piezas gráficas que necesitas desarrollar.",
    en: "Tell me about your brand or digital product: visual identity, brand guidelines, or graphic assets you need.",
  },
  otro: {
    es: "Cuéntame qué tienes en mente, el alcance aproximado del proyecto y cualquier enlace o referencia útil.",
    en: "Tell me what you have in mind, the rough scope of the project, and any helpful links or references.",
  },
};

const SERVICE_LABEL_KEYS: Record<string, TranslationKey> = {
  "sitios-web-landing": "contact.serviceWeb",
  "ecommerce-aplicaciones": "contact.serviceEcommerce",
  "rediseno-modernizacion": "contact.serviceRedesign",
  "identidad-3d": "contact.serviceIdentity",
  otro: "contact.serviceOther",
};

function copyTextToClipboard(text: string): void {
  const tempInput = document.createElement("textarea");
  tempInput.value = text;
  tempInput.setAttribute("readonly", "");
  tempInput.style.position = "fixed";
  tempInput.style.opacity = "0";
  tempInput.style.pointerEvents = "none";
  document.body.appendChild(tempInput);
  tempInput.select();
  tempInput.setSelectionRange(0, text.length);
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  document.body.removeChild(tempInput);

  if (!copied && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
}

export function initContact(): void {
  const copyEmailBtn = document.querySelector<HTMLElement>("[data-copy-email]");
  const copyStatusEl = document.querySelector<HTMLElement>("[data-copy-status]");
  const contactForm = document.querySelector<HTMLFormElement>("[data-contact-form]");
  const contactServiceBtns = Array.from(
    document.querySelectorAll<HTMLElement>("[data-service-option]")
  );
  const selectedServiceInput = document.querySelector<HTMLInputElement>(
    "[data-selected-service-input]"
  );
  const contactDetailsEl = document.querySelector<HTMLTextAreaElement>("[data-contact-details]");
  const contactSubmitBtn = document.querySelector<HTMLButtonElement>("[data-contact-submit]");
  const contactSubmitLabel = document.querySelector<HTMLElement>("[data-submit-label]");
  const contactSuccessEl = document.querySelector<HTMLElement>("[data-contact-success]");
  const contactSuccessDesc = document.querySelector<HTMLElement>("[data-contact-success-desc]");
  const contactResetBtn = document.querySelector<HTMLElement>("[data-contact-reset]");
  const backToTopLink = document.querySelector<HTMLElement>("[data-back-to-top]");

  let currentServiceId = "sitios-web-landing";
  let copyResetTimer: number | undefined;
  let isEmailCopied = false;
  let lastSubmittedData: { name: string; email: string; serviceId: string } | null = null;

  function updateContactPlaceholder(): void {
    if (!contactDetailsEl) return;
    const lang = getCurrentLang();
    const entry =
      SERVICE_PLACEHOLDERS[currentServiceId] || SERVICE_PLACEHOLDERS["sitios-web-landing"];
    contactDetailsEl.placeholder = entry[lang] || entry.es;
  }

  function setContactService(serviceId: string, focusTextarea = false): void {
    const validId = SERVICE_PLACEHOLDERS[serviceId] ? serviceId : "sitios-web-landing";
    currentServiceId = validId;
    if (selectedServiceInput) selectedServiceInput.value = validId;

    contactServiceBtns.forEach((btn) => {
      const isMatch = btn.getAttribute("data-service-option") === validId;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });

    updateContactPlaceholder();

    if (
      focusTextarea &&
      contactDetailsEl &&
      !contactSuccessEl?.classList.contains("is-visible")
    ) {
      window.setTimeout(() => {
        contactDetailsEl.focus({ preventScroll: true });
      }, 520);
    }
  }

  contactServiceBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      setContactService(btn.getAttribute("data-service-option") || "sitios-web-landing", false);
    });
  });

  window.addEventListener("nc:select-service", (e) => {
    const detail = (e as CustomEvent<{ serviceId?: string }>).detail;
    if (detail?.serviceId) {
      if (contactForm && contactSuccessEl?.classList.contains("is-visible")) {
        contactSuccessEl.classList.remove("is-visible");
        contactForm.style.display = "";
      }
      setContactService(detail.serviceId, true);
    }
  });

  let initialService = window.__ncSelectedService || "sitios-web-landing";
  try {
    const storedService = sessionStorage.getItem("nc-selected-service");
    if (storedService && SERVICE_PLACEHOLDERS[storedService]) {
      initialService = storedService;
    }
  } catch {
    // Ignora errores de almacenamiento
  }
  setContactService(initialService, false);

  if (copyEmailBtn && copyStatusEl) {
    copyEmailBtn.addEventListener("click", () => {
      const email = copyEmailBtn.getAttribute("data-copy-email") || "cerveranicole48@gmail.com";
      copyTextToClipboard(email);
      isEmailCopied = true;
      copyEmailBtn.classList.add("is-copied");
      copyStatusEl.textContent = t("contact.copiedLabel");

      window.clearTimeout(copyResetTimer);
      copyResetTimer = window.setTimeout(() => {
        isEmailCopied = false;
        copyEmailBtn.classList.remove("is-copied");
        copyStatusEl.textContent = t("contact.copyLabel");
      }, 2200);
    });
  }

  function setFieldError(fieldName: string, message: string): void {
    if (!contactForm) return;
    const field = contactForm.querySelector<HTMLElement>(`[name="${fieldName}"]`);
    const errorEl = contactForm.querySelector<HTMLElement>(`[data-error-for="${fieldName}"]`);
    field?.setAttribute("aria-invalid", message ? "true" : "false");
    if (errorEl) errorEl.textContent = message || "";
  }

  function renderSuccessSummary(): void {
    if (!contactSuccessDesc || !lastSubmittedData) return;
    const serviceName = t(
      SERVICE_LABEL_KEYS[lastSubmittedData.serviceId] || "contact.serviceWeb"
    );
    if (getCurrentLang() === "en") {
      contactSuccessDesc.textContent = `I received your inquiry for "${serviceName}". I will reply to ${lastSubmittedData.email} within 24 hours with the next steps.`;
    } else {
      contactSuccessDesc.textContent = `Recibí tu solicitud sobre "${serviceName}". Te responderé a ${lastSubmittedData.email} en menos de 24 horas con los siguientes pasos.`;
    }
  }

  if (contactForm) {
    ["nombre", "correo", "detalles"].forEach((fieldName) => {
      const field = contactForm.querySelector<HTMLElement>(`[name="${fieldName}"]`);
      field?.addEventListener("input", () => {
        setFieldError(fieldName, "");
        setFieldError("form", "");
      });
    });

    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      setFieldError("form", "");
      const nameInput = contactForm.elements.namedItem("nombre") as HTMLInputElement | null;
      const emailInput = contactForm.elements.namedItem("correo") as HTMLInputElement | null;
      const detailsInput = contactForm.elements.namedItem(
        "detalles"
      ) as HTMLTextAreaElement | null;

      const nameVal = (nameInput?.value || "").trim();
      const emailVal = (emailInput?.value || "").trim();
      const detailsVal = (detailsInput?.value || "").trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      let firstInvalid: HTMLElement | null = null;

      if (!nameVal) {
        setFieldError("nombre", t("contact.errName"));
        firstInvalid = firstInvalid || nameInput;
      } else {
        setFieldError("nombre", "");
      }

      if (!emailVal || !emailPattern.test(emailVal)) {
        setFieldError("correo", t("contact.errEmail"));
        firstInvalid = firstInvalid || emailInput;
      } else {
        setFieldError("correo", "");
      }

      if (detailsVal.length < 8) {
        setFieldError("detalles", t("contact.errDetails"));
        firstInvalid = firstInvalid || detailsInput;
      } else {
        setFieldError("detalles", "");
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      if (contactSubmitBtn && contactSubmitLabel) {
        contactSubmitBtn.disabled = true;
        contactSubmitLabel.textContent = t("contact.submitting");
      }

      const formData = new FormData(contactForm);
      formData.set("_replyto", emailVal);

      try {
        const response = await fetch(
          contactForm.action || "https://formspree.io/f/mdanvjrw",
          {
            method: contactForm.method || "POST",
            body: formData,
            headers: {
              Accept: "application/json",
            },
          }
        );

        if (response.ok) {
          lastSubmittedData = {
            name: nameVal,
            email: emailVal,
            serviceId: currentServiceId,
          };
          renderSuccessSummary();
          contactForm.style.display = "none";
          contactSuccessEl?.classList.add("is-visible");
          refreshScrollTrigger(100);
        } else {
          let errorMessage = t("contact.errSubmit");
          try {
            const data = (await response.json()) as {
              errors?: Array<{ message?: string }>;
            };
            if (Array.isArray(data.errors) && data.errors.length > 0) {
              errorMessage = data.errors
                .map((err) => err.message)
                .filter(Boolean)
                .join(", ");
            }
          } catch {
            // Usa el mensaje de error por defecto
          }
          setFieldError("form", errorMessage || t("contact.errSubmit"));
        }
      } catch {
        setFieldError("form", t("contact.errSubmit"));
      } finally {
        if (contactSubmitBtn && contactSubmitLabel) {
          contactSubmitBtn.disabled = false;
          contactSubmitLabel.textContent = t("contact.submitCta");
        }
      }
    });
  }

  if (contactResetBtn && contactForm && contactSuccessEl) {
    contactResetBtn.addEventListener("click", () => {
      contactForm.reset();
      setContactService(currentServiceId, false);
      contactSuccessEl.classList.remove("is-visible");
      contactForm.style.display = "";
      const nameInput = contactForm.elements.namedItem("nombre") as HTMLInputElement | null;
      nameInput?.focus();
      refreshScrollTrigger(100);
    });
  }

  backToTopLink?.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: reducedMotion.matches ? "auto" : "smooth",
    });
  });

  registerSyncContactLanguage(() => {
    updateContactPlaceholder();
    copyEmailBtn?.setAttribute("aria-label", t("aria.copyEmail"));
    if (copyStatusEl) {
      copyStatusEl.textContent = isEmailCopied
        ? t("contact.copiedLabel")
        : t("contact.copyLabel");
    }
    renderSuccessSummary();
  });

  updateContactPlaceholder();
}
