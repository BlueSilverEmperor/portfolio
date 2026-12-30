import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Terminal, X } from 'lucide-react';
import {
  AFFILIATIONS,
  FLAVOR_META,
  FlavorMode,
  MISSION_LOGS,
  PROFILE,
  PROJECTS_BY_FLAVOR,
  TRACK_ORDER,
} from '../data/portfolioData';

export type CliTargetView = 'gateway' | FlavorMode;

interface TerminalCliProps {
  isOpen: boolean;
  onClose: () => void;
  currentView: CliTargetView;
  onNavigate: (view: CliTargetView) => void;
  pendingCommand?: string | null;
  onConsumePendingCommand?: () => void;
}

interface TerminalLine {
  id: number;
  kind: 'cmd' | 'out' | 'accent' | 'err';
  text: string;
}

const COMMANDS = [
  'help',
  'whoami',
  'ls',
  'tracks',
  'open',
  'cd',
  'projects',
  'logs',
  'contact',
  'clear',
  'exit',
];

export const TerminalCli: React.FC<TerminalCliProps> = ({
  isOpen,
  onClose,
  currentView,
  onNavigate,
  pendingCommand = null,
  onConsumePendingCommand,
}) => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [closing, setClosing] = useState(false);
  const [queue, setQueue] = useState<TerminalLine[]>([]);
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 1,
      kind: 'accent',
      text: 'BLUESILVEREMPEROR // TACTICAL SHELL v2.0 — Type "help" for commands.',
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(2);

  const closeTimerRef = useRef<number | null>(null);
  const closingRef = useRef(false);

  const requestClose = useCallback(
    (after?: () => void) => {
      if (closingRef.current && !after) return;
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        closingRef.current = false;
        onClose();
        after?.();
        return;
      }
      closingRef.current = true;
      setClosing(true);
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        closingRef.current = false;
        setClosing(false);
        onClose();
        after?.();
      }, 130);
    },
    [onClose]
  );

  useEffect(() => {
    if (!isOpen) return;
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    closingRef.current = false;
    setClosing(false);
    setTimeout(() => inputRef.current?.focus(), 20);
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        requestClose();
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown, true);
    return () => {
      window.removeEventListener('keydown', onGlobalKeyDown, true);
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [isOpen, requestClose]);

  // Skippable typewriter queue
  useEffect(() => {
    if (queue.length === 0) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setLines((prev) => [...prev, ...queue]);
      setQueue([]);
      return;
    }
    const timer = window.setTimeout(() => {
      setLines((prev) => [...prev, queue[0]]);
      setQueue((prev) => prev.slice(1));
    }, 18);
    return () => window.clearTimeout(timer);
  }, [queue]);

  useEffect(() => {
    if (isOpen && pendingCommand) {
      executeCommand(pendingCommand);
      onConsumePendingCommand?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, pendingCommand]);

  const flushQueue = useCallback(() => {
    if (queue.length > 0) {
      setLines((prev) => [...prev, ...queue]);
      setQueue([]);
    }
  }, [queue]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines, isOpen]);

  if (!isOpen && !closing) return null;

  const appendLines = (entries: Omit<TerminalLine, 'id'>[]) => {
    const stamped = entries.map((entry) => ({ ...entry, id: nextIdRef.current++ }));
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || stamped.length <= 1) {
      setLines((prev) => [...prev, ...stamped]);
    } else {
      // Show prompt immediately, stream response lines
      setLines((prev) => [...prev, stamped[0]]);
      setQueue((prev) => [...prev, ...stamped.slice(1)]);
    }
  };

  const executeCommand = (raw: string) => {
    flushQueue();
    const trimmed = raw.trim();
    if (!trimmed) return;

    setHistory((prev) => [trimmed, ...prev]);
    setHistoryIdx(-1);

    const [cmdRaw, ...args] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = args[0]?.toLowerCase();

    const promptPrefix = `sridhar@deck:${currentView}$ ${trimmed}`;

    if (cmd === 'clear') {
      setQueue([]);
      setLines([]);
      return;
    }

    if (cmd === 'exit' || cmd === 'quit') {
      requestClose();
      return;
    }

    const out: Omit<TerminalLine, 'id'>[] = [{ kind: 'cmd', text: promptPrefix }];

    if (cmd === 'help') {
      out.push(
        { kind: 'accent', text: 'AVAILABLE COMMANDS:' },
        { kind: 'out', text: '  whoami              Operator profile, education & NMIT clubs' },
        { kind: 'out', text: '  ls | tracks         List all 5 protocol tracks' },
        { kind: 'out', text: '  open <track|home>   Boot into kernel|cybersec|asura|fullstack|spatial|home' },
        { kind: 'out', text: '  projects [track]    List project units for a track (or current view)' },
        { kind: 'out', text: '  logs                Show verified milestones & mission logs' },
        { kind: 'out', text: '  contact             Show phone, email, GitHub & LinkedIn' },
        { kind: 'out', text: '  clear | exit        Clear output or close terminal' },
        { kind: 'accent', text: 'CARD CONTEXT MENU:' },
        { kind: 'out', text: '  Right-click or Shift+F10 on any deck/project card for stats & actions' }
      );
    } else if (cmd === 'whoami') {
      out.push(
        { kind: 'accent', text: `${PROFILE.name} (${PROFILE.handle})` },
        { kind: 'out', text: `${PROFILE.degree} — ${PROFILE.institution} (${PROFILE.expectedGraduation})` },
        { kind: 'accent', text: 'COMMUNITY & LEADERSHIP:' },
        ...AFFILIATIONS.map((a) => ({
          kind: 'out' as const,
          text: `  [${a.code}] ${a.role} — ${a.organization} (${a.period})`,
        }))
      );
    } else if (cmd === 'ls' || cmd === 'tracks') {
      out.push({ kind: 'accent', text: '05 REGISTERED PROTOCOL DECKS:' });
      TRACK_ORDER.forEach((t, idx) => {
        const meta = FLAVOR_META[t];
        out.push({
          kind: 'out',
          text: `  0${idx + 1}  ${t.padEnd(10, ' ')}  ${meta.code}`,
        });
      });
    } else if (cmd === 'open' || cmd === 'cd') {
      if (!arg || arg === 'home' || arg === 'gateway' || arg === '~' || arg === '/') {
        out.push({ kind: 'accent', text: 'Returning to Operator & 5-Card Deck (/)...' });
        appendLines(out);
        requestClose(() => onNavigate('gateway'));
        return;
      } else if (TRACK_ORDER.includes(arg as FlavorMode)) {
        const target = arg as FlavorMode;
        out.push({ kind: 'accent', text: `Booting ${FLAVOR_META[target].code}...` });
        appendLines(out);
        requestClose(() => onNavigate(target));
        return;
      } else {
        out.push({
          kind: 'err',
          text: `Unknown target "${arg}". Try: kernel, cybersec, asura, fullstack, spatial, home`,
        });
      }
    } else if (cmd === 'projects') {
      const targetTrack =
        arg && TRACK_ORDER.includes(arg as FlavorMode)
          ? (arg as FlavorMode)
          : currentView !== 'gateway'
          ? currentView
          : null;

      if (targetTrack) {
        out.push({ kind: 'accent', text: `${FLAVOR_META[targetTrack].code}:` });
        PROJECTS_BY_FLAVOR[targetTrack].forEach((p) => {
          out.push({
            kind: 'out',
            text: `  [${p.status}] ${p.unitCode} // ${p.title}`,
          });
        });
      } else {
        TRACK_ORDER.forEach((t) => {
          out.push({ kind: 'accent', text: `${t.toUpperCase()}:` });
          PROJECTS_BY_FLAVOR[t].forEach((p) => {
            out.push({ kind: 'out', text: `  ${p.unitCode} // ${p.title}` });
          });
        });
      }
    } else if (cmd === 'logs') {
      out.push({ kind: 'accent', text: 'VERIFIED MILESTONES & MISSION LOGS:' });
      MISSION_LOGS.forEach((l) => {
        out.push({ kind: 'out', text: `  [${l.badge}] ${l.title} (${l.context})` });
      });
    } else if (cmd === 'contact') {
      out.push({ kind: 'accent', text: 'DIRECT COMMS:' });
      if (PROFILE.showPhonePublicly) {
        out.push({ kind: 'out', text: `  Phone:    ${PROFILE.phone}` });
      }
      out.push(
        { kind: 'out', text: `  Email:    ${PROFILE.emailLabel}` },
        { kind: 'out', text: `  GitHub:   ${PROFILE.githubUrl}` },
        { kind: 'out', text: `  LinkedIn: ${PROFILE.linkedinUrl}` }
      );
    } else {
      out.push({
        kind: 'err',
        text: `Command not found: "${cmd}". Type "help" for available commands.`,
      });
    }

    appendLines(out);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      requestClose();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const nextIdx = Math.min(historyIdx + 1, history.length - 1);
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx > 0) {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      } else {
        setHistoryIdx(-1);
        setInput('');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const parts = input.split(/\s+/);
      if (parts.length === 1) {
        const match = COMMANDS.find((c) => c.startsWith(parts[0].toLowerCase()));
        if (match) setInput(`${match} `);
      } else if (
        parts.length === 2 &&
        (parts[0] === 'open' || parts[0] === 'cd' || parts[0] === 'projects')
      ) {
        const match = [...TRACK_ORDER, 'home'].find((t) => t.startsWith(parts[1].toLowerCase()));
        if (match) setInput(`${parts[0]} ${match}`);
      }
    } else if (queue.length > 0) {
      flushQueue();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tactical Portfolio CLI"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#02050B]/80 p-4 backdrop-blur-sm"
      onClick={() => requestClose()}
    >
      <div
        className={`hud-surface-chamfer flex h-[460px] w-full max-w-3xl flex-col overflow-hidden border border-white/[0.12] bg-[#050912]/95 shadow-[0_24px_70px_-15px_rgba(56,189,248,0.28)] ${
          closing ? 'cli-panel-close' : 'cli-panel-open'
        }`}
        onClick={(e) => {
          e.stopPropagation();
          flushQueue();
        }}
      >
        {/* Terminal Title Bar */}
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#0B1120] px-4 py-2.5">
          <div className="flex items-center gap-2.5 font-mono text-xs font-semibold tracking-wider text-[#F0F9FF]">
            <Terminal className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
            <span>BLUESILVEREMPEROR // TACTICAL CLI</span>
            <span className="hidden border border-[#10B981]/30 bg-[#10B981]/10 px-1.5 py-0.5 text-[10px] text-[#10B981] sm:inline">
              SHELL // READY
            </span>
          </div>
          <button
            type="button"
            onClick={() => requestClose()}
            aria-label="Close CLI"
            className="inline-flex h-8 w-8 items-center justify-center border border-[#1E3A5F] bg-[#050912] text-slate-300 transition-colors hover:border-[#F43F5E] hover:text-[#F43F5E] active:scale-[0.97]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Output Viewport */}
        <div
          ref={scrollRef}
          className="flex-1 space-y-1 overflow-y-auto p-4 font-mono text-xs leading-relaxed"
          onClick={() => inputRef.current?.focus()}
        >
          {lines.map((line) => (
            <div
              key={line.id}
              className={
                line.kind === 'cmd'
                  ? 'text-[#F0F9FF]'
                  : line.kind === 'accent'
                  ? 'text-[#38BDF8]'
                  : line.kind === 'err'
                  ? 'text-[#F43F5E]'
                  : 'text-slate-300'
              }
            >
              {line.text}
            </div>
          ))}
        </div>

        {/* Input Prompt with Blinking Caret */}
        <div className="flex items-center gap-2 border-t border-[#1E3A5F] bg-[#080E1C] px-4 py-3 font-mono text-xs">
          <span className="shrink-0 text-[#10B981]">sridhar@deck:{currentView}$</span>
          <span className="cli-caret h-3.5 w-1.5 shrink-0 bg-[#38BDF8]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a command (e.g. help, whoami, open cybersec)..."
            aria-label="CLI Command Input"
            data-cli-input
            className="w-full bg-transparent text-[#F0F9FF] placeholder-slate-500 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
};
