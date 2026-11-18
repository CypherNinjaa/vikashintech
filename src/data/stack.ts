/**
 * The stack, grouped into filterable categories.
 *
 * The grouping is the point. Thirty-odd names in one undifferentiated pile is
 * noise; the same names split six ways answer the question a reader actually
 * has — "what layer does he work at?" — in one glance. The `all` pseudo-category
 * keeps the unfiltered view available without a second code path.
 *
 * Items are written the way their vendors write them ("Next.js", not "NextJS";
 * "Socket.IO", not "socket.io"). Casing decisions belong to the UI; this file
 * records names.
 */

export type StackCategory = { id: string; label: string };
export type StackItem = { name: string; category: string };

/**
 * Tab order, left to right. `all` leads so the section opens showing everything
 * — a filter that starts pre-filtered hides most of its own content.
 */
export const stackCategories: readonly StackCategory[] = [
  { id: "all", label: "All" },
  { id: "languages", label: "Languages" },
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend" },
  { id: "databases", label: "Databases" },
  { id: "devops", label: "DevOps & Cloud" },
  { id: "mobile", label: "Mobile" },
];

/**
 * Every item, in category order. The flat shape (rather than nesting items
 * under their category) is what makes the `all` view and the per-category views
 * the same render path — one list, one filter.
 *
 * `category` must match a `stackCategories` id other than `all`; a typo here
 * shows up as an empty tab, not a type error.
 */
export const stackItems: readonly StackItem[] = [
  // Languages
  { name: "JavaScript", category: "languages" },
  { name: "TypeScript", category: "languages" },
  { name: "Java", category: "languages" },
  { name: "Python", category: "languages" },
  { name: "C", category: "languages" },
  { name: "C++", category: "languages" },

  // Frontend
  { name: "React", category: "frontend" },
  { name: "Next.js", category: "frontend" },
  { name: "Tailwind CSS", category: "frontend" },
  { name: "Material UI", category: "frontend" },
  { name: "HTML", category: "frontend" },
  { name: "CSS", category: "frontend" },
  { name: "GSAP", category: "frontend" },
  { name: "React Hook Form", category: "frontend" },

  // Backend
  { name: "Node.js", category: "backend" },
  { name: "Express.js", category: "backend" },
  { name: "REST APIs", category: "backend" },
  { name: "Clerk", category: "backend" },
  { name: "Zod", category: "backend" },
  { name: "Socket.IO", category: "backend" },
  { name: "Nodemailer", category: "backend" },

  // Databases
  { name: "PostgreSQL", category: "databases" },
  { name: "MySQL", category: "databases" },
  { name: "MongoDB", category: "databases" },
  { name: "Redis", category: "databases" },
  { name: "Supabase", category: "databases" },
  { name: "Prisma", category: "databases" },

  // DevOps & Cloud
  { name: "Git", category: "devops" },
  { name: "GitHub", category: "devops" },
  { name: "Docker", category: "devops" },
  { name: "Railway", category: "devops" },
  { name: "Vercel", category: "devops" },
  { name: "Netlify", category: "devops" },
  { name: "Cloudinary", category: "devops" },

  // Mobile
  { name: "React Native", category: "mobile" },
  { name: "Expo", category: "mobile" },
  { name: "Android", category: "mobile" },
];

/**
 * Items in one category — or every item, for the `all` pseudo-category.
 *
 * Returns a new array for a real category and the shared `stackItems` for
 * `all`; both are `readonly`, so neither can be mutated by a caller that does
 * not notice the difference.
 */
export function itemsFor(categoryId: string): readonly StackItem[] {
  if (categoryId === "all") return stackItems;
  return stackItems.filter((item) => item.category === categoryId);
}
