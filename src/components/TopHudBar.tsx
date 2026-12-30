import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Cpu, FileText, Flame, Globe, Orbit, Scan, Shield, Terminal } from 'lucide-react';
import { FLAVOR_META, FlavorMode, PROFILE, TRACK_ORDER } from '../data/portfolioData';
import { isPlaceholderHref } from '../utils/links';
import { preloadGatewayChunk, preloadTrackAssets } from '../utils/preloadTracks';

interface TopHudBarProps {
  mode: FlavorMode;
  onModeChange: (mode: FlavorMode) => void;
  onReturnGateway: () => void;
  onOpenCli: () => void;
  hudMode: boolean;
  onToggleHudMode: () => void;
  visible?: boolean;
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
  hudMode,
  onToggleHudMode,
  visible = true,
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
    <header
      style={{ viewTransitionName: 'top-hud-bar' }}
      className={`fixed inset-x-0 top-0 z-40 border-b border-white/[0.14] bg-[#050811]/45 shadow-[0_8px_32px_rgba(4,7,13,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 ${
        visible
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : hudMode
            ? '-translate-y-full opacity-0 pointer-events-none'
            : '-translate-y-full opacity-0 pointer-events-none focus-within:translate-y-0 focus-within:opacity-100 focus-within:pointer-events-auto'
      }`}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-gateway-back
            onMouseEnter={preloadGatewayChunk}
            onFocus={preloadGatewayChunk}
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

          <button
            type="button"
            data-hud-toggle
            aria-pressed={hudMode}
            onClick={onToggleHudMode}
            className={`hidden min-h-[44px] items-center gap-1.5 border px-3 py-1.5 font-mono text-xs font-semibold tracking-wider transition-colors active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] md:inline-flex ${
              hudMode
                ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-white'
                : 'border-[var(--border-hud)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[#38BDF8] hover:text-[var(--text-primary)]'
            }`}
            aria-label="Toggle 3D HUD Frame Mode"
          >
            <Scan className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            <span>{hudMode ? 'HUD: ON' : 'HUD'}</span>
          </button>

          {!isPlaceholderHref(PROFILE.resumeUrl) && (
            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/15 px-3 py-1.5 font-mono text-xs font-semibold tracking-wider text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/25 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
            >
              <FileText className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>RESUME</span>
            </a>
          )}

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
                  onMouseEnter={() => preloadTrackAssets(track)}
                  onFocus={() => preloadTrackAssets(track)}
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
