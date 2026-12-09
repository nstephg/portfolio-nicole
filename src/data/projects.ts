import type { Lang } from "./i18n";

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

export type ProjectCategory = "web" | "ecommerce" | "identity";

export interface Project {
  id: string;
  number: string;
  category: ProjectCategory;
  categoryLabel: Record<Lang, string>;
  year: string;
  role: Record<Lang, string>;
  title: Record<Lang, string>;
  summary: Record<Lang, string>;
  problem: Record<Lang, string>;
  solution: Record<Lang, string>;
  stack: string[];
  image: string;
  url: string;
}

// Array editable: reemplaza títulos, imágenes, URLs y textos aquí
export const PROJECTS_DATA: Project[] = [
  {
    id: "arrowshop",
    number: "01",
    category: "ecommerce",
    categoryLabel: { es: "E-commerce", en: "E-commerce" },
    year: "2026",
    role: { es: "Diseño UI/UX & Desarrollo Full-Stack", en: "UI/UX Design & Full-Stack Dev" },
    title: { es: "ArrowShopOne", en: "ArrowShopOne" },
    summary: {
      es: "Tienda online de artículos de motocross diseñada y desarrollada desde cero, con pasarela de pagos integrada.",
      en: "Motocross gear online store designed and built from scratch, featuring an integrated payment gateway.",
    },
    problem: {
      es: "El emprendimiento necesitaba una tienda online propia para captar más clientes y vender artículos de motocross. Una primera versión no terminó de funcionar a nivel visual ni de experiencia, por lo que se decidió rehacerla por completo.",
      en: "The business needed its own online store to reach more customers and sell motocross gear. An initial version fell short in visual appeal and user experience, leading to a complete rebuild.",
    },
    solution: {
      es: "Se diseñó y desarrolló desde cero una nueva e-commerce funcional, más clara y atractiva, con catálogo organizado e integración de pasarela de pagos lista para operar.",
      en: "A new functional e-commerce platform was designed and built from scratch, with a cleaner interface, an organized catalog, and an integrated payment gateway ready for real transactions.",
    },
    stack: ["HTML", "CSS", "JavaScript", "Figma", "PHP", "MySQL", "Vercel"],
    image: `${base}/images/arrowshopone.webp`,
    url: "https://arrowshopone.store",
  },
  {
    id: "topoavance",
    number: "02",
    category: "web",
    categoryLabel: { es: "Web & Apps", en: "Web & Apps" },
    year: "2025",
    role: { es: "Rediseño UI & Desarrollo Full-Stack", en: "UI Redesign & Full-Stack Dev" },
    title: { es: "TopoAvance", en: "TopoAvance" },
    summary: {
      es: "Rediseño integral de sitio web corporativo para empresa de topografía, con administrador de contenido para el catálogo de maquinaria.",
      en: "Complete corporate website redesign for a surveying company, including a custom CMS for the machinery catalog.",
    },
    problem: {
      es: "La empresa contaba con una página web muy antigua que evidenciaba la falta de diseño, dificultaba la lectura de sus servicios y no proyectaba una imagen profesional.",
      en: "The company had an outdated website that lacked visual direction, made services hard to navigate, and failed to project a professional image.",
    },
    solution: {
      es: "Se realizó un rediseño completo desde cero con una interfaz moderna y clara, además de un administrador de contenido para gestionar el catálogo de máquinas y facilitar consultas de clientes.",
      en: "A full redesign was built from the ground up with a modern, clear interface, along with a custom content manager for the machinery catalog so clients can easily browse and inquire.",
    },
    stack: ["Figma", "HTML", "CSS", "JavaScript", "PHP", "MySQL"],
    image: `${base}/images/topoavance.webp`,
    url: "https://topoavance.com",
  },
  {
    id: "rosemsas",
    number: "03",
    category: "web",
    categoryLabel: { es: "Web & Apps", en: "Web & Apps" },
    year: "2026",
    role: { es: "Rediseño & Desarrollo Full-Stack", en: "Redesign & Full-Stack Dev" },
    title: { es: "Rosemsas", en: "Rosemsas" },
    summary: {
      es: "Rediseño y modernización de sitio web para empresa de empalmes mecánicos, con formulario de contacto conectado al correo corporativo.",
      en: "Website redesign and modernization for a mechanical splicing company, featuring a contact form routed to the corporate email.",
    },
    problem: {
      es: "El sitio anterior era meramente informativo, con un diseño anticuado y sin canales directos que facilitaran el contacto o las cotizaciones con la empresa.",
      en: "The previous site was purely static and outdated, lacking interactive channels to streamline client inquiries and quote requests.",
    },
    solution: {
      es: "Se modernizó la presencia digital con un rediseño completo y responsive, sumando nuevas funcionalidades como un formulario de contacto conectado directamente a la cuenta de correo de la empresa.",
      en: "The digital presence was modernized with a full responsive redesign, adding new functionality including a contact form connected directly to the company's email account.",
    },
    stack: ["Laravel", "PHP", "Tailwind CSS", "JavaScript", "Cloudflare"],
    image: `${base}/images/rosemsas.webp`,
    url: "https://rosemsas.com",
  },
];
