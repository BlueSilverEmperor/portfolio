import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Cpu, Flame, Globe, Orbit, Shield, Terminal } from 'lucide-react';
import { FLAVOR_META, FlavorMode, PROFILE, TRACK_ORDER } from '../data/portfolioData';

interface TopHudBarProps {
  mode: FlavorMode;
  onModeChange: (mode: FlavorMode) => void;
  onReturnGateway: () => void;
  onOpenCli: () => void;
}

const MODE_ICON: Record<FlavorMode, React.ReactNode> = {
  kernel: <Cpu className="h-3.5 w-3.5 text-[var(--accent-primary)]" />,
  cybersec: <Shield className="h-3.5 w-3.5 text-[var(--accent-primary)]" />,
  asura: <Flame className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />,
  fullstack: <Globe className="h-3.5 w-3.5 text-[var(--accent-primary)]" />,
  spatial: <Orbit className="h-3.5 w-3.5 text-[var(--accent-primary)]" />,
};

export const TopHudBar: React.FC<TopHudBarProps> = ({
  mode,
  onModeChange,
  onReturnGateway,
  onOpenCli,
}) => {
  const meta = FLAVOR_META[mode];
  const tabsRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState({ x: 0, w: 0, ready: false });

  useEffect(() => {
    const updateIndicator = () => {
      const container = tabsRef.current;
      if (!container) return;
      const activeBtn = container.querySelector<HTMLElement>(`[data-quick-toggle="${mode}"]`);
      if (!activeBtn) return;
      setIndicator({
        x: activeBtn.offsetLeft,
        w: activeBtn.offsetWidth,
        ready: true,
      });
    };
    updateIndicator();
    window.addEventListener('resize', updateIndicator, { passive: true });
    return () => window.removeEventListener('resize', updateIndicator);
  }, [mode]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[var(--bg-canvas)]/85 backdrop-blur-md transition-colors duration-[250ms]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-gateway-back
            onClick={onReturnGateway}
            className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--border-hud)] bg-[var(--bg-card)] px-3 py-1.5 font-mono text-xs font-semibold tracking-wider text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
            aria-label="Return to Operator Profile and Project Deck"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>[ ← OPERATOR &amp; DECK ]</span>
          </button>

          <button
            type="button"
            data-cli-trigger
            onClick={onOpenCli}
            className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--border-hud)] bg-[var(--bg-card)] px-3 py-1.5 font-mono text-xs font-semibold tracking-wider text-[#38BDF8] transition-colors duration-200 hover:border-[#38BDF8] active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            aria-label="Open Tactical CLI"
          >
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>CLI</span>
          </button>

          <div className="hidden min-h-[44px] items-center gap-2 pl-1 text-left xl:flex">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center border border-[var(--border-hud)] bg-[var(--bg-card)] transition-colors duration-[250ms]"
              aria-hidden="true"
            >
              {MODE_ICON[mode]}
            </span>
            <div className="min-w-0">
              <p className="truncate font-mono text-[11px] font-semibold tracking-wider text-[var(--text-primary)]">
                {PROFILE.handle.toUpperCase()}
              </p>
              <p className="truncate font-mono text-[10px] tracking-widest text-[var(--text-secondary)]">
                {meta.shortLabel}
              </p>
            </div>
          </div>
        </div>

        {/* Inline 5-Tab Quick-Switcher with Sliding Underline */}
        <div
          ref={tabsRef}
          role="group"
          aria-label="5-Track Quick Switcher"
          className="relative inline-flex max-w-full flex-wrap items-center border border-[var(--border-hud)] bg-[var(--bg-card)] p-0.5 font-mono text-[10px] transition-colors duration-[250ms] sm:text-[11px]"
        >
          {TRACK_ORDER.map((track, idx) => {
            const trackMeta = FLAVOR_META[track];
            const active = mode === track;
            return (
              <React.Fragment key={track}>
                {idx > 0 && (
                  <span className="hidden text-[var(--border-hud)] sm:inline" aria-hidden="true">
                    |
                  </span>
                )}
                <button
                  type="button"
                  data-quick-toggle={track}
                  aria-pressed={active}
                  onClick={() => onModeChange(track)}
                  className={`relative z-10 min-h-[40px] px-2 py-1 font-semibold tracking-wider transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] sm:px-2.5 ${
                    active
                      ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {trackMeta.tabLabel}
                </button>
              </React.Fragment>
            );
          })}
          {indicator.ready && (
            <span
              aria-hidden="true"
              className="tab-underline pointer-events-none absolute bottom-0 left-0 h-[2px] w-[1px] origin-left bg-[var(--accent-primary)]"
              style={{
                transform: `translateX(${indicator.x}px) scaleX(${indicator.w})`,
              }}
            />
          )}
        </div>
      </div>
    </header>
  );
};
