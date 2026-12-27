import { Github, Linkedin, Mail } from 'lucide-react';
import { PROFILE, SOCIAL_LINKS } from '@/data/constants';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  github: Github,
  linkedin: Linkedin,
  email: Mail,
};

const Finale = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative w-full bg-background border-t-4 border-foreground">
      <div className="max-w-6xl mx-auto px-6 py-16 md:py-20 flex flex-col md:flex-row md:items-end md:justify-between gap-10">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-foreground/50 mb-4">
            Contact
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter leading-[0.95]">
            Have a role or project in mind?
          </h2>
          <a
            href={`mailto:${PROFILE.email}`}
            className="mt-6 inline-flex items-center gap-2 font-mono text-sm border-b-2 border-foreground pb-1 hover:gap-3 transition-all"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            {PROFILE.email}
          </a>
        </div>

        <div className="flex items-center gap-3">
          {SOCIAL_LINKS.map((link) => {
            const Icon = ICON_MAP[link.id];
            if (!Icon) return null;
            const external = link.href.startsWith('http');
            return (
              <a
                key={link.id}
                href={link.href}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                aria-label={link.label}
                className="inline-flex items-center justify-center p-3 border-2 border-foreground/20 text-foreground transition-colors duration-200 hover:border-foreground hover:bg-foreground hover:text-background"
              >
                <Icon className="w-5 h-5" />
              </a>
            );
          })}
        </div>
      </div>

      <div className="border-t border-foreground/10">
        <div className="max-w-6xl mx-auto px-6 py-6 flex justify-center md:justify-start">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-foreground/60">
            © {currentYear} {PROFILE.name}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Finale;
