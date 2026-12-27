import SectionBlock from './SectionBlock';
import { playHover } from '@/hooks/useSoundEffects';

const BackgroundSection = () => (
  <SectionBlock id="background" title="Background">
    <div className="grid md:grid-cols-2 gap-12 md:gap-16">
      <div id="experience" className="scroll-mt-28" onMouseEnter={playHover}>
        <h3 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-foreground/70 mb-6">
          Experience
        </h3>
        <p className="font-mono text-xs uppercase tracking-widest text-foreground/50">
          2025 – Present
        </p>
        <h4 className="mt-2 text-lg font-bold">
          <a
            href="https://csconnect.pk/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
          >
            CS-Connect Pakistan
          </a>
        </h4>
        <p className="mt-1 text-base font-semibold text-foreground">
          Community Admin &amp; Linux Mentor
        </p>
        <ul className="mt-4 list-disc space-y-2 pl-5 body-text text-sm">
          <li>Moderate community groups and support students</li>
          <li>Help newcomers get into Linux and open source</li>
          <li>
            R&amp;D and QA tester for the{' '}
            <a
              href="https://unicalc.csconnect.pk/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
            >
              Unicalc
            </a>{' '}
            project
          </li>
        </ul>
      </div>

      <div id="education" className="scroll-mt-28" onMouseEnter={playHover}>
        <h3 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-foreground/70 mb-6">
          Education
        </h3>
        <p className="font-mono text-xs uppercase tracking-widest text-foreground/50">
          2025 – 2029
        </p>
        <h4 className="mt-2 text-lg font-bold text-foreground">
          Bachelor of Computer Science (BSCS)
        </h4>
        <p className="body-text text-sm mt-2">
          Shaheed Zulfikar Ali Bhutto Institute of Science and Technology (SZABIST), Islamabad
          Campus
        </p>
      </div>
    </div>
  </SectionBlock>
);

export default BackgroundSection;
