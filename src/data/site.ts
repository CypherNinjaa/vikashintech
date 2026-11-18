/**
 * Single source of truth for identity, links and metadata.
 *
 * Note on framing: Bikash is a full-stack developer who has, among other
 * things, built a system for a hospital department. He is NOT "the AIIMS
 * intern" — that role belongs in the Experience list and nowhere else. No
 * title, description, heading or OG card on this site names an employer.
 */

export const site = {
  /** Legal/documented spelling — matches the resume a recruiter receives. */
  name: "Bikash Kumar",
  /**
   * Bikash/Vikash is a standard transliteration split, and every handle below
   * uses "Vikash". Surfaced in JSON-LD `alternateName` + metadata keywords so a
   * search for either spelling resolves here.
   */
  alternateName: "Vikash Kumar",

  /** The only role label used anywhere on the site. */
  role: "Full Stack Developer",
  roleLong: "Full Stack Developer · Web & Android",

  location: {
    city: "Patna",
    region: "Bihar",
    country: "India",
    countryCode: "IN",
    timezone: "Asia/Kolkata",
    label: "Patna, India",
  },

  availability: {
    open: true,
    label: "Open to work",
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

  /** Short bullets for the "Developer Snapshot" box. */
  snapshot: [
    "Building full-stack products.",
    "Shipping web and Android apps.",
    "Exploring backend engineering.",
    "Learning system design.",
  ],

  meta: {
    title: "Bikash Kumar — Full Stack Developer",
    description:
      "Full Stack Developer from Patna, India. I build web and Android applications with React, Next.js, TypeScript, Node.js and PostgreSQL.",
    keywords: [
      "Bikash Kumar",
      "Vikash Kumar",
      "Full Stack Developer",
      "Next.js",
      "React",
      "TypeScript",
      "React Native",
      "PostgreSQL",
      "Patna",
      "India",
    ],
  },
} as const;

export type Site = typeof site;

/** Anchor nav — this is a single-page site, like the reference. */
export const navigation = [
  { label: "Home", href: "#top" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
] as const;

export const socialList = [
  site.socials.github,
  site.socials.linkedin,
  site.socials.x,
] as const;

/** Sections for the right-edge jump rail, in page order. */
export const sections = [
  { id: "about", label: "About", icon: "user" },
  { id: "contact", label: "Contact", icon: "mail" },
  { id: "projects", label: "Projects", icon: "folder" },
  { id: "experience", label: "Experience", icon: "briefcase" },
  { id: "stack", label: "Tech Stack", icon: "wrench" },
  { id: "github", label: "GitHub", icon: "activity" },
] as const;
