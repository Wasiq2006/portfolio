import { useState } from 'react';
import { playPop, playSuccess, playClick } from '@/hooks/useSoundEffects';
import SectionBlock from './SectionBlock';
import {
  Mail,
  Copy,
  Check,
  X,
  Github,
  Linkedin,
  Send,
} from 'lucide-react';
import { PROFILE, SOCIAL_LINKS } from '@/data/constants';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  github: Github,
  linkedin: Linkedin,
};

const contactSocials = SOCIAL_LINKS.filter((l) => l.id !== 'email');
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${PROFILE.email}`;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ContactSection = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [formError, setFormError] = useState<string | null>(null);
  const [sendStatus, setSendStatus] = useState<string | null>(null);
  const [submitState, setSubmitState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  const updateField = (field: 'name' | 'email' | 'message', value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formError) setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitState === 'sending') return;

    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();

    if (!name || !email || !message) {
      playPop();
      setFormError('Please fill in your name, email, and message.');
      setSendStatus(null);
      setSubmitState('idle');
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      playPop();
      setFormError('Please enter a valid email address.');
      setSendStatus(null);
      setSubmitState('idle');
      return;
    }

    setFormError(null);
    setSendStatus(null);
    setSubmitState('sending');

    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          message,
          _subject: `Portfolio message from ${name}`,
          _template: 'table',
          _captcha: 'false',
        }),
      });
      if (!res.ok) throw new Error(`Form request failed with ${res.status}`);
      const result = (await res.json().catch(() => ({}))) as { success?: boolean | string };
      if (result.success === false || result.success === 'false') {
        throw new Error('Form service rejected the message');
      }

      playSuccess();
      setSubmitState('success');
      setSendStatus("Message sent. I'll get back to you soon.");
      setForm({ name: '', email: '', message: '' });
    } catch {
      playPop();
      setSubmitState('error');
      setFormError('Message could not be sent right now. Please email me directly instead.');
    }
  };

  const copyEmail = async () => {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(PROFILE.email);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      // Fallback for browsers / contexts without the async Clipboard API.
      try {
        const textarea = document.createElement('textarea');
        textarea.value = PROFILE.email;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }
    playPop();
    setCopyState(copied ? 'copied' : 'failed');
    setTimeout(() => setCopyState('idle'), copied ? 2000 : 3000);
  };

  return (
    <SectionBlock id="contact" title="Get in touch">
      <div className="grid md:grid-cols-2 gap-8 md:gap-20">
        {/* Left Column: Contact Info */}
        <div className="space-y-8 md:space-y-10">
          <p className="text-foreground/80 leading-relaxed font-light text-lg">
            I'm always interested in hearing about new projects and
            opportunities. Whether you have a question or just want to say hi,
            feel free to drop a message.
          </p>

          <div className="space-y-6">
            <div className="group flex items-center gap-4 p-4 border border-foreground/10 bg-card hover:border-foreground transition-colors duration-300 rounded-none">
              <div className="p-3 bg-foreground text-background self-start rounded-none">
                <Mail className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs uppercase tracking-widest text-foreground/50 mb-1">
                  Email
                </p>
                <p className="font-mono text-sm break-all">{PROFILE.email}</p>
              </div>
              <button
                type="button"
                onClick={copyEmail}
                className="p-2 hover:bg-foreground/10 rounded-none transition-colors relative"
                title={
                  copyState === 'copied'
                    ? 'Copied!'
                    : copyState === 'failed'
                      ? 'Copy failed — select the address and copy it'
                      : 'Copy email'
                }
                aria-label={
                  copyState === 'copied'
                    ? 'Email copied'
                    : copyState === 'failed'
                      ? 'Copy failed'
                      : 'Copy email address'
                }
              >
                {copyState === 'copied' ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : copyState === 'failed' ? (
                  <X className="w-4 h-4 text-red-500" />
                ) : (
                  <Copy className="w-4 h-4 text-foreground/40" />
                )}
                <span role="status" className="sr-only">
                  {copyState === 'copied'
                    ? 'Email address copied to clipboard'
                    : copyState === 'failed'
                      ? 'Could not copy email address'
                      : ''}
                </span>
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-widest text-foreground/50 mb-4">
              Connect
            </p>
            <div className="flex gap-4">
              {contactSocials.map((link) => {
                const Icon = ICON_MAP[link.id];
                if (!Icon) return null;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={playClick}
                    aria-label={link.label}
                    className="p-3 border border-foreground/20 hover:bg-foreground hover:text-background transition-all duration-300 hover:-translate-y-1 active:scale-95 touch-manipulation rounded-none"
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Form */}
        <form onSubmit={handleSubmit} noValidate aria-busy={submitState === 'sending'} className="space-y-6">
          <div className="group relative">
            <input
              id="contact-name"
              type="text"
              required
              placeholder=" "
              value={form.name}
              aria-invalid={formError ? true : undefined}
              aria-describedby={formError ? 'contact-form-error' : undefined}
              onChange={(e) => updateField('name', e.target.value)}
              className="peer w-full bg-transparent border-2 border-foreground/10 px-4 py-4 text-foreground focus:outline-none focus:border-foreground transition-colors rounded-none"
            />
            <label
              htmlFor="contact-name"
              className="absolute left-4 top-4 text-foreground/40 text-sm uppercase tracking-widest transition-all duration-300 pointer-events-none peer-focus:-translate-y-7 peer-focus:text-xs peer-focus:text-foreground peer-focus:bg-background peer-focus:px-2 peer-[:not(:placeholder-shown)]:-translate-y-7 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-foreground peer-[:not(:placeholder-shown)]:bg-background peer-[:not(:placeholder-shown)]:px-2"
            >
              Your Name
            </label>
          </div>

          <div className="group relative">
            <input
              id="contact-email"
              type="email"
              required
              placeholder=" "
              value={form.email}
              aria-invalid={formError ? true : undefined}
              aria-describedby={formError ? 'contact-form-error' : undefined}
              onChange={(e) => updateField('email', e.target.value)}
              className="peer w-full bg-transparent border-2 border-foreground/10 px-4 py-4 text-foreground focus:outline-none focus:border-foreground transition-colors rounded-none"
            />
            <label
              htmlFor="contact-email"
              className="absolute left-4 top-4 text-foreground/40 text-sm uppercase tracking-widest transition-all duration-300 pointer-events-none peer-focus:-translate-y-7 peer-focus:text-xs peer-focus:text-foreground peer-focus:bg-background peer-focus:px-2 peer-[:not(:placeholder-shown)]:-translate-y-7 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-foreground peer-[:not(:placeholder-shown)]:bg-background peer-[:not(:placeholder-shown)]:px-2"
            >
              Email Address
            </label>
          </div>

          <div className="group relative">
            <textarea
              id="contact-message"
              required
              rows={5}
              placeholder=" "
              value={form.message}
              aria-invalid={formError ? true : undefined}
              aria-describedby={formError ? 'contact-form-error' : undefined}
              onChange={(e) => updateField('message', e.target.value)}
              className="peer w-full bg-transparent border-2 border-foreground/10 px-4 py-4 text-foreground focus:outline-none focus:border-foreground transition-colors resize-none rounded-none"
            />
            <label
              htmlFor="contact-message"
              className="absolute left-4 top-4 text-foreground/40 text-sm uppercase tracking-widest transition-all duration-300 pointer-events-none peer-focus:-translate-y-7 peer-focus:text-xs peer-focus:text-foreground peer-focus:bg-background peer-focus:px-2 peer-[:not(:placeholder-shown)]:-translate-y-7 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-foreground peer-[:not(:placeholder-shown)]:bg-background peer-[:not(:placeholder-shown)]:px-2"
            >
              Message
            </label>
          </div>

          {formError && (
            <div
              id="contact-form-error"
              role="alert"
              className="text-sm font-mono text-red-500 border-l-4 border-red-500 pl-3 space-y-2"
            >
              <p>{formError}</p>
              {submitState === 'error' && (
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-block underline hover:no-underline"
                >
                  Open email app instead
                </a>
              )}
            </div>
          )}
          {sendStatus && (
            <p
              role="status"
              className="text-sm font-mono text-foreground/80 border-l-4 border-foreground pl-3"
            >
              {sendStatus}
            </p>
          )}

          <button
            type="submit"
            disabled={submitState === 'sending'}
            onClick={playClick}
            className="w-full group relative flex items-center justify-center gap-3 px-8 py-4 bg-foreground text-background font-mono uppercase tracking-widest overflow-hidden transition-all duration-300 hover:-translate-y-1 active:scale-95 active:shadow-none touch-manipulation rounded-none disabled:opacity-70 disabled:cursor-wait disabled:hover:translate-y-0"
            style={{ boxShadow: '8px 8px 0px 0px rgba(var(--foreground-rgb, 0, 0, 0), 0.2)' }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '8px 8px 0px 0px rgba(var(--foreground-rgb, 0, 0, 0), 0.5)'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '8px 8px 0px 0px rgba(var(--foreground-rgb, 0, 0, 0), 0.2)'; }}
          >
            <span className="relative z-10 font-bold">
              {submitState === 'sending' ? 'Sending...' : 'Send Email'}
            </span>
            <Send className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" />
            <div className="absolute inset-0 bg-foreground translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          </button>
        </form>
      </div>
    </SectionBlock>
  );
};

export default ContactSection;
