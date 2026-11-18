import { Column } from "@/components/primitives";
import { ProfileHeader } from "@/components/sections/profile-header";
import { AboutSection } from "@/components/sections/about";
import { ContactSection } from "@/components/sections/contact";
import { ProjectsSection } from "@/components/sections/projects";
import { ExperienceSection } from "@/components/sections/experience";
import { TechStackSection } from "@/components/sections/tech-stack";
import { GitHubSection } from "@/components/sections/github";
import { ClosingCta, Quote } from "@/components/sections/closing";
import { Footer } from "@/components/layout/footer";

/**
 * The whole site. One page, one 760px column with dashed side rules, sections
 * stacked in the reference's order:
 *
 *   banner + identity → About → Contact → Projects → Experience
 *   → Tech Stack → GitHub → CTA → quote → footer
 *
 * Section order is deliberate: Contact sits high, directly under About, so a
 * recruiter who reads two paragraphs and wants to reach out does not have to
 * scroll past four more sections to find out how.
 */
export default function Home() {
  return (
    <Column className="bg-bg">
      <ProfileHeader />

      <AboutSection />
      <ContactSection />
      <ProjectsSection />
      <ExperienceSection />
      <TechStackSection />
      <GitHubSection />

      <ClosingCta />
      <Quote />
      <Footer />
    </Column>
  );
}
