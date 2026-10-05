/**
 * The stack, split three ways by how well each thing is actually known.
 *
 * The split is the point. A flat list of thirty technologies claims fluency in
 * all thirty and is therefore worth nothing to the person reading it; three
 * honest tiers tell them what can be handed over on day one. Moving an item up
 * a tier is a decision, not a formality.
 */

export type StackTier = {
  /** Kebab slug. React key, and a stable anchor if one is ever needed. */
  id: string;
  /** The tier heading. The honesty is the point — do not soften these. */
  label: string;
  /** One line on what the tier claims, so the label cannot be misread. */
  blurb: string;
  /** Written as the vendor writes it. Never uppercased. */
  items: readonly string[];
};

export const stack: readonly StackTier[] = [
  {
    id: "primary",
    label: "Reach for first",
    blurb:
      "What I pick by default and can build with end to end without looking things up.",
    items: [
      "TypeScript",
      "Next.js",
      "React",
      "PostgreSQL",
      "Prisma",
      "Tailwind CSS",
      "Clerk",
      "Railway",
      "Vercel",
      "Git",
    ],
  },
  {
    id: "comfortable",
    label: "Know well",
    blurb:
      "Used across several projects. Productive from the first day, with the documentation open.",
    items: [
      "Node.js",
      "Express",
      "Supabase",
      "React Native",
      "Expo",
      "Material UI",
      "React Hook Form",
      "Zod",
      "Socket.IO",
      "Redis",
    ],
  },
  {
    id: "shipped-once",
    label: "Shipped with once",
    blurb:
      "One finished, deployed project each. Enough to be useful, not enough to claim depth.",
    items: [
      "Java",
      "Python",
      "C++",
      "MongoDB",
      "MySQL",
      "Docker",
      "GSAP",
      "Three.js",
      "Google Cloud Vision",
      "Cloudinary",
      "PHP",
    ],
  },
];
