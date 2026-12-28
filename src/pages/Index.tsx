import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/AboutSection';
import ExperienceSection from '@/components/ExperienceSection';
import EducationSection from '@/components/EducationSection';
import SkillsSection from '@/components/SkillsSection';
import ProjectsSection from '@/components/ProjectsSection';
import GithubActivity from '@/components/GithubActivity';
import BlogSection from '@/components/BlogSection';

import ScrollToTop from '@/components/ScrollToTop';
import Terminal from '@/components/Terminal';
import Finale from '@/components/Finale';

import EasterEgg from '@/components/EasterEgg';

const Index = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <EasterEgg />
      <Navbar />
      <ScrollToTop />
      <Terminal />
      <main id="main-content">
        <HeroSection />
        <AboutSection />
        <ProjectsSection />
        <div className="max-w-6xl mx-auto px-6 pb-14 md:pb-20">
          <GithubActivity />
        </div>
        <ExperienceSection />
        <EducationSection />
        <BlogSection />
        <SkillsSection />
        <Finale />
      </main>
    </div>
  );
};

export default Index;
