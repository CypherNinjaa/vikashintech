/**
 * Source of truth for the work index and home page.
 *
 * `caseStudy: true` means a full write-up exists at /work/[slug]; the rest link
 * straight out. Figures in `metrics` are the credibility load-bearing part of
 * this file — every one should be verifiable, and none should be rounded up.
 */

export type Project = {
  slug: string;
  /** Display name. Uppercased by the row component, so write it naturally. */
  name: string;
  /** One line, concrete, no adjectives. Shown under the name in the index. */
  thesis: string;
  year: string;
  /** Your role — matters for the AIIMS project, which was an internship. */
  role: string;
  /** Who it was built for. Institutions carry weight; name them. */
  client?: string;
  stack: readonly string[];
  links: {
    live?: string;
    repo?: string;
  };
  /** Appears on the index row and the case-study masthead. */
  metrics?: readonly { value: string; label: string }[];
  caseStudy: boolean;
  featured: boolean;
};

export const projects: readonly Project[] = [
  {
    slug: "aiims-residency-logbook",
    name: "PG Residency Logbook",
    thesis:
      "A clinical training record system for emergency-medicine residents, replacing paper logbooks across a 45-entity domain.",
    year: "2026",
    role: "Software Development Intern — sole developer",
    client: "AIIMS Patna · Department of Emergency Medicine",
    stack: [
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Prisma",
      "Clerk",
      "Socket.IO",
      "Web Push",
      "Railway",
    ],
    links: {
      repo: "https://github.com/vermaaman02/Hospital-Residency-Logbook",
    },
    metrics: [
      { value: "45", label: "Prisma models" },
      { value: "46", label: "application routes" },
      { value: "3", label: "role hierarchy" },
      { value: "161", label: "commits" },
    ],
    caseStudy: true,
    featured: true,
  },
  {
    slug: "amiphoria",
    name: "Amiphoria",
    thesis:
      "Event registration and QR entry for a university fest — OCR-verified signups, digital passes, and volunteer-operated check-in on event day.",
    year: "2026",
    role: "Lead developer",
    client: "Amity University Patna",
    stack: [
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Prisma",
      "Clerk",
      "Google Cloud Vision",
      "Three.js",
      "Railway",
    ],
    links: {
      live: "https://amitypatnaevents.in",
      repo: "https://github.com/CypherNinjaa/Amiphoria",
    },
    // TODO(bikash): swap in the real event-day figures — registrations,
    // check-ins, peak scan rate. Capacity target is 10,000+.
    metrics: [
      { value: "10K+", label: "capacity target" },
      { value: "OCR", label: "verified signups" },
    ],
    caseStudy: true,
    featured: true,
  },
  {
    slug: "mys-connect",
    name: "MYS Connect",
    thesis:
      "Member, activity and event management for an NGO — one platform across web and Android.",
    year: "2026",
    role: "Full-stack developer",
    client: "Maheshwari Yuva Sangathan, Ranchi",
    stack: ["Next.js", "TypeScript", "React Native", "Expo", "Supabase"],
    links: {},
    caseStudy: false,
    featured: true,
  },
  {
    slug: "seminar-hall-booking",
    name: "Seminar Hall Booking",
    thesis:
      "Real-time hall availability and booking with three-role access control for students, staff and admins.",
    year: "2026",
    role: "Full-stack developer",
    client: "Amity University Patna",
    stack: ["React", "TypeScript", "Supabase", "Material UI"],
    links: {
      repo: "https://github.com/CypherNinjaa/SeminarHall-booking-App",
    },
    caseStudy: false,
    featured: true,
  },
  {
    slug: "icaies-2026",
    name: "ICAIES 2026",
    thesis:
      "Conference site for an international academic symposium — submissions, programme and speaker pages.",
    year: "2026",
    role: "Developer",
    stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    links: {
      live: "https://icaies3-2026.vercel.app",
      repo: "https://github.com/CypherNinjaa/icaies3-2026",
    },
    caseStudy: false,
    featured: false,
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
export const caseStudies = projects.filter((p) => p.caseStudy);

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
