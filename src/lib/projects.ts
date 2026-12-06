export type ProjectSlug = "ambry" | "study-schedule" | "essencea" | "school-management";

export interface ArchitectureNode {
  id: string;
  label: string;
  sublabel: string;
  tier: "client" | "engine" | "storage";
}

export interface EngineeringTradeoff {
  decision: string;
  rejectedOption: string;
  chosenApproach: string;
  rationale: string;
}

export interface ProjectCaseStudy {
  slug: ProjectSlug;
  name: string;
  shortName: string;
  oneLiner: string;
  summary: string;
  platform: string;
  /** Exact date range verified from GitHub commit history */
  commitWindow: string;
  /** Accurate status derived from GitHub commit activity */
  status: "Shipped" | "Completed";
  /** Verified GitHub commit count (sampled from repo history) */
  commits: number;
  commitsLabel: string;
  stars: number;
  /** Only set when the live URL was verified online */
  liveUrl?: string;
  liveDomain?: string;
  repoUrl: string;
  /** Real captured screenshot path under /public/projects/ (optional) */
  screenshot?: string;
  /** Tinted lush stage CSS variable matching globals.css */
  stageVar: string;
  stack: readonly string[];
  problem: {
    lead: string;
    constraints: readonly string[];
  };
  architecture: {
    overview: string;
    nodes: readonly ArchitectureNode[];
    flowSummary: string;
  };
  tradeoffs: readonly EngineeringTradeoff[];
  metrics: readonly { label: string; value: string; context: string }[];
  nextSlug: ProjectSlug;
}

export const projects: readonly ProjectCaseStudy[] = [
  {
    slug: "ambry",
    name: "Ambry",
    shortName: "Ambry",
    oneLiner: "Serverless, AES-256 encrypted Android photo & video backup powered by Telegram (TDLib).",
    summary:
      "Forked Immich's Flutter + Rust mobile client to run hashing, thumbnails, Drift SQLite indexing, per-file encryption, and local 127.0.0.1 HTTP Range video streaming directly on the phone — storing encrypted vaults in private Telegram channels via Kotlin TDLib at $0 server cost.",
    platform: "Android · Flutter · Kotlin · Rust",
    commitWindow: "Nov 21 – Nov 30, 2026",
    status: "Shipped",
    commits: 13,
    commitsLabel: "13 commits",
    stars: 0,
    liveUrl: "https://ambry.vikashin.tech/",
    liveDomain: "ambry.vikashin.tech",
    repoUrl: "https://github.com/CypherNinjaa/free-storage",
    screenshot: "/projects/ambry.webp",
    stageVar: "var(--stage-ambry)",
    stack: ["Dart / Flutter", "Kotlin", "TDLib", "Rust Codecs", "Drift SQLite", "AES-256-GCM", "WorkManager"],
    problem: {
      lead: "Self-hosting photo backup normally demands an always-on server, paid cloud object storage, and ongoing maintenance. Ambry removes the server altogether without sacrificing privacy or a smooth gallery.",
      constraints: [
        "$0 recurring server or S3 infrastructure cost.",
        "End-to-end client-side encryption before any byte leaves the phone.",
        "Clean new-phone restore via passphrase + recovery kit with no hosted database.",
        "Instant video scrubbing of encrypted remote clips without full pre-downloads.",
      ],
    },
    architecture: {
      overview:
        "The phone executes both client and server responsibilities. Ambry keeps Immich's Flutter gallery and Rust codecs while replacing server calls with an on-device LibraryService, Drift SQLite master index, and a Kotlin TDLib plugin talking to private Telegram channels.",
      nodes: [
        { id: "ui", label: "Flutter Gallery UI", sublabel: "Timeline, albums, search", tier: "client" },
        { id: "lib", label: "On-Device LibraryService", sublabel: "SHA-256, EXIF, thumbnails", tier: "engine" },
        { id: "crypto", label: "AES-256 + Drift DB", sublabel: "Per-file keys, SQLite index", tier: "engine" },
        { id: "tdlib", label: "Kotlin TDLib Plugin", sublabel: "Private channel chunk sync", tier: "storage" },
        { id: "stream", label: "127.0.0.1 Range Proxy", sublabel: "On-the-fly video decrypt", tier: "client" },
      ],
      flowSummary:
        "Capture → SHA-256 & thumbnail → Per-file AES-256 encryption → Drift SQLite master index → Pinned System snapshot + TDLib private channels → Localhost HTTP Range streaming.",
    },
    tradeoffs: [
      {
        decision: "Official TDLib client vs. Telegram Bot API",
        rejectedOption: "Telegram Bot API (20 MB download / 50 MB upload cap, restricted history)",
        chosenApproach: "Native Kotlin TDLib client logged into a dedicated Telegram account",
        rationale:
          "Supports files up to 2 GB, resumable chunked downloads for video seeking, and direct private System & Media channels.",
      },
      {
        decision: "Localhost 127.0.0.1 HTTP Range proxy vs. temp-file decryption",
        rejectedOption: "Downloading and decrypting an entire 4K video to disk before playback",
        chosenApproach: "In-app localhost HTTP Range server decrypting requested byte ranges on the fly",
        rationale:
          "Native Android video players already issue HTTP Range requests, enabling immediate playback with minimal temporary storage.",
      },
    ],
    metrics: [
      { label: "Server Cost", value: "$0 / mo", context: "No cloud VM, S3 bucket, or external DB" },
      { label: "Privacy Model", value: "On-device AES", context: "Plaintext never leaves the Android device" },
      { label: "Commit History", value: "Nov 2026", context: "13 commits across architecture & Android build" },
    ],
    nextSlug: "study-schedule",
  },
  {
    slug: "study-schedule",
    name: "Study Schedule",
    shortName: "Study OS",
    oneLiner: "Local-first Productivity OS with File System Access persistence, XP tracking, and a Three.js 3D reader.",
    summary:
      "Unifies syllabus checklists, 24-hour time budgeting, PiP Pomodoro timers, streak tracking, anti-farming RPG progression, and a Three.js 3D flipbook reader — saving directly to local JSON via the File System Access API mirrored in IndexedDB with zero cloud lock-in.",
    platform: "Web PWA · React 19 · Three.js",
    commitWindow: "Aug 9 – Dec 3, 2026",
    status: "Shipped",
    commits: 55,
    commitsLabel: "55 commits",
    stars: 1,
    liveUrl: "https://study.vikashin.tech/",
    liveDomain: "study.vikashin.tech",
    repoUrl: "https://github.com/CypherNinjaa/study_schedule",
    screenshot: "/projects/study-schedule.webp",
    stageVar: "var(--stage-study)",
    stack: ["React 19", "TypeScript", "Vite 8", "Zustand", "Tailwind CSS", "Three.js", "File System Access API", "Vitest", "PWA"],
    problem: {
      lead: "Student productivity workflows scatter across Notion, calendars, timer apps, and spreadsheets — breaking whenever accounts lock up or internet drops.",
      constraints: [
        "100% local-first: zero mandatory accounts and full offline PWA reliability.",
        "Portable user-owned JSON saved directly on disk with sub-2ms local writes.",
        "Tactile 3D EPUB/PDF bookshelf without slowing down core daily study views.",
      ],
    },
    architecture: {
      overview:
        "Zustand drives deterministic study state backed by a dual persistence engine: IndexedDB absorbs rapid offline updates immediately while the File System Access API keeps a portable JSON snapshot synchronized on disk.",
      nodes: [
        { id: "ui", label: "Dashboard & PiP Timer", sublabel: "Streaks, tasks, 24h budget", tier: "client" },
        { id: "reader", label: "Three.js 3D Bookshelf", sublabel: "Lazy EPUB / PDF reader", tier: "client" },
        { id: "store", label: "Zustand State Engine", sublabel: "37 Vitest-verified rules", tier: "engine" },
        { id: "idb", label: "IndexedDB Hot Mirror", sublabel: "< 2ms offline durability", tier: "storage" },
        { id: "fs", label: "File System Access API", sublabel: "Direct local JSON file", tier: "storage" },
      ],
      flowSummary:
        "User action → Pure Zustand state transition → Instant IndexedDB mirror + local JSON write → Offline-capable PWA Service Worker.",
    },
    tradeoffs: [
      {
        decision: "Local JSON + IndexedDB vs. remote SaaS database",
        rejectedOption: "Account signup wall and REST API syncing every timer tick",
        chosenApproach: "Browser File System Access API paired with an IndexedDB hot mirror",
        rationale:
          "Eliminates latency and cloud outages while letting students keep a portable plain JSON archive of their entire study record.",
      },
      {
        decision: "Code-split Three.js reader vs. global WebGL background",
        rejectedOption: "Mounting Three.js across every dashboard tab",
        chosenApproach: "Lazy-loaded Three.js flipbook mounted strictly inside the Library reader",
        rationale:
          "Keeps core daily planning views lightweight and battery-friendly while preserving 3D tactile delight where it matters.",
      },
    ],
    metrics: [
      { label: "Cloud Dependency", value: "0%", context: "Runs offline as an installable PWA" },
      { label: "Automated Tests", value: "37 Passed", context: "Vitest coverage across XP & state slices" },
      { label: "Commit History", value: "Aug – Dec 2026", context: "55 commits in TypeScript 5 + React 19" },
    ],
    nextSlug: "essencea",
  },
  {
    slug: "essencea",
    name: "Essencea Salon",
    shortName: "Essencea",
    oneLiner: "Commercial luxury salon web platform on Next.js 16 and Cloudflare Workers.",
    summary:
      "Production website for Essencea Unisex Salon built on Next.js 16, React 19, Tailwind CSS v4, and Framer Motion 12 — covering services, memberships, gallery, reviews, blog, and appointment booking deployed globally on Cloudflare Workers.",
    platform: "Next.js 16 · Framer Motion · Cloudflare Edge",
    commitWindow: "Aug 3 – Oct 10, 2026",
    status: "Completed",
    commits: 20,
    commitsLabel: "20 commits",
    stars: 0,
    liveUrl: "https://essencea.in/",
    liveDomain: "essencea.in",
    repoUrl: "https://github.com/CypherNinjaa/essencea-salon",
    screenshot: "/projects/essencea.webp",
    stageVar: "var(--stage-essencea)",
    stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS v4", "Framer Motion 12", "Cloudflare Workers", "Dynamic SEO"],
    problem: {
      lead: "Hospitality businesses frequently get stuck with slow page-builder themes that hurt mobile booking conversion and dilute real-world brand craft.",
      constraints: [
        "Sharp editorial typography and high-resolution photography across mobile and desktop.",
        "Dedicated business routes for services, memberships, gallery, booking, and contact.",
        "Low global TTFB on cellular networks plus automated sitemap and crawler metadata.",
      ],
    },
    architecture: {
      overview:
        "Next.js 16 App Router compiled for Cloudflare Workers via Wrangler separates visual brand discovery from streamlined mobile booking and WhatsApp/call actions.",
      nodes: [
        { id: "edge", label: "Cloudflare Workers", sublabel: "Global Wrangler runtime", tier: "storage" },
        { id: "next", label: "Next.js 16 App Router", sublabel: "9 semantic routes", tier: "engine" },
        { id: "motion", label: "Framer Motion 12", sublabel: "Editorial transitions", tier: "client" },
        { id: "seo", label: "Dynamic SEO Layer", sublabel: "sitemap.ts + robots.ts", tier: "engine" },
        { id: "book", label: "Booking Flow", sublabel: "Appointment & WhatsApp UX", tier: "client" },
      ],
      flowSummary:
        "Edge request → Cloudflare Worker route resolution → Pre-rendered layout + Framer Motion polish → Direct appointment conversion.",
    },
    tradeoffs: [
      {
        decision: "Cloudflare Workers edge hosting vs. single-region Node server",
        rejectedOption: "Cold-starting single-region server for regional mobile visitors",
        chosenApproach: "Edge deployment via Wrangler with pre-rendered routes",
        rationale:
          "Keeps photo-heavy salon pages fast on mobile connections right at the moment clients look up services and booking hours.",
      },
    ],
    metrics: [
      { label: "Stack", value: "Next 16 · React 19", context: "App Router + Tailwind v4 + Framer Motion 12" },
      { label: "Hosting", value: "Cloudflare Edge", context: "Deployed via Wrangler at essencea.in" },
      { label: "Commit History", value: "Aug – Oct 2026", context: "20 commits · completed commercial delivery" },
    ],
    nextSlug: "school-management",
  },
  {
    slug: "school-management",
    name: "School Management",
    shortName: "School ERP",
    oneLiner: "Multi-role school management system built with Next.js, PostgreSQL, Prisma, and Clerk RBAC.",
    summary:
      "Full-stack academic ERP uniting Admin, Teacher, Student, and Parent workflows behind server-enforced Clerk role access — covering attendance analytics (Recharts), lesson timetables (Big Calendar), exams, Zod-validated forms, Cloudinary uploads, and Docker Compose setup.",
    platform: "Next.js · PostgreSQL · Prisma · Clerk",
    commitWindow: "Oct 7, 2025 – Jan 8, 2026",
    status: "Completed",
    commits: 100,
    commitsLabel: "100+ commits",
    stars: 1,
    repoUrl: "https://github.com/CypherNinjaa/School-Management",
    stageVar: "var(--stage-school)",
    stack: ["Next.js 14", "TypeScript", "PostgreSQL", "Prisma ORM", "Clerk RBAC", "Tailwind CSS", "Recharts", "Zod", "Cloudinary", "Docker"],
    problem: {
      lead: "Paper attendance registers and fragmented spreadsheets make it hard for schools to coordinate schedules, grading, and parent communication securely.",
      constraints: [
        "Strict server-side data isolation across Admin, Teacher, Student, and Parent roles.",
        "Type-safe relational data modelling for classes, subjects, lessons, attendance, and exams.",
        "Reproducible local & production database setup using Prisma migrations and Docker.",
      ],
    },
    architecture: {
      overview:
        "Clerk middleware guards App Router `(dashboard)` role segments while Server Components query a normalized PostgreSQL schema through Prisma ORM and React Hook Form + Zod validate all writes.",
      nodes: [
        { id: "auth", label: "Clerk RBAC Guard", sublabel: "4-role route protection", tier: "client" },
        { id: "dash", label: "Role Dashboards", sublabel: "Recharts + Big Calendar", tier: "client" },
        { id: "zod", label: "Zod + Server Actions", sublabel: "Validated CRUD mutations", tier: "engine" },
        { id: "pg", label: "PostgreSQL + Prisma", sublabel: "Normalized school schema", tier: "storage" },
        { id: "media", label: "Cloudinary Uploads", sublabel: "Profile & record assets", tier: "storage" },
      ],
      flowSummary:
        "Authenticated request → Clerk role claim check → Protected dashboard RSC → Prisma PostgreSQL transaction → Role-scoped UI & analytics.",
    },
    tradeoffs: [
      {
        decision: "Server-enforced middleware RBAC vs. client-only view hiding",
        rejectedOption: "Shared endpoints hiding admin controls on the frontend",
        chosenApproach: "Role verification inside middleware and server-side Prisma queries",
        rationale:
          "Ensures students and parents cannot access restricted class rosters or grading mutations via direct requests.",
      },
      {
        decision: "Relational PostgreSQL + Prisma vs. document collections",
        rejectedOption: "Duplicating student/class/exam records in NoSQL documents",
        chosenApproach: "Normalized relational tables with foreign keys, migrations, and Docker Compose",
        rationale:
          "Keeps attendance summaries, timetables, and gradebooks consistent across overlapping academic entities.",
      },
    ],
    metrics: [
      { label: "Role Isolation", value: "4 Roles", context: "Admin, Teacher, Student, Parent" },
      { label: "Database", value: "PostgreSQL", context: "Prisma ORM + Docker Compose setup" },
      { label: "Commit History", value: "Oct 2025 – Jan 2026", context: "100+ commits · completed build" },
    ],
    nextSlug: "ambry",
  },
];

export function getProjectBySlug(slug: string): ProjectCaseStudy | undefined {
  return projects.find((p) => p.slug === slug);
}
