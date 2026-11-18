/**
 * Source of truth for the Projects section.
 *
 * `featured` drives the amber FEATURED badge; `live` drives the green LIVE
 * badge and is only true when there is a public URL that actually works.
 *
 * Deliberately flat — no project is treated as more important than the others
 * beyond the featured flag. The AIIMS logbook is a project here, nothing more.
 */

export type ProjectCategory = "frontend" | "backend" | "fullstack";

export type Project = {
  slug: string;
  name: string;
  /** 2–3 sentences, concrete. Shown in full on the card. */
  description: string;
  year: string;
  category: ProjectCategory;
  /** Rendered as mono chips. Order matters — most relevant first. */
  stack: readonly string[];
  links: { live?: string; repo?: string };
  featured: boolean;
  /** Only true when `links.live` is a working public URL. */
  live: boolean;
};

export const projects: readonly Project[] = [
  {
    slug: "amiphoria",
    name: "Amiphoria",
    description:
      "Event registration and QR entry platform for a university fest, built for 10,000+ attendees. Covers signup, OCR-assisted ID verification, admin approval, digital QR passes, and volunteer-operated scanning on event day.",
    year: "2026",
    category: "fullstack",
    stack: [
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Prisma",
      "Clerk",
      "Google Cloud Vision",
      "Three.js",
      "Nodemailer",
      "Railway",
    ],
    links: {
      live: "https://amitypatnaevents.in",
      repo: "https://github.com/CypherNinjaa/Amiphoria",
    },
    featured: true,
    live: true,
  },
  {
    slug: "residency-logbook",
    name: "PG Residency Logbook",
    description:
      "A clinical training record system for emergency medicine residents, replacing paper logbooks. Models 45 entities across rotation postings, attendance, case and procedure logs, and skill sign-offs, with three-tier role access and PDF reporting.",
    year: "2026",
    category: "fullstack",
    stack: [
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Prisma",
      "Clerk",
      "Socket.IO",
      "Web Push",
      "React PDF",
      "Railway",
    ],
    links: {
      repo: "https://github.com/vermaaman02/Hospital-Residency-Logbook",
    },
    featured: true,
    live: false,
  },
  {
    slug: "mys-connect",
    name: "MYS Connect",
    description:
      "A community management platform for an NGO, on web and Android. Centralises member records, community activities and event workflows behind one shared backend.",
    year: "2026",
    category: "fullstack",
    stack: [
      "Next.js",
      "TypeScript",
      "React Native",
      "Expo",
      "Supabase",
      "PostgreSQL",
    ],
    links: {},
    featured: true,
    live: false,
  },
  {
    slug: "seminar-hall-booking",
    name: "Seminar Hall Booking",
    description:
      "Hall booking for a university campus with real-time availability, search and filtering, and three-role access control for students, staff and admins. Includes booking confirmation and admin analytics.",
    year: "2026",
    category: "fullstack",
    stack: [
      "React",
      "TypeScript",
      "Supabase",
      "Material UI",
      "React Hook Form",
      "React Router",
    ],
    links: {
      repo: "https://github.com/CypherNinjaa/SeminarHall-booking-App",
    },
    featured: true,
    live: false,
  },
  {
    slug: "icaies-2026",
    name: "ICAIES 2026",
    description:
      "Conference website for an international academic symposium — programme, speakers, submission information and registration.",
    year: "2026",
    category: "frontend",
    stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    links: {
      live: "https://icaies3-2026.vercel.app",
      repo: "https://github.com/CypherNinjaa/icaies3-2026",
    },
    featured: false,
    live: true,
  },
  {
    slug: "aup-orientation",
    name: "AUP Orientation",
    description:
      "Orientation microsite for an incoming university cohort, with schedule, venue information and campus guidance.",
    year: "2026",
    category: "frontend",
    stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    links: {
      live: "https://orientation.amitypatnaevents.in",
      repo: "https://github.com/CypherNinjaa/AUP_orientation_2026",
    },
    featured: false,
    live: true,
  },
  {
    slug: "bcece-college-predictor",
    name: "BCECE College Predictor",
    description:
      "Predicts eligible engineering colleges from a candidate's rank and category, using previous years' cutoff data. Built after watching classmates guess at it on spreadsheets.",
    year: "2026",
    category: "fullstack",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Vercel"],
    links: {
      live: "https://bcece-college-predictor.vercel.app",
      repo: "https://github.com/CypherNinjaa/BCECE-college-predictor",
    },
    featured: false,
    live: true,
  },
  {
    slug: "essencea-salon",
    name: "Essencea Salon",
    description:
      "Client website for a salon — services, gallery and appointment enquiries, with a content layout the owner can update.",
    year: "2026",
    category: "frontend",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Cloudinary"],
    links: { live: "https://essencea-salon.vercel.app" },
    featured: false,
    live: true,
  },
];

export const featuredProjects = projects.filter((p) => p.featured);

export const projectCategories = [
  { id: "all", label: "All" },
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend" },
  { id: "fullstack", label: "Fullstack" },
] as const;

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
