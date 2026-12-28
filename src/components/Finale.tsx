import {
  Github,
  Linkedin,
  Mail,
} from 'lucide-react';
import { PROFILE, SOCIAL_LINKS } from '@/data/constants';
import XIcon from '@/components/icons/XIcon';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  github: Github,
  linkedin: Linkedin,
  x: XIcon,
  email: Mail,
};

const Finale = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="contact" className="relative w-full bg-background border-t-8 border-foreground overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 flex flex-col items-center">
        <h2 className="mb-10 sm:mb-16 text-center text-2xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight italic">
          Let's{' '}
          <span className="text-background bg-foreground px-2.5 sm:px-4 py-1 not-italic rounded-none tracking-normal">
            Connect
          </span>
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 w-full place-items-center max-w-2xl mx-auto">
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
                className="group flex min-h-[96px] w-full flex-col items-center justify-center p-4 sm:p-8 border-2 border-foreground bg-card hover:bg-foreground transition-all duration-300 hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] rounded-none"
                style={{ boxShadow: '6px 6px 0px 0px currentColor' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '6px 6px 0px 0px currentColor'; }}
              >
                <Icon className="w-7 h-7 sm:w-8 sm:h-8 group-hover:text-card transition-colors duration-300" />
                <span className="mt-3 sm:mt-4 font-mono text-[11px] sm:text-xs uppercase tracking-widest font-black group-hover:text-background">
                  {link.label}
                </span>
              </a>
            );
          })}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="w-full bg-background pt-10 pb-24 md:pb-10 px-6 mt-auto border-t border-foreground/10">
        <div className="max-w-6xl mx-auto flex justify-center items-center opacity-70">
          <p className="text-[10px] md:text-[11px] font-mono text-foreground uppercase tracking-[0.1em] md:tracking-[0.2em] text-center">
            © {currentYear} {PROFILE.name}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Finale;
