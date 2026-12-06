/**
 * Verified single source of truth for Vikash (vikashintech).
 * Strict honesty rule: only explicitly approved details and verified public links.
 */

export const site = {
  brand: "vikashintech",
  name: "Vikash",
  legalName: "Vikash Kumar",
  alternateName: "Bikash Kumar",
  role: "Full-Stack Web & Mobile Developer",
  domain: "vikashin.tech",
  url: "https://vikashin.tech",
  email: "vikashkelly@gmail.com",
  location: {
    city: "Patna",
    country: "India",
    timezone: "Asia/Kolkata",
    label: "Patna, India",
  },
  availability: {
    open: true,
    shortLabel: "Open to opportunities",
    detail: "Open to full-stack & mobile engineering roles and select product builds.",
  },
  socials: {
    github: {
      label: "GitHub",
      handle: "@CypherNinjaa",
      url: "https://github.com/CypherNinjaa",
    },
    linkedin: {
      label: "LinkedIn",
      handle: "vikashintech",
      url: "https://www.linkedin.com/in/vikashintech/",
    },
    x: {
      label: "X",
      handle: "@vikasintech",
      url: "https://x.com/vikasintech",
    },
  },
  meta: {
    title: "Vikash — Full-Stack Web & Mobile Developer",
    description:
      "Vikash (vikashintech) — Full-Stack Web & Mobile Developer building encrypted Android apps, local-first web workspaces, and high-craft Next.js products.",
    keywords: [
      "vikashintech",
      "Vikash",
      "Full-Stack Developer",
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Kotlin",
      "Android",
      "GSAP",
      "Three.js",
    ],
  },
} as const;

export interface StackLayer {
  id: string;
  layer: string;
  tools: readonly string[];
  proof: readonly { label: string; href: string }[];
}

export const stackMatrix: readonly StackLayer[] = [
  {
    id: "web-interface",
    layer: "Web & Motion",
    tools: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP", "Framer Motion", "Three.js"],
    proof: [
      { label: "Study Schedule", href: "/work/study-schedule" },
      { label: "Essencea Salon", href: "/work/essencea" },
    ],
  },
  {
    id: "mobile-native",
    layer: "Mobile & Native",
    tools: ["Kotlin", "Android", "Flutter / Dart", "Rust Codecs", "TDLib", "WorkManager"],
    proof: [{ label: "Ambry", href: "/work/ambry" }],
  },
  {
    id: "data-edge",
    layer: "Data, Auth & Edge",
    tools: ["Node.js", "PostgreSQL", "Prisma", "Clerk", "SQLite (Drift)", "IndexedDB", "File System Access API", "Cloudflare Workers", "Docker"],
    proof: [
      { label: "School Management", href: "/work/school-management" },
      { label: "Ambry", href: "/work/ambry" },
      { label: "Study Schedule", href: "/work/study-schedule" },
    ],
  },
];

export interface EngineeringNote {
  slug: string;
  title: string;
  date: string;
  readTime: string;
  href: string;
  summary: string;
}

export const engineeringNotes: readonly EngineeringNote[] = [
  {
    slug: "ambry-zero-server",
    title: "Running encrypted Android photo backup with zero server cost",
    date: "Nov 2026",
    readTime: "4 min",
    href: "/work/ambry",
    summary: "Moving hashing, thumbnails, Drift SQLite indexing, and HTTP Range video decryption onto the phone over Kotlin TDLib.",
  },
  {
    slug: "study-os-local-first",
    title: "Why Study Schedule writes straight to local JSON instead of a cloud DB",
    date: "Dec 2026",
    readTime: "3 min",
    href: "/work/study-schedule",
    summary: "Pairing File System Access API with an IndexedDB hot mirror and a code-split Three.js 3D book reader.",
  },
  {
    slug: "essencea-cloudflare-edge",
    title: "Shipping a visual-heavy Next.js 16 salon platform on Cloudflare Workers",
    date: "Oct 2026",
    readTime: "3 min",
    href: "/work/essencea",
    summary: "Multi-route booking architecture, Framer Motion polish, and automated technical SEO at the edge.",
  },
  {
    slug: "school-erp-rbac",
    title: "Enforcing 4-role isolation in a PostgreSQL & Prisma school ERP",
    date: "Jan 2026",
    readTime: "4 min",
    href: "/work/school-management",
    summary: "Server-side Clerk role boundaries, Zod validation, and relational scheduling across Admin, Teacher, Student, and Parent views.",
  },
];
