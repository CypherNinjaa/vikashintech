/**
 * Single source of truth for identity, links and metadata.
 * Every page title, OG card, sitemap entry and JSON-LD block reads from here —
 * so changing the domain or a handle is a one-line edit.
 */

export const site = {
  /** Legal/documented spelling — matches the resume a recruiter receives. */
  name: "Bikash Kumar",
  /**
   * Bikash/Vikash is a standard transliteration split, and every handle below
   * uses "Vikash". Surfaced in JSON-LD `alternateName` + metadata keywords so a
   * search for either spelling resolves here, and the handles never look like
   * someone else's.
   */
  alternateName: "Vikash Kumar",

  role: "Full-stack engineer",
  /** ≤4 words. Used in the hero meta line and OG cards. */
  roleShort: "Full-stack engineer",

  location: {
    city: "Patna",
    region: "Bihar",
    country: "India",
    countryCode: "IN",
    timezone: "Asia/Kolkata",
    /** Shown in the footer beside the live local clock. */
    label: "Patna, India",
  },

  /** Drives the hero status dot and the tone of /contact. */
  availability: {
    open: true,
    label: "Open to work",
    detail: "Available for full-stack and internship roles",
  },

  url: "https://vikashin.tech",

  email: "vikashkelly@gmail.com",
  phone: "+91 91996 97225",

  socials: {
    github: {
      label: "GitHub",
      username: "CypherNinjaa",
      url: "https://github.com/cypherninjaa",
    },
    linkedin: {
      label: "LinkedIn",
      username: "vikashintech",
      url: "https://www.linkedin.com/in/vikashintech/",
    },
    x: {
      label: "X",
      username: "vikasintech",
      url: "https://x.com/vikasintech",
    },
  },

  education: {
    degree: "BCA",
    institution: "Amity University Patna",
    years: "2024 — 2027",
  },

  meta: {
    title: "Bikash Kumar — Full-stack engineer",
    description:
      "Full-stack engineer in Patna, India. I build role-based systems for hospitals, universities and NGOs — Next.js, TypeScript, PostgreSQL, Prisma.",
    /** Both spellings, so either search finds the site. */
    keywords: [
      "Bikash Kumar",
      "Vikash Kumar",
      "full-stack engineer",
      "Next.js developer",
      "TypeScript",
      "PostgreSQL",
      "Prisma",
      "Patna",
      "India",
    ],
  },
} as const;

export type Site = typeof site;

/** Ordered for the header, footer and ⌘K palette. */
export const navigation = [
  { label: "Work", href: "/work" },
  { label: "Writing", href: "/writing" },
  { label: "About", href: "/about" },
  { label: "Resume", href: "/resume" },
] as const;

export const socialList = [
  site.socials.github,
  site.socials.linkedin,
  site.socials.x,
] as const;
