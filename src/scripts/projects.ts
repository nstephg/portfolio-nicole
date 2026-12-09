import { PROJECTS_DATA, type Project } from "../data/projects";
import {
  getCurrentLang,
  reducedMotion,
  refreshScrollTrigger,
  registerSyncProjectsLanguage,
  t,
} from "./state";

export function initProjects(): void {
  const projectsListEl = document.querySelector<HTMLElement>("[data-projects-list]");
  const filterButtons = Array.from(document.querySelectorAll<HTMLElement>("[data-filter]"));
  const viewerFrame = document.querySelector<HTMLElement>("[data-viewer-frame]");
  const viewerImg = document.querySelector<HTMLImageElement>("[data-viewer-img]");
  const viewerBadge = document.querySelector<HTMLElement>("[data-viewer-badge]");
  const viewerTitle = document.querySelector<HTMLElement>("[data-viewer-title]");
  const viewerCta = document.querySelector<HTMLElement>("[data-viewer-cta]");

  const modalOverlay = document.querySelector<HTMLElement>("[data-case-modal-overlay]");
  const modalMeta = document.querySelector<HTMLElement>("[data-modal-meta]");
  const modalImg = document.querySelector<HTMLImageElement>("[data-modal-img]");
  const modalTitle = document.querySelector<HTMLElement>("[data-modal-title]");
  const modalProblem = document.querySelector<HTMLElement>("[data-modal-problem]");
  const modalSolution = document.querySelector<HTMLElement>("[data-modal-solution]");
  const modalTech = document.querySelector<HTMLElement>("[data-modal-tech]");
  const modalLive = document.querySelector<HTMLAnchorElement>("[data-modal-live]");
  const modalCloseBtns = Array.from(
    document.querySelectorAll<HTMLElement>("[data-modal-close], [data-modal-close-btn]")
  );

  let activeFilter = "all";
  let activeProjectId = PROJECTS_DATA[0].id;
  let openModalProjectId: string | null = null;
  let lastFocusedTrigger: Element | null = null;
  let viewerSwitchTimer: number | undefined;

  function getFilteredProjects(): Project[] {
    if (activeFilter === "all") return PROJECTS_DATA;
    return PROJECTS_DATA.filter((p) => p.category === activeFilter);
  }

  function getProjectById(id: string): Project {
    return PROJECTS_DATA.find((p) => p.id === id) || PROJECTS_DATA[0];
  }

  function updateViewer(project: Project, animate = true): void {
    if (!viewerImg || !project) return;
    const lang = getCurrentLang();
    const titleText = project.title[lang] || project.title.es;
    const roleText = project.role[lang] || project.role.es;

    if (viewerBadge) viewerBadge.textContent = `${project.year} / ${roleText}`;
    if (viewerTitle) viewerTitle.textContent = titleText;

    if (viewerImg.getAttribute("src") === project.image) {
      viewerImg.alt = titleText;
      return;
    }

    window.clearTimeout(viewerSwitchTimer);
    if (!animate || reducedMotion.matches) {
      viewerImg.src = project.image;
      viewerImg.alt = titleText;
      viewerImg.classList.remove("is-switching");
      return;
    }

    viewerImg.classList.add("is-switching");
    viewerSwitchTimer = window.setTimeout(() => {
      viewerImg.src = project.image;
      viewerImg.alt = titleText;
      viewerImg.onload = () => viewerImg.classList.remove("is-switching");
      viewerImg.onerror = () => {
        viewerImg.src = `https://placehold.co/1280x800/161210/c99263?text=${encodeURIComponent(
          titleText
        )}`;
        viewerImg.classList.remove("is-switching");
      };
      if (viewerImg.complete) {
        viewerImg.classList.remove("is-switching");
      }
    }, 150);
  }

  function setActiveProject(projectId: string, animateViewer = true): void {
    activeProjectId = projectId;
    const project = getProjectById(projectId);
    if (projectsListEl) {
      projectsListEl.querySelectorAll<HTMLElement>(".project-row").forEach((row) => {
        const isCurrent = row.dataset.projectId === projectId;
        row.classList.toggle("is-active", isCurrent);
        const btn = row.querySelector<HTMLElement>(".project-row__trigger");
        if (btn) btn.setAttribute("aria-expanded", String(isCurrent));
      });
    }
    updateViewer(project, animateViewer);
  }

  function populateCaseModal(project: Project): void {
    if (!project) return;
    const lang = getCurrentLang();
    const titleText = project.title[lang] || project.title.es;
    const catText = project.categoryLabel[lang] || project.categoryLabel.es;
    const roleText = project.role[lang] || project.role.es;

    if (modalMeta) {
      modalMeta.innerHTML = `<span class="case-modal__meta-index">${project.number}</span> / ${catText} / ${project.year} / ${roleText}`;
    }
    if (modalImg) {
      modalImg.src = project.image;
      modalImg.alt = titleText;
      modalImg.onerror = () => {
        modalImg.src = `https://placehold.co/1280x800/161210/c99263?text=${encodeURIComponent(
          titleText
        )}`;
      };
    }
    if (modalTitle) modalTitle.textContent = titleText;
    if (modalProblem) modalProblem.textContent = project.problem[lang] || project.problem.es;
    if (modalSolution) modalSolution.textContent = project.solution[lang] || project.solution.es;
    if (modalTech) modalTech.textContent = project.stack.join(" / ");
    if (modalLive) modalLive.href = project.url;
  }

  function openCaseModal(projectId: string, triggerEl?: Element | null): void {
    if (!modalOverlay) return;
    const project = getProjectById(projectId);
    openModalProjectId = project.id;
    lastFocusedTrigger = triggerEl || document.activeElement;
    populateCaseModal(project);

    modalOverlay.classList.add("is-open");
    modalOverlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    const closeBtn = modalOverlay.querySelector<HTMLElement>("[data-modal-close]");
    closeBtn?.focus();
  }

  function closeCaseModal(): void {
    if (!modalOverlay || !modalOverlay.classList.contains("is-open")) return;
    modalOverlay.classList.remove("is-open");
    modalOverlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    openModalProjectId = null;

    if (lastFocusedTrigger instanceof HTMLElement) {
      lastFocusedTrigger.focus();
    }
  }

  function renderProjectsList(): void {
    if (!projectsListEl) return;
    const lang = getCurrentLang();
    const items = getFilteredProjects();
    if (!items.some((item) => item.id === activeProjectId)) {
      activeProjectId = items[0] ? items[0].id : PROJECTS_DATA[0].id;
    }

    projectsListEl.innerHTML = items
      .map((project) => {
        const isCurrent = project.id === activeProjectId;
        const titleText = project.title[lang] || project.title.es;
        const catText = project.categoryLabel[lang] || project.categoryLabel.es;
        const summaryText = project.summary[lang] || project.summary.es;
        const roleText = project.role[lang] || project.role.es;
        const stackText = project.stack.join(" / ");

        return `
          <article class="project-row ${isCurrent ? "is-active" : ""}" data-project-id="${project.id}">
            <button
              type="button"
              class="project-row__trigger"
              aria-expanded="${isCurrent}"
              data-project-trigger="${project.id}"
            >
              <span class="project-row__index">${project.number}</span>
              <span class="project-row__title">${titleText}</span>
              <span class="project-row__cat">${catText}</span>
            </button>
            <div class="project-row__expand">
              <div class="project-row__expand-inner">
                <div class="project-row__details">
                  <p class="project-row__summary">${summaryText}</p>
                  <p class="project-row__stack">${stackText}</p>
                  <div class="project-mobile-preview">
                    <div class="project-mobile-frame" data-open-modal="${project.id}">
                      <img
                        src="${project.image}"
                        alt="${titleText}"
                        loading="lazy"
                        onerror="this.src='https://placehold.co/1280x800/161210/c99263?text=${encodeURIComponent(
                          titleText
                        )}'"
                      />
                    </div>
                    <div class="project-mobile-footer">
                      <span class="project-mobile-meta">${project.year} / ${roleText}</span>
                      <button type="button" class="project-inline-cta" data-open-modal="${project.id}">
                        <span>${t("projects.viewCase")}</span>
                        <span aria-hidden="true">&#8594;</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    projectsListEl.querySelectorAll<HTMLElement>("[data-project-trigger]").forEach((btn) => {
      const id = btn.getAttribute("data-project-trigger") || "";
      btn.addEventListener("mouseenter", () => {
        if (window.innerWidth >= 900 && activeProjectId !== id) {
          setActiveProject(id, true);
        }
      });
      btn.addEventListener("focus", () => {
        if (window.innerWidth >= 900 && activeProjectId !== id) {
          setActiveProject(id, true);
        }
      });
      btn.addEventListener("click", () => {
        setActiveProject(id, true);
        refreshScrollTrigger(380);
      });
    });

    projectsListEl.querySelectorAll<HTMLElement>("[data-open-modal]").forEach((el) => {
      el.addEventListener("click", () => {
        const id = el.getAttribute("data-open-modal") || activeProjectId;
        openCaseModal(id, el);
      });
    });

    updateViewer(getProjectById(activeProjectId), false);
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.getAttribute("data-filter") || "all";
      filterButtons.forEach((b) => {
        const isSelected = b === btn;
        b.classList.toggle("is-active", isSelected);
        b.setAttribute("aria-selected", String(isSelected));
      });
      const filtered = getFilteredProjects();
      if (filtered.length) {
        activeProjectId = filtered[0].id;
      }
      renderProjectsList();
      refreshScrollTrigger(100);
    });
  });

  if (viewerFrame) {
    viewerFrame.addEventListener("click", () => openCaseModal(activeProjectId, viewerFrame));
    viewerFrame.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openCaseModal(activeProjectId, viewerFrame);
      }
    });
  }

  if (viewerCta) {
    viewerCta.addEventListener("click", (e) => {
      e.stopPropagation();
      openCaseModal(activeProjectId, viewerCta);
    });
  }

  modalCloseBtns.forEach((btn) => {
    btn.addEventListener("click", closeCaseModal);
  });

  modalOverlay?.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeCaseModal();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && openModalProjectId) {
      closeCaseModal();
    }
  });

  registerSyncProjectsLanguage(() => {
    renderProjectsList();
    if (openModalProjectId) {
      populateCaseModal(getProjectById(openModalProjectId));
    }
  });

  renderProjectsList();
}
