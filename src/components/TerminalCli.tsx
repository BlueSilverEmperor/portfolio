import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Terminal, X } from 'lucide-react';
import { FlavorMode } from '../data/portfolioData';
import { completePath, formatPromptPath, HOME_DIR } from '../utils/cliFs';
import { ALL_CLI_COMMANDS, executeCommandLine } from '../utils/cliParser';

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
  id: string;
  kind: 'cmd' | 'out' | 'accent' | 'err';
  text: string;
}

let nextLineSeq = 1;
function makeLineId(): string {
  return `cli-${Date.now()}-${nextLineSeq++}`;
}

// Persist terminal session (cwd, history, scrollback) in memory until page reload
let persistedCwd = HOME_DIR;
let persistedHistory: string[] = [];
let persistedLines: TerminalLine[] = [
  {
    id: 'cli-boot-1',
    kind: 'accent',
    text: 'BLUESILVEREMPEROR // LINUX SHELL — Type "help" or "ls" to explore.',
  },
];

function longestCommonPrefix(items: string[]): string {
  if (items.length === 0) return '';
  let prefix = items[0];
  for (let i = 1; i < items.length; i++) {
    while (!items[i].startsWith(prefix) && prefix.length > 0) {
      prefix = prefix.slice(0, -1);
    }
  }
  return prefix;
}

export const TerminalCli: React.FC<TerminalCliProps> = ({
  isOpen,
  onClose,
  onNavigate,
  pendingCommand = null,
  onConsumePendingCommand,
}) => {
  const [input, setInput] = useState('');
  const [cwd, setCwd] = useState<string>(persistedCwd);
  const [history, setHistory] = useState<string[]>(persistedHistory);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [closing, setClosing] = useState(false);
  const [lines, setLines] = useState<TerminalLine[]>(persistedLines);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const closingRef = useRef(false);
  const draftInputRef = useRef('');
  const lastTabStateRef = useRef<string | null>(null);

  const promptStr = `visitor@sridhar:${formatPromptPath(cwd)}$`;

  const syncLines = useCallback((updater: (prev: TerminalLine[]) => TerminalLine[]) => {
    setLines((prev) => {
      const next = updater(prev);
      persistedLines = next;
      return next;
    });
  }, []);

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

  const executeCommand = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      const promptLine: TerminalLine = {
        id: makeLineId(),
        kind: 'cmd',
        text: `${promptStr} ${raw}`,
      };

      if (!trimmed) {
        syncLines((prev) => [...prev, promptLine]);
        return;
      }

      const nextHistory = [...persistedHistory, trimmed];
      persistedHistory = nextHistory;
      setHistory(nextHistory);
      setHistoryIdx(-1);
      draftInputRef.current = '';

      const result = executeCommandLine(trimmed, {
        cwd: persistedCwd,
        history: nextHistory,
      });

      const stamped = result.lines.map((entry) => ({
        ...entry,
        id: makeLineId(),
      }));

      let shouldClear = false;
      let shouldExit = false;
      let navView: CliTargetView | null = null;

      for (const eff of result.effects) {
        if (eff.type === 'clear') {
          shouldClear = true;
        } else if (eff.type === 'exit') {
          shouldExit = true;
        } else if (eff.type === 'cd') {
          persistedCwd = eff.nextCwd;
          setCwd(eff.nextCwd);
        } else if (eff.type === 'navigate') {
          navView = eff.view;
        } else if (eff.type === 'external') {
          window.open(eff.href, '_blank', 'noopener,noreferrer');
        }
      }

      if (shouldClear) {
        persistedLines = [];
        setLines([]);
      } else {
        syncLines((prev) => [...prev, promptLine, ...stamped]);
      }

      if (navView !== null) {
        const targetView = navView;
        requestClose(() => onNavigate(targetView));
      } else if (shouldExit) {
        requestClose();
      }
    },
    [onNavigate, promptStr, requestClose, syncLines]
  );

  useEffect(() => {
    if (isOpen && pendingCommand) {
      executeCommand(pendingCommand);
      onConsumePendingCommand?.();
    }
  }, [isOpen, pendingCommand, executeCommand, onConsumePendingCommand]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines, isOpen, input]);

  if (!isOpen && !closing) return null;

  const handleTabComplete = () => {
    const val = input;
    const caret = inputRef.current?.selectionStart ?? val.length;
    const beforeCaret = val.slice(0, caret);
    const afterCaret = val.slice(caret);

    // Find start of current word (respecting spaces outside quotes simply)
    const lastSpace = beforeCaret.lastIndexOf(' ');
    const isFirstWord = lastSpace === -1;
    const token = isFirstWord ? beforeCaret : beforeCaret.slice(lastSpace + 1);
    const head = isFirstWord ? '' : beforeCaret.slice(0, lastSpace + 1);

    let candidates: string[] = [];
    let replacePrefix = head;

    if (isFirstWord) {
      candidates = ALL_CLI_COMMANDS.filter((c) => c.startsWith(token.toLowerCase()));
    } else {
      const { basePrefix, matches } = completePath(cwd, token);
      replacePrefix = head + basePrefix;
      candidates = matches.map((m) => (m.isDir ? `${m.label}/` : m.label));
    }

    if (candidates.length === 0) {
      lastTabStateRef.current = null;
      return;
    }

    if (candidates.length === 1) {
      lastTabStateRef.current = null;
      const suffix = candidates[0].endsWith('/') ? '' : ' ';
      const nextVal = `${replacePrefix}${candidates[0]}${suffix}${afterCaret}`;
      setInput(nextVal);
      return;
    }

    const lcp = longestCommonPrefix(candidates);
    const currentPartial = isFirstWord ? token : token.slice(token.lastIndexOf('/') + 1);
    if (lcp.length > currentPartial.length) {
      lastTabStateRef.current = null;
      setInput(`${replacePrefix}${lcp}${afterCaret}`);
      return;
    }

    // Second Tab lists all matches
    if (lastTabStateRef.current === val) {
      lastTabStateRef.current = null;
      syncLines((prev) => [
        ...prev,
        { id: makeLineId(), kind: 'cmd', text: `${promptStr} ${val}` },
        { id: makeLineId(), kind: 'accent', text: candidates.join('  ') },
      ]);
    } else {
      lastTabStateRef.current = val;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      requestClose();
      return;
    }

    // Prevent page shortcuts (/, `, digits, arrows, Enter) while typing in CLI
    e.stopPropagation();

    if (e.ctrlKey && !e.metaKey && !e.altKey) {
      const k = e.key.toLowerCase();
      if (k === 'c') {
        const selected = window.getSelection()?.toString() ?? '';
        if (selected.length > 0) {
          return; // Never override Ctrl+C when text is selected
        }
        e.preventDefault();
        lastTabStateRef.current = null;
        syncLines((prev) => [
          ...prev,
          { id: makeLineId(), kind: 'cmd', text: `${promptStr} ${input}^C` },
        ]);
        setInput('');
        setHistoryIdx(-1);
        return;
      }
      if (k === 'l') {
        e.preventDefault();
        persistedLines = [];
        setLines([]);
        return;
      }
      if (k === 'u') {
        e.preventDefault();
        const pos = inputRef.current?.selectionStart ?? input.length;
        setInput((prev) => prev.slice(pos));
        window.requestAnimationFrame(() => {
          inputRef.current?.setSelectionRange(0, 0);
        });
        return;
      }
    }

    if (e.key !== 'Tab') {
      lastTabStateRef.current = null;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const cmd = input;
      setInput('');
      executeCommand(cmd);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      if (historyIdx === -1) {
        draftInputRef.current = input;
        const nextIdx = history.length - 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      } else if (historyIdx > 0) {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx === -1) return;
      if (historyIdx < history.length - 1) {
        const nextIdx = historyIdx + 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      } else {
        setHistoryIdx(-1);
        setInput(draftInputRef.current);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      handleTabComplete();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tactical Portfolio CLI"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#02050B]/80 p-2 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={() => requestClose()}
    >
      <div
        className={`hud-surface-chamfer flex h-[min(480px,78dvh)] max-h-[85dvh] w-full max-w-3xl flex-col overflow-hidden border border-white/[0.12] bg-[#050912]/95 shadow-[0_24px_70px_-15px_rgba(56,189,248,0.28)] ${
          closing ? 'cli-panel-close' : 'cli-panel-open'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Terminal Title Bar */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#0B1120] px-4 py-2.5">
          <div className="flex items-center gap-2.5 font-mono text-xs font-semibold tracking-wider text-[#F0F9FF]">
            <Terminal className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
            <span>BLUESILVEREMPEROR // TACTICAL CLI</span>
            <span className="hidden border border-[#10B981]/30 bg-[#10B981]/10 px-1.5 py-0.5 text-[10px] text-[#10B981] sm:inline">
              BASH // READY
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

        {/* Single Scrolling Terminal Session (Output + Last-Line Prompt) */}
        <div
          ref={scrollRef}
          className="flex-1 cursor-text overflow-y-auto p-3 font-mono text-xs leading-relaxed sm:p-4"
          onClick={() => {
            const sel = window.getSelection()?.toString() ?? '';
            if (!sel) inputRef.current?.focus();
          }}
        >
          <div className="space-y-1">
            {lines.map((line) => (
              <div
                key={line.id}
                className={
                  line.kind === 'cmd'
                    ? 'whitespace-pre-wrap break-words text-[#F0F9FF]'
                    : line.kind === 'accent'
                    ? 'whitespace-pre-wrap break-words text-[#38BDF8]'
                    : line.kind === 'err'
                    ? 'whitespace-pre-wrap break-words text-[#F43F5E]'
                    : 'whitespace-pre-wrap break-words text-slate-300'
                }
              >
                {line.text}
              </div>
            ))}
          </div>

          {/* Active Prompt on Last Line */}
          <div className="mt-1 flex items-center gap-2">
            <span className="shrink-0 text-[#10B981]">{promptStr}</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="send"
              aria-label="CLI Command Input"
              data-cli-input
              className="min-w-0 flex-1 bg-transparent text-[16px] text-[#F0F9FF] placeholder-slate-500 focus:outline-none sm:text-xs"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
