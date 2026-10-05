/**
 * Source of truth for the about page timeline and the resume.
 *
 * `kind` is the discriminator the page groups on — work, leadership and
 * education render as separate blocks rather than one interleaved column, so a
 * reader scanning for employment never has to step over a Class X result.
 *
 * Figures in `highlights` are the credibility load-bearing part of this file,
 * same rule as `projects.ts`: every one verifiable, none rounded up.
 */

export type ExperienceKind = "work" | "leadership" | "education";

/**
 * One timeline row. Generic over `kind` so the three members below form a real
 * discriminated union and `Extract` can narrow on it.
 */
type Entry<K extends ExperienceKind> = {
  kind: K;
  /** Kebab slug. React key, and a stable anchor if one is ever needed. */
  id: string;
  /** The title held. The thing being scanned for, so it leads the row. */
  role: string;
  /** The institution. Named, because institutions carry the weight. */
  org: string;
  /** The unit inside the org, where it changes what the role meant. */
  dept?: string;
  /** Set in the timeline's date column. Em-dashed ranges, as in `projects.ts`. */
  period: string;
  /** One sentence. What it actually was — no adjectives. */
  summary: string;
  /** Two or three. The detail a reader would otherwise have to ask for. */
  highlights?: readonly string[];
};

export type Experience =
  | Entry<"work">
  | Entry<"leadership">
  | Entry<"education">;

export const experience: readonly Experience[] = [
  {
    kind: "work",
    id: "aiims-patna-intern",
    role: "Software Development Intern",
    org: "AIIMS Patna",
    dept: "Department of Emergency Medicine",
    period: "2026",
    summary:
      "Sole developer of the PG Residency Digital Logbook, a clinical training record system for emergency medicine residents.",
    highlights: [
      "Modelled a 45-entity clinical domain: rotation postings, attendance, thesis tracking, case and procedure logs, diagnostic skills, and resident evaluations.",
      "Built three-tier access for HOD, Faculty and Student with Clerk auth, protected routes, and review and sign-off workflows.",
      "46 application routes, PostgreSQL via Prisma, realtime updates over Socket.IO, web push, and PDF report generation.",
    ],
  },
  {
    kind: "work",
    id: "freelance-full-stack",
    role: "Freelance Full-Stack Developer",
    org: "Independent",
    period: "2025 — present",
    summary:
      "Client web projects delivered end to end, from design through deployment.",
    highlights: [
      "A news and article publishing platform, a blog platform, and a salon website.",
      "Two rank-and-category college predictors for BCECE and SRW admissions.",
    ],
  },
  {
    kind: "leadership",
    id: "technocrats-club-tech-head",
    role: "Tech Head",
    org: "Technocrats Club, Amity University Patna",
    period: "2025 — present",
    summary: "Lead technical execution for college events and activities.",
    highlights: ["1st Prize, Techphilia 8.0 — Social Media Design."],
  },
  {
    kind: "education",
    id: "amity-bca",
    role: "Bachelor of Computer Applications (BCA)",
    org: "Amity University Patna",
    period: "2024 — 2027",
    summary: "CGPA 7.65.",
  },
  {
    kind: "education",
    id: "millat-college-class-xii",
    role: "Class XII",
    org: "Millat College, Darbhanga",
    period: "2024",
    summary: "BSEB — 60%.",
  },
  {
    kind: "education",
    id: "bal-kalyan-class-x",
    role: "Class X",
    org: "Bal Kalyan Public School",
    period: "2022",
    summary: "CBSE — 74%.",
  },
];

/**
 * Narrows on the discriminant, so each derived array below keeps its literal
 * `kind` instead of widening back to the full union.
 */
function byKind<K extends ExperienceKind>(kind: K) {
  return (entry: Experience): entry is Extract<Experience, { kind: K }> =>
    entry.kind === kind;
}

export const workExperience = experience.filter(byKind("work"));
export const leadership = experience.filter(byKind("leadership"));
export const education = experience.filter(byKind("education"));
