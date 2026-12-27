import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from 'react';
import {
  SiPython,
  SiCplusplus,
  SiGnubash,
  SiPytorch,
  SiTensorflow,
  SiOpencv,
  SiUltralytics,
  SiHuggingface,
  SiLangchain,
  SiOllama,
  SiJupyter,
  SiGooglecolab,
  SiReact,
  SiHtml5,
  SiCss,
  SiFastapi,
  SiNodedotjs,
  SiKalilinux,
  SiWireshark,
  SiBurpsuite,
  SiMetasploit,
  SiOwasp,
  SiLinux,
  SiGit,
  SiGithub,
  SiPostman,
  SiAndroid,
  SiJellyfin,
} from 'react-icons/si';
import { TbAssembly, TbBrandPowershell } from 'react-icons/tb';
import SectionBlock from './SectionBlock';

const GithubGraph = lazy(() => import('./GithubGraph'));

/** Delay the calendar chunk and its network request until it is near the viewport. */
const DeferredGithubGraph = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setShow(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref}>
      {show ? (
        <Suspense fallback={<div className="border-4 border-foreground p-4 bg-card min-h-[180px]" aria-hidden="true" />}>
          <GithubGraph />
        </Suspense>
      ) : (
        <div className="border-4 border-foreground p-4 bg-card min-h-[180px]" aria-hidden="true" />
      )}
    </div>
  );
};

interface StackItem {
  name: string;
  icon: ComponentType<{ className?: string }>;
}

const IdaProIcon = ({ className }: { className?: string }) => (
  <span
    aria-hidden="true"
    className={`${className ?? ''} flex items-center justify-center font-mono text-[10px] font-bold leading-none tracking-tight`}
  >
    IDA
  </span>
);

interface StackCategory {
  label: string;
  items: StackItem[];
}

const stack: StackCategory[] = [
  {
    label: 'Languages',
    items: [
      { name: 'Python', icon: SiPython },
      { name: 'C++', icon: SiCplusplus },
      { name: 'Assembly', icon: TbAssembly },
      { name: 'Bash', icon: SiGnubash },
      { name: 'PowerShell', icon: TbBrandPowershell },
    ],
  },
  {
    label: 'AI & Data',
    items: [
      { name: 'PyTorch', icon: SiPytorch },
      { name: 'YOLOv8', icon: SiUltralytics },
      { name: 'TensorFlow', icon: SiTensorflow },
      { name: 'OpenCV', icon: SiOpencv },
      { name: 'Hugging Face', icon: SiHuggingface },
      { name: 'LangChain', icon: SiLangchain },
      { name: 'Ollama', icon: SiOllama },
      { name: 'Jupyter', icon: SiJupyter },
      { name: 'Google Colab', icon: SiGooglecolab },
    ],
  },
  {
    label: 'Web & Backend',
    items: [
      { name: 'React', icon: SiReact },
      { name: 'HTML5', icon: SiHtml5 },
      { name: 'CSS3', icon: SiCss },
      { name: 'FastAPI', icon: SiFastapi },
      { name: 'Node.js', icon: SiNodedotjs },
    ],
  },
  {
    label: 'Security',
    items: [
      { name: 'Kali Linux', icon: SiKalilinux },
      { name: 'Wireshark', icon: SiWireshark },
      { name: 'Burp Suite', icon: SiBurpsuite },
      { name: 'Metasploit', icon: SiMetasploit },
      { name: 'OWASP', icon: SiOwasp },
      { name: 'IDA Pro', icon: IdaProIcon },
    ],
  },
  {
    label: 'Systems & Tools',
    items: [
      { name: 'Linux', icon: SiLinux },
      { name: 'Git', icon: SiGit },
      { name: 'GitHub', icon: SiGithub },
      { name: 'Postman', icon: SiPostman },
      { name: 'Android', icon: SiAndroid },
      { name: 'Jellyfin', icon: SiJellyfin },
    ],
  },
];

const SkillsSection = () => {
  return (
    <SectionBlock id="skills" title="Tech Stack">
      <div className="flex flex-col gap-10">
        <div>
          {stack.map((category) => (
            <div
              key={category.label}
              className="grid grid-cols-1 sm:grid-cols-[11rem_minmax(0,1fr)] gap-4 sm:gap-8 py-4 sm:py-5"
            >
              <h3 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-foreground/70 sm:pt-3.5">
                {category.label}
              </h3>

              <ul className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                {category.items.map(({ name, icon: Icon }) => (
                  <li key={name} className="group relative flex flex-col items-center">
                    <span
                      aria-hidden="true"
                      className="flex h-12 w-12 items-center justify-center border-2 border-foreground/15 bg-card text-foreground/45 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-foreground group-hover:bg-foreground group-hover:text-background rounded-none"
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="sr-only">{name}</span>
                    <span aria-hidden="true" className="tech-label mt-1.5 font-mono text-[9px] font-bold uppercase tracking-wider text-foreground/60">
                      {name}
                    </span>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap border-2 border-foreground bg-background px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100 rounded-none"
                      style={{ boxShadow: '2px 2px 0px 0px currentColor' }}
                    >
                      {name}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Activity Section */}
        <div className="w-full pt-8 border-t-2 border-foreground border-dashed">
          <DeferredGithubGraph />
        </div>
      </div>
    </SectionBlock>
  );
};

export default SkillsSection;
