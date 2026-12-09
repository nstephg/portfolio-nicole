import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reducedMotion, registerRefreshScrollTrigger } from "./state";

function initTimelineFallback(
  timelineProgress: HTMLElement | null,
  timelineItems: HTMLElement[]
): void {
  if (!timelineProgress || !timelineItems.length) return;
  timelineProgress.style.transform = "scaleY(1)";
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const itemObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-reached");
          }
        });
      },
      { threshold: 0.35 }
    );
    timelineItems.forEach((item) => itemObserver.observe(item));
  } else {
    timelineItems.forEach((item) => item.classList.add("is-reached"));
  }
}

function setupScrollChoreography(): void {
  const timelineWrap = document.querySelector<HTMLElement>("[data-timeline-wrap]");
  const timelineProgress = document.querySelector<HTMLElement>("[data-timeline-progress]");
  const timelineItems = Array.from(document.querySelectorAll<HTMLElement>("[data-timeline-item]"));

  try {
    gsap.registerPlugin(ScrollTrigger);
    registerRefreshScrollTrigger(() => ScrollTrigger.refresh());

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // 1. Hero sticky 3D recede al subir #sobre-mi
      gsap.to(".swiss-shell--hero", {
        scale: 0.93,
        y: -28,
        rotateX: 2.5,
        opacity: 0.35,
        transformOrigin: "center top",
        ease: "none",
        scrollTrigger: {
          trigger: "#sobre-mi",
          start: "top bottom",
          end: "top 12%",
          scrub: true,
        },
      });

      gsap.to(".hero-depth-scrim", {
        opacity: 0.55,
        ease: "none",
        scrollTrigger: {
          trigger: "#sobre-mi",
          start: "top bottom",
          end: "top 15%",
          scrub: true,
        },
      });

      // 2. Franjas superiores suizas
      gsap.utils.toArray<HTMLElement>("[data-anim-strip]").forEach((strip) => {
        gsap.from(strip, {
          opacity: 0,
          x: -14,
          duration: 0.65,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: strip,
            start: "top 88%",
            once: true,
          },
        });
      });

      // 3. Titulares editoriales con revelado tipo cortina (ADN del Hero)
      const headlines = gsap.utils.toArray<HTMLElement>(
        "#habilidades-heading, #proyectos-heading, #trayectoria-heading, #servicios-heading, #contacto-heading"
      );
      headlines.forEach((heading) => {
        gsap.fromTo(
          heading,
          { opacity: 0, y: 22, clipPath: "inset(0 0 100% 0)" },
          {
            opacity: 1,
            y: 0,
            clipPath: "inset(0 0 0% 0)",
            duration: 0.85,
            ease: "expo.out",
            clearProps: "transform,opacity,clipPath",
            scrollTrigger: {
              trigger: heading,
              start: "top 86%",
              once: true,
            },
          }
        );
      });

      // 4. Seccion Sobre Mi (#sobre-mi): cortina de retrato + parallax + secuencia editorial
      const aboutPortrait = document.querySelector<HTMLElement>("[data-about-portrait]");
      const aboutPortraitImg = aboutPortrait?.querySelector<HTMLImageElement>("img");
      const aboutEditorialGrid = document.querySelector<HTMLElement>(".about-editorial-grid");

      if (aboutPortrait && aboutEditorialGrid) {
        const aboutTl = gsap.timeline({
          defaults: { duration: 0.75, ease: "power3.out" },
          scrollTrigger: {
            trigger: aboutEditorialGrid,
            start: "top 82%",
            once: true,
          },
        });

        aboutTl
          .fromTo(
            aboutPortrait,
            { clipPath: "inset(100% 0 0 0 round 14px)", opacity: 0.25 },
            {
              clipPath: "inset(0% 0 0 0 round 14px)",
              opacity: 1,
              duration: 0.95,
              ease: "expo.out",
              clearProps: "clipPath,opacity",
            },
            0
          )
          .from(
            ".about-portrait-caption",
            {
              opacity: 0,
              y: 10,
              duration: 0.55,
              clearProps: "transform,opacity",
            },
            0.22
          )
          .from(
            "#sobre-mi [data-anim-headline]",
            {
              opacity: 0,
              y: 22,
              duration: 0.8,
              ease: "expo.out",
              clearProps: "transform,opacity",
            },
            0.12
          )
          .from(
            "#sobre-mi [data-anim-fade]",
            {
              opacity: 0,
              y: 16,
              stagger: 0.1,
              duration: 0.65,
              clearProps: "transform,opacity",
            },
            0.26
          );
      }

      if (aboutPortraitImg) {
        gsap.fromTo(
          aboutPortraitImg,
          { yPercent: -6, scale: 1.08 },
          {
            yPercent: 6,
            scale: 1.08,
            ease: "none",
            scrollTrigger: {
              trigger: "#sobre-mi",
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      }

      const processSteps = gsap.utils.toArray<HTMLElement>("[data-process-step]");
      if (processSteps.length) {
        gsap.from(processSteps, {
          opacity: 0,
          y: 20,
          stagger: 0.09,
          duration: 0.68,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".about-process-grid",
            start: "top 86%",
            once: true,
          },
        });
      }

      // 5. Seccion Habilidades (#habilidades): matriz arquitectonica en cascada
      const skillColumns = gsap.utils.toArray<HTMLElement>("[data-skill-column]");
      if (skillColumns.length) {
        const skillsTl = gsap.timeline({
          scrollTrigger: {
            trigger: "[data-skills-grid]",
            start: "top 82%",
            once: true,
          },
        });

        skillsTl
          .from(skillColumns, {
            opacity: 0,
            y: 24,
            stagger: 0.1,
            duration: 0.72,
            ease: "power3.out",
            clearProps: "transform,opacity",
          })
          .from(
            ".skill-item",
            {
              opacity: 0,
              x: -10,
              stagger: 0.035,
              duration: 0.45,
              ease: "power2.out",
              clearProps: "transform,opacity",
            },
            0.22
          );
      }

      // 6. Seccion Proyectos (#proyectos): visor y filas en split view
      const viewerFrame = document.querySelector<HTMLElement>("[data-viewer-frame]");
      if (viewerFrame) {
        gsap.fromTo(
          viewerFrame,
          { opacity: 0, scale: 0.97, clipPath: "inset(0 0 12% 0 round 16px)" },
          {
            opacity: 1,
            scale: 1,
            clipPath: "inset(0 0 0% 0 round 16px)",
            duration: 0.85,
            ease: "expo.out",
            clearProps: "transform,opacity,clipPath",
            scrollTrigger: {
              trigger: ".projects-split",
              start: "top 82%",
              once: true,
            },
          }
        );
      }

      const projectRows = gsap.utils.toArray<HTMLElement>(".project-row");
      if (projectRows.length) {
        gsap.from(projectRows, {
          opacity: 0,
          y: 16,
          stagger: 0.07,
          duration: 0.58,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: "[data-projects-list]",
            start: "top 84%",
            once: true,
          },
        });
      }

      // 7. Seccion Trayectoria (#trayectoria): progreso dinamico + entrada de hitos
      gsap.from(".experience-intro > *:not(#trayectoria-heading)", {
        opacity: 0,
        y: 16,
        stagger: 0.08,
        duration: 0.65,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".experience-intro",
          start: "top 84%",
          once: true,
        },
      });

      if (timelineWrap && timelineProgress && timelineItems.length) {
        gsap.from(timelineItems, {
          opacity: 0,
          y: 18,
          stagger: 0.09,
          duration: 0.65,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: timelineWrap,
            start: "top 84%",
            once: true,
          },
        });

        const syncReachedNodes = (progress: number) => {
          const wrapHeight = Math.max(timelineWrap.offsetHeight - 20, 1);
          timelineItems.forEach((item, idx) => {
            const threshold =
              idx === 0 ? 0.02 : Math.min(0.98, item.offsetTop / wrapHeight);
            item.classList.toggle("is-reached", progress >= threshold);
          });
        };

        gsap.fromTo(
          timelineProgress,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: timelineWrap,
              start: "top 68%",
              end: "bottom 65%",
              scrub: 0.25,
              onUpdate: (self) => syncReachedNodes(self.progress),
            },
          }
        );
      }

      // 8. Seccion Servicios (#servicios): acordeon en cascada
      const serviceRows = gsap.utils.toArray<HTMLElement>("[data-service-row]");
      if (serviceRows.length) {
        gsap.from(serviceRows, {
          opacity: 0,
          y: 18,
          stagger: 0.07,
          duration: 0.62,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: "[data-services-accordion]",
            start: "top 84%",
            once: true,
          },
        });
      }

      // 9. Seccion Contacto (#contacto): columnas balanceadas
      gsap.from(".contact-info-col, .contact-form-card", {
        opacity: 0,
        y: 22,
        stagger: 0.12,
        duration: 0.72,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".contact-grid",
          start: "top 84%",
          once: true,
        },
      });
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      initTimelineFallback(timelineProgress, timelineItems);
    });

    if ("fonts" in document) {
      document.fonts.ready.then(() => ScrollTrigger.refresh()).catch(() => {});
    }
    window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
  } catch {
    initTimelineFallback(timelineProgress, timelineItems);
  }
}

export function initAnimations(): void {
  const scrollSentinel = document.querySelector<HTMLElement>("[data-scroll-sentinel]");
  const scrollCue = document.querySelector<HTMLElement>("[data-scroll-cue]");

  // Indicador de scroll del Hero (IntersectionObserver)
  if (scrollSentinel && scrollCue && "IntersectionObserver" in window) {
    const cueObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          scrollCue.classList.toggle("is-hidden", !entry.isIntersecting);
        });
      },
      { threshold: 0 }
    );
    cueObserver.observe(scrollSentinel);
  }

  setupScrollChoreography();
}
