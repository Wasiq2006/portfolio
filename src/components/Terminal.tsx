import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  Terminal as TerminalIcon,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import {
  playTerminalOpen,
  playTerminalClose,
  playKeyTick,
  playSuccess,
  playError,
  playClick,
} from '@/hooks/useSoundEffects';
import { useIsMobile } from '@/hooks/use-mobile';
import { PROFILE, SOCIAL_LINKS, getSocialLink } from '@/data/constants';
import { PROJECTS } from '@/data/projects';

interface CommandOutput {
  id: number;
  type: 'command' | 'response' | 'error';
  content: React.ReactNode;
}

const Terminal = ({ dockMobile = false }: { dockMobile?: boolean }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [terminalTheme, setTerminalTheme] = useState('text-white/90');
  const [input, setInput] = useState('');
  const [gameMode, setGameMode] = useState(false);
  const [targetNumber, setTargetNumber] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [commandLog, setCommandLog] = useState<string[]>([]);
  const [commandLogIndex, setCommandLogIndex] = useState(-1);
  const isMobile = useIsMobile();
  const [history, setHistory] = useState<CommandOutput[]>([
    {
      id: 0,
      type: 'response',
      content: (
        <div className="mb-2">
          <p>Welcome to Wasiq's Portfolio Terminal v1.0.0</p>
          <p>
            I'm Wasiq's virtual assistant. Type{' '}
            <span className="text-green-400">help</span> for commands, or ask
            me about Wasiq's work, skills or contact details.
          </p>
        </div>
      ),
    },
  ]);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  // Focus input when clicking anywhere in the terminal
  const handleTerminalClick = () => {
    inputRef.current?.focus();
  };

  // Remember what had focus before opening so it can be restored on close.
  const openTerminal = useCallback(() => {
    lastFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    playTerminalOpen();
    setIsOpen(true);
  }, []);

  // Scroll to bottom on new history
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, isOpen]);

  // Restore focus to the opener when the dialog closes.
  useEffect(() => {
    if (isOpen) return;
    lastFocusedRef.current?.focus?.();
    lastFocusedRef.current = null;
  }, [isOpen]);

  // Global keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) {
          playTerminalClose();
          setIsOpen(false);
        } else {
          openTerminal();
        }
      }
      if (e.key === 'Escape' && isOpen) {
        playTerminalClose();
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, openTerminal]);

  // Keep Tab / Shift+Tab inside the dialog while it is open.
  const handleDialogKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !panelRef.current) return;
    const focusables = Array.from(
      panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]):not([tabindex="-1"]), input:not([disabled]):not([tabindex="-1"])'
      )
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;

    if (e.shiftKey && (active === first || !panelRef.current.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const github = getSocialLink('github');
  const linkedin = getSocialLink('linkedin');
  const x = getSocialLink('x');

  const getCommandResponse = useCallback(
    (cmd: string): React.ReactNode | null => {
      switch (cmd) {
        case 'help':
          return (
            <div className="grid grid-cols-[100px_1fr] gap-x-4 gap-y-1">
              <span className="text-green-400">ls</span>{' '}
              <span>List available files</span>
              <span className="text-green-400">cat [file]</span>{' '}
              <span>Read a file</span>
              <span className="text-green-400">about</span>{' '}
              <span>Learn about me</span>
              <span className="text-green-400">skills</span>{' '}
              <span>View technical skills</span>
              <span className="text-green-400">projects</span>{' '}
              <span>List recent projects</span>
              <span className="text-green-400">contact</span>{' '}
              <span>How to reach me</span>
              <span className="text-green-400">theme [t]</span>{' '}
              <span>Change theme (green, amber, white)</span>
              <span className="text-green-400">play</span>{' '}
              <span>Play a minigame</span>
              <span className="text-green-400">clear</span>{' '}
              <span>Clear the terminal</span>
              <span className="text-green-400">exit</span>{' '}
              <span>Close terminal</span>
            </div>
          );
        case 'ls':
          return (
            <div className="grid grid-cols-2 gap-2 text-blue-400">
              <span>README.md</span>
              <span>experience.txt</span>
              <span>education.txt</span>
              <span>roadmap.sh</span>
            </div>
          );
        case 'cat readme.md':
          return "Wasiq's Portfolio v1.0.0. Built with React, TypeScript, and a passion for cybersecurity and DevOps.";
        case 'cat experience.txt':
          return 'No professional experience yet, but actively building hands-on cybersecurity and DevOps projects.';
        case 'cat education.txt':
          return 'Currently pursuing BSCS at SZABIST, specializing in Cybersecurity and DevOps.';
        case 'cat roadmap.sh':
          return 'Next up: Deepening AI and computer vision, build secure CI/CD pipelines, deepen pentesting skills, contribute to open-source security projects.';
        case 'about':
          return `I'm ${PROFILE.name}, a CS student passionate about cybersecurity and DevOps. I explore system security and infrastructure automation through hands-on projects.`;
        case 'skills':
          return (
            <div>
              <p className="mb-1 text-yellow-400">CORE SPECIALIZATIONS:</p>
              <p>• Cybersecurity & Network Security</p>
              <p>• Artificial Intelligence & Computer Vision</p>
              <p>• DevOps & Containerization</p>
              <p>• Linux & System Administration</p>
              <p>• Cryptography & Encryption</p>
              <p>• Penetration Testing & Threat Analysis</p>
              <p>• System Automation & Infrastructure</p>
            </div>
          );
        case 'projects':
          return (
            <div className="flex flex-col gap-1">
              <p className="mb-1 text-purple-400">RECENT WORK:</p>
              {PROJECTS.map((project, i) => (
                <a key={project.id} href="#projects" className="text-blue-400 hover:underline">
                  {i + 1}. {project.title}
                </a>
              ))}
            </div>
          );
        case 'contact':
          return (
            <div>
              <p className="text-red-400 mb-1">REACH OUT:</p>
              <p>
                Email:{' '}
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="text-current hover:underline"
                >
                  {PROFILE.email}
                </a>
              </p>
              <p>
                LinkedIn:{' '}
                <a
                  href={linkedin.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-current hover:underline"
                >
                  LinkedIn Profile
                </a>
              </p>
              <p>
                GitHub:{' '}
                <a
                  href={github.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-current hover:underline"
                >
                  {github.href.replace('https://', '')}
                </a>
              </p>
              <p>
                X:{' '}
                <a
                  href={x.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-current hover:underline"
                >
                  {x.href.replace('https://', '')}
                </a>
              </p>
            </div>
          );
        default:
          return null;
      }
    },
    [github, linkedin, x],
  );

  const processQuery = useCallback(
    (input: string): React.ReactNode | null => {
      const lower = input.toLowerCase();

      // Greeting
      if (lower.match(/^(hi|hello|hey|greetings)/)) {
        return "Hello! I'm Wasiq's virtual assistant. How can I help you today?";
      }

      // About
      if (lower.match(/(who|about|author|creator|developer)/)) {
        return getCommandResponse('about');
      }

      // Skills
      if (lower.match(/(skill|stack|tech|language|framework)/)) {
        return getCommandResponse('skills');
      }

      // Projects
      if (lower.match(/(project|work|app|site|portfolio)/)) {
        return getCommandResponse('projects');
      }

      // Contact
      if (lower.match(/(contact|email|reach|hire|github|linkedin|twitter|x\.com)/)) {
        return getCommandResponse('contact');
      }

      return null;
    },
    [getCommandResponse],
  );

  const handleCommand = useCallback(
    (cmd: string) => {
      const trimmedCmd = cmd.trim();
      if (!trimmedCmd) return;

      // Add to command log for arrow-key history
      setCommandLog((prev) => [...prev, trimmedCmd]);
      setCommandLogIndex(-1);

      const newHistory: CommandOutput[] = [
        ...history,
        {
          id: Date.now(),
          type: 'command',
          content: `${gameMode ? 'game@portfolio:~$' : 'guest@portfolio:~$'} ${cmd}`,
        },
      ];

      if (gameMode) {
        const num = parseInt(trimmedCmd);
        if (
          trimmedCmd.toLowerCase() === 'exit' ||
          trimmedCmd.toLowerCase() === 'quit'
        ) {
          setGameMode(false);
          newHistory.push({
            id: Date.now() + 1,
            type: 'response',
            content: (
              <span className="text-yellow-400">Exited game mode.</span>
            ),
          });
          playTerminalClose();
        } else if (isNaN(num)) {
          newHistory.push({
            id: Date.now() + 1,
            type: 'error',
            content: (
              <span className="text-red-400">
                Please enter a valid number, or type 'exit' to quit.
              </span>
            ),
          });
          playError();
        } else {
          const newAttempts = attempts + 1;
          setAttempts(newAttempts);
          if (num === targetNumber) {
            setGameMode(false);
            newHistory.push({
              id: Date.now() + 1,
              type: 'response',
              content: (
                <span className="text-green-400">
                  🎉 Correct! You guessed the number {targetNumber} in{' '}
                  {newAttempts} attempts!
                </span>
              ),
            });
            playSuccess();
          } else if (num < targetNumber) {
            newHistory.push({
              id: Date.now() + 1,
              type: 'response',
              content: (
                <span className="text-blue-400">
                  Too low! Try a higher number.
                </span>
              ),
            });
            playKeyTick();
          } else {
            newHistory.push({
              id: Date.now() + 1,
              type: 'response',
              content: (
                <span className="text-blue-400">
                  Too high! Try a lower number.
                </span>
              ),
            });
            playKeyTick();
          }
        }
        setHistory(newHistory);
        return;
      }

      const [cmdName, ...args] = trimmedCmd.toLowerCase().split(' ');

      if (cmdName === 'clear') {
        playClick();
        setHistory([]);
        return;
      }

      if (cmdName === 'play') {
        const generatedNumber = Math.floor(Math.random() * 100) + 1;
        setTargetNumber(generatedNumber);
        setAttempts(0);
        setGameMode(true);
        newHistory.push({
          id: Date.now() + 1,
          type: 'response',
          content: (
            <div className="text-yellow-400">
              <p>
                🎮 <b>Number Guessing Game Started!</b> 🎮
              </p>
              <p>I have picked a number between 1 and 100.</p>
              <p>Enter your guess below, or type 'exit' to quit.</p>
            </div>
          ),
        });
        playSuccess();
        setHistory(newHistory);
        return;
      }

      if (cmdName === 'exit') {
        playTerminalClose();
        setIsOpen(false);
        return;
      }

      if (cmdName === 'theme') {
        const themes: Record<string, { label: string; className: string }> = {
          green: { label: 'green', className: 'text-green-400' },
          amber: { label: 'amber', className: 'text-amber-400' },
          yellow: { label: 'amber', className: 'text-amber-400' },
          white: { label: 'white', className: 'text-white/90' },
        };
        const chosen = args[0] ? themes[args[0]] : undefined;
        if (chosen) {
          setTerminalTheme(chosen.className);
          playSuccess();
          newHistory.push({
            id: Date.now() + 1,
            type: 'response',
            content: `Terminal theme set to ${chosen.label}.`,
          });
        } else {
          playError();
          newHistory.push({
            id: Date.now() + 1,
            type: 'error',
            content: <span>Usage: theme green | amber | white</span>,
          });
        }
        setHistory(newHistory);
        return;
      }

      // Try exact command match
      let response = getCommandResponse(trimmedCmd.toLowerCase());

      // If no exact match, try natural language processing
      if (!response) {
        response = processQuery(trimmedCmd);
      }

      // Default fallback
      if (!response) {
        playError();
        response = (
          <span className="text-red-400">
            Command not understood. Try asking "who are you?", "show skills", or
            type 'help'.
          </span>
        );
      } else {
        playSuccess();
      }

      newHistory.push({
        id: Date.now() + 1,
        type: 'response',
        content: response,
      });

      setHistory(newHistory);
    },
    [
      history,
      gameMode,
      attempts,
      targetNumber,
      getCommandResponse,
      processQuery,
    ],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    handleCommand(input);
    setInput('');
  };

  /** Arrow-key command history navigation */
  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandLog.length === 0) return;
      const nextIndex =
        commandLogIndex === -1
          ? commandLog.length - 1
          : Math.max(0, commandLogIndex - 1);
      setCommandLogIndex(nextIndex);
      setInput(commandLog[nextIndex]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (commandLogIndex === -1) return;
      const nextIndex = commandLogIndex + 1;
      if (nextIndex >= commandLog.length) {
        setCommandLogIndex(-1);
        setInput('');
      } else {
        setCommandLogIndex(nextIndex);
        setInput(commandLog[nextIndex]);
      }
    }
  };

  const [touchStart, setTouchStart] = useState<number | null>(null);

  // Only a drag that starts on the pull handle/header closes the terminal, so
  // scrolling the output with a finger doesn't dismiss it.
  const handleTouchStart = (e: React.TouchEvent) => {
    const target = e.target as Element | null;
    if (!target?.closest?.('[data-terminal-drag]')) {
      setTouchStart(null);
      return;
    }
    setTouchStart(e.touches[0]?.clientY ?? null);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const currentTouch = e.touches[0]?.clientY;
    if (currentTouch === undefined) return;
    const diff = currentTouch - touchStart;

    // Swipe down to close (threshold 100px)
    if (diff > 100) {
      playTerminalClose();
      setIsOpen(false);
      setTouchStart(null);
    }
  };

  const handleTouchEnd = () => {
    setTouchStart(null);
  };

  if (!isOpen) {
    return (
      <div className={dockMobile ? "fixed top-1.5 right-6 z-[61] lg:top-auto lg:bottom-6 lg:z-50 group" : "fixed bottom-6 right-6 z-50 group"}>
        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-black text-white text-[10px] rounded-none opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          {isMobile ? 'Terminal' : 'Ctrl + K'}
        </div>
        <button
          onClick={openTerminal}
          type="button"
          className="p-3 max-lg:p-2.5 max-lg:border-2 bg-card border border-foreground hover:bg-foreground hover:text-background transition-all duration-300 active:scale-95 rounded-none"
          style={{ boxShadow: '4px 4px 0px 0px currentColor' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '4px 4px 0px 0px currentColor'; }}
          aria-label="Open Terminal"
        >
          <TerminalIcon className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-300"
      onClick={() => setIsOpen(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Portfolio terminal"
        onKeyDown={handleDialogKeyDown}
        className={`bg-[#0c0c0c] border border-white/20 shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)] w-full transition-all duration-300 flex flex-col font-mono text-sm md:text-base selection:bg-white/20 active:border-white/40 rounded-none overflow-hidden ${
          isMaximized ? 'h-[95vh] w-[95vw]' : 'max-w-2xl h-[600px]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag indicator for mobile */}
        <div
          data-terminal-drag
          className="md:hidden w-12 h-1.5 bg-white/20 rounded-none mx-auto mt-2"
        />

        {/* Header */}
        <div
          data-terminal-drag
          className="flex items-center justify-between px-4 py-2 border-b border-white/10 bg-[#1a1a1a]"
        >
          <div className="flex items-center gap-2">
            {/* Decorative window dots: pointer shortcuts mirroring the labelled
                icon buttons on the right, which are what keyboard/AT users get. */}
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              className="w-3 h-3 rounded-none bg-red-500 hover:bg-red-600 cursor-pointer active:scale-90 transition-transform"
              onClick={() => {
                playTerminalClose();
                setIsOpen(false);
              }}
            />
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              className="w-3 h-3 rounded-none bg-yellow-500 hover:bg-yellow-600 cursor-pointer active:scale-90 transition-transform"
              onClick={() => setIsMaximized(false)}
            />
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              className="w-3 h-3 rounded-none bg-green-500 hover:bg-green-600 cursor-pointer active:scale-90 transition-transform"
              onClick={() => setIsMaximized(true)}
            />
            <span className="ml-2 text-white/60 text-xs">
              guest@wasiq-portfolio:~
            </span>
          </div>
          <div className="flex items-center gap-3 text-white/40">
            <button
              type="button"
              onClick={() => setIsMaximized(!isMaximized)}
              className="hover:text-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-white/60"
              aria-label={isMaximized ? 'Restore window' : 'Maximize window'}
            >
              {isMaximized ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </button>
            <button
              type="button"
              onClick={() => {
                playTerminalClose();
                setIsOpen(false);
              }}
              className="hover:text-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-white/60"
              aria-label="Close terminal"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* content */}
        <div
          className={`flex-1 overflow-y-auto p-4 selection:bg-white/20 ${terminalTheme}`}
          ref={scrollRef}
          onClick={handleTerminalClick}
        >
          <div role="log" aria-live="polite" aria-relevant="additions" aria-label="Terminal output">
            {history.map((entry) => (
              <div key={entry.id} className="mb-2 break-words">
                {entry.content}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <span className="text-green-400 shrink-0">
              {gameMode ? 'game@portfolio:~$' : 'guest@portfolio:~$'}
            </span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                playKeyTick();
              }}
              onKeyDown={handleInputKeyDown}
              className="flex-1 bg-transparent border-none outline-none text-current focus:ring-0 p-0"
              autoFocus
              spellCheck={false}
              autoComplete="off"
              aria-label="Terminal input"
            />
          </form>
        </div>
      </div>
    </div>
  );
};

export default Terminal;
