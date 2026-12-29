import { Github } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { playClick } from '@/hooks/useSoundEffects';
import { PROJECTS } from '@/data/projects';
import { getSocialLink } from '@/data/constants';
import SectionBlock from './SectionBlock';
import ProjectIndex from './projects/ProjectIndex';
import ProjectDeck from './projects/ProjectDeck';

interface ProjectsSectionProps {
  onProjectHover?: (projectId: string | null) => void;
}

const ProjectsSection = ({ onProjectHover }: ProjectsSectionProps) => {
  // Both layouts stay mounted so CSS can swap them without a flash. Only the
  // visible layout should drive the Activity graph highlight.
  const isMobile = useIsMobile();

  return (
    <SectionBlock id="projects" title="Projects">
      <div className="hidden md:block">
        <ProjectIndex
          projects={PROJECTS}
          onProjectHover={isMobile ? undefined : onProjectHover}
        />
      </div>
      {/* Bleed to the screen edges, then clip sideways: a card thrown off-screen must not
          widen the page (that made the fixed navbar buttons shift on swipe right).
          `clip` (unlike `hidden`) keeps vertical overflow and sticky positioning intact. */}
      <div className="md:hidden -mx-5 px-5 sm:-mx-6 sm:px-6 overflow-x-clip">
        <ProjectDeck
          projects={PROJECTS}
          onProjectHover={isMobile ? onProjectHover : undefined}
        />
      </div>

      {/* Centred on phones so the floating scroll-to-top button doesn't cover it. */}
      <div className="mt-7 md:mt-12 flex justify-center md:justify-start">
        <a
          href={getSocialLink('github')?.href ?? 'https://github.com/Wasiq2006'}
          target="_blank"
          rel="noopener noreferrer"
          onClick={playClick}
          className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] border-b-2 border-foreground pb-1 hover:gap-4 transition-all"
        >
          <Github className="w-4 h-4" aria-hidden />
          View all projects
        </a>
      </div>
    </SectionBlock>
  );
};

export default ProjectsSection;
