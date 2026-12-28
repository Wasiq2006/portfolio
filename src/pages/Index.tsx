import { useMemo, useState } from 'react';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/AboutSection';
import ExperienceSection from '@/components/ExperienceSection';
import EducationSection from '@/components/EducationSection';
import SkillsSection from '@/components/SkillsSection';
import ProjectsSection from '@/components/ProjectsSection';
import GithubActivity from '@/components/GithubActivity';
import BlogSection from '@/components/BlogSection';
import { PROJECTS } from '@/data/projects';
import {
  formatActivityDate,
  isWithinActivityRange,
  type ActivityHighlight,
} from '@/lib/githubActivity';

import ScrollToTop from '@/components/ScrollToTop';
import Terminal from '@/components/Terminal';
import Finale from '@/components/Finale';

import EasterEgg from '@/components/EasterEgg';

type HighlightSource =
  | { kind: 'project'; id: string }
  | { kind: 'writing'; date: string };

const Index = () => {
  const [highlightSource, setHighlightSource] = useState<HighlightSource | null>(null);

  const highlight = useMemo<ActivityHighlight | undefined>(() => {
    if (!highlightSource) return undefined;
    if (highlightSource.kind === 'project') {
      const project = PROJECTS.find((p) => p.id === highlightSource.id);
      if (!project?.contributionDates?.length) return undefined;
      return {
        kind: 'project',
        dates: project.contributionDates,
        label: project.title,
      };
    }
    // Older write-ups fall outside the rolling year the graph displays.
    if (!isWithinActivityRange(highlightSource.date)) return undefined;
    return {
      kind: 'writing',
      dates: [highlightSource.date],
      label: formatActivityDate(highlightSource.date),
    };
  }, [highlightSource]);

  const handleProjectHover = (projectId: string | null) => {
    setHighlightSource((current) => {
      if (projectId) return { kind: 'project', id: projectId };
      return current?.kind === 'project' ? null : current;
    });
  };

  const handlePostHover = (date: string | null) => {
    setHighlightSource((current) => {
      if (date) return { kind: 'writing', date };
      return current?.kind === 'writing' ? null : current;
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <EasterEgg />
      <Navbar />
      <ScrollToTop />
      <Terminal />
      <main id="main-content">
        <HeroSection />
        <AboutSection />
        <ProjectsSection onProjectHover={handleProjectHover} />
        <div className="max-w-6xl mx-auto px-6 pb-14 md:pb-20">
          <GithubActivity highlight={highlight} />
        </div>
        <ExperienceSection />
        <EducationSection />
        <BlogSection onPostHover={handlePostHover} />
        <SkillsSection />
        <Finale />
      </main>
    </div>
  );
};

export default Index;
