import { PersonalIntro } from "@/components/home/PersonalIntro";
import { ProjectsShowcase } from "@/components/home/ProjectsShowcase";
import { InteractiveArtifacts } from "@/components/artifacts/InteractiveArtifacts";
import { EngineeringNotes } from "@/components/home/EngineeringNotes";

export default function HomePage() {
  return (
    <div className="editorial-shell pt-20 pb-16 sm:pt-28 sm:pb-24">
      <PersonalIntro />
      <div className="mt-16 sm:mt-20">
        <ProjectsShowcase />
      </div>
      <div className="mt-20 sm:mt-24">
        <InteractiveArtifacts />
      </div>
      <div className="mt-20 sm:mt-24">
        <EngineeringNotes />
      </div>
    </div>
  );
}
