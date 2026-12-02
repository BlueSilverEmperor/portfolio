import { useCallback, useEffect, useRef, useState } from 'react';
import { Terminal } from 'lucide-react';
import { AffiliationsAndLogs } from './components/AffiliationsAndLogs';
import { CardContextMenu, CardContextMenuState } from './components/CardContextMenu';
import { FooterComms } from './components/FooterComms';
import { HeroBento } from './components/HeroBento';
import { MissionControlOverlay } from './components/MissionControlOverlay';
import { PortalGateway } from './components/PortalGateway';
import { ProjectCard } from './components/ProjectCard';
import { SplashCover } from './components/SplashCover';
import { TerminalCli } from './components/TerminalCli';
import { TopHudBar } from './components/TopHudBar';
import { FLAVOR_META, FlavorMode, PROFILE, PROJECTS_BY_FLAVOR } from './data/portfolioData';

export type PortalView = 'gateway' | FlavorMode;
export type LandingSection = 'splash' | 'operator' | 'project-deck' | 'mission-logs';

const KNOWN_STAGE1_ANCHORS = new Set(['splash', 'operator', 'project-deck', 'mission-logs', 'comms']);

function isUnknownHash(rawHash: string): string | null {
  const cleaned = rawHash.replace('#', '').toLowerCase();
  if (!cleaned) return null;
  if (
    cleaned === 'kernel' ||
    cleaned === 'cybersec' ||
    cleaned === 'asura' ||
    cleaned === 'fullstack' ||
    cleaned === 'spatial' ||
    KNOWN_STAGE1_ANCHORS.has(cleaned)
  ) {
    return null;
  }
  return cleaned;
}

function getInitialView(): PortalView {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const queryMode = params.get('mode')?.toLowerCase();
  const target = hash || queryMode;
  if (
    target === 'kernel' ||
    target === 'cybersec' ||
    target === 'asura' ||
    target === 'fullstack' ||
    target === 'spatial'
  ) {
    return target;
  }
  return 'gateway';
}

export function App() {
  const [view, setView] = useState<PortalView>(getInitialView);
  const [cliOpen, setCliOpen] = useState(false);
  const [cliPendingCmd, setCliPendingCmd] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<CardContextMenuState | null>(null);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [bgPressPos, setBgPressPos] = useState<{ x: number; y: number } | null>(null);
  const bgPressTimerRef = useRef<number | null>(null);
  const bgPressStartRef = useRef<{ x: number; y: number } | null>(null);
  const [lockingMode, setLockingMode] = useState<FlavorMode | null>(null);
  const [activeSection, setActiveSection] = useState<LandingSection>('splash');
  const [isScrolled, setIsScrolled] = useState(false);
  const [unknownRouteNotice, setUnknownRouteNotice] = useState<string | null>(() =>
    isUnknownHash(window.location.hash)
  );

  const navigateView = useCallback((nextView: PortalView) => {
    setLockingMode(null);
    setView(nextView);
    const nextHash = nextView === 'gateway' ? '' : `#${nextView}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(
        null,
        '',
        nextHash || window.location.pathname + window.location.search
      );
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSelectWithLockOn = useCallback(
    (mode: FlavorMode) => {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reduced || lockingMode) {
        navigateView(mode);
        return;
      }
      setLockingMode(mode);
      window.setTimeout(() => {
        navigateView(mode);
      }, 200);
    },
    [lockingMode, navigateView]
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-flavor', view);
  }, [view]);

  useEffect(() => {
    const onVisibility = () => {
      document.documentElement.setAttribute(
        'data-tab-hidden',
        document.visibilityState === 'hidden' ? 'true' : 'false'
      );
    };
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (view !== 'gateway') return;

    const onScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const sectionIds: LandingSection[] = ['splash', 'operator', 'project-deck', 'mission-logs'];
    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting) {
                  const id = entry.target.id as LandingSection;
                  if (sectionIds.includes(id)) {
                    setActiveSection(id);
                  }
                }
              }
            },
            { rootMargin: '-35% 0px -50% 0px', threshold: 0 }
          )
        : null;

    if (observer) {
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      }
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer?.disconnect();
    };
  }, [view]);

  useEffect(() => {
    if (!unknownRouteNotice) return;
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    const timer = window.setTimeout(() => setUnknownRouteNotice(null), 4500);
    return () => window.clearTimeout(timer);
  }, [unknownRouteNotice]);

  useEffect(() => {
    const onHashChange = () => {
      const unknown = isUnknownHash(window.location.hash);
      if (unknown) {
        setUnknownRouteNotice(unknown);
        setView('gateway');
        return;
      }
      setView(getInitialView());
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';

      if ((e.key === '`' || (e.ctrlKey && e.key.toLowerCase() === 'k')) && !isTyping) {
        e.preventDefault();
        setCliOpen((prev) => !prev);
        return;
      }

      if (e.key === 'Escape') {
        if (cliOpen) {
          setCliOpen(false);
        } else if (view !== 'gateway') {
          navigateView('gateway');
        }
        return;
      }

      if (
        e.key === 'Enter' &&
        view === 'gateway' &&
        !cliOpen &&
        !overviewOpen &&
        !contextMenu &&
        !isTyping &&
        !target?.closest('a, button, [role="button"], [role="menuitem"], [data-gateway-card]')
      ) {
        e.preventDefault();
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        document.getElementById('operator')?.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
        });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [view, cliOpen, overviewOpen, contextMenu, navigateView]);

  /* STAGE 01: LANDING PAGE — SPLASH COVER + OPERATOR DOSSIER + 5-CARD DECK + MISSION LOGS */
  if (view === 'gateway') {
    const clearBgPress = () => {
      if (bgPressTimerRef.current) {
        window.clearTimeout(bgPressTimerRef.current);
        bgPressTimerRef.current = null;
      }
      bgPressStartRef.current = null;
      setBgPressPos(null);
    };

    return (
      <div
        className="hud-backdrop relative min-h-screen bg-[#04070D] text-[#F0F9FF]"
        onPointerDown={(e) => {
          if (overviewOpen || cliOpen || contextMenu) return;
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          if (
            (e.target as HTMLElement | null)?.closest(
              'a, button, input, textarea, [role="button"], [role="menu"], article, [data-gateway-card]'
            )
          ) {
            return;
          }
          bgPressStartRef.current = { x: e.clientX, y: e.clientY };
          setBgPressPos({ x: e.clientX, y: e.clientY });
          bgPressTimerRef.current = window.setTimeout(() => {
            clearBgPress();
            setOverviewOpen(true);
          }, 450);
        }}
        onPointerMove={(e) => {
          const start = bgPressStartRef.current;
          if (!start) return;
          if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) {
            clearBgPress();
          }
        }}
        onPointerUp={clearBgPress}
        onPointerCancel={clearBgPress}
      >
        {bgPressPos && (
          <span
            aria-hidden="true"
            style={{ left: `${bgPressPos.x}px`, top: `${bgPressPos.y}px` }}
            className="pointer-events-none fixed z-50 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#38BDF8]/80 bg-[#38BDF8]/10 shadow-[0_0_18px_rgba(56,189,248,0.45)]"
          />
        )}
        <div className={`stage-shell ${overviewOpen ? 'stage-minimised' : ''}`}>
        <header
          className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
            isScrolled
              ? 'border-[#1E3A5F]/90 bg-[#04070D]/90 shadow-[0_8px_24px_rgba(4,7,13,0.45)] backdrop-blur-md'
              : 'border-[#1E3A5F]/50 bg-[#04070D]/60 backdrop-blur-sm'
          }`}
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6">
            <a
              href="#splash"
              className="font-mono text-xs font-semibold tracking-widest text-[#F0F9FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              SRIDHAR SAHU <span className="text-slate-500">//</span>{' '}
              <span className="text-[#38BDF8]">{PROFILE.handle.toUpperCase()}</span>
            </a>
            <nav
              aria-label="Landing Navigation"
              className="flex items-center gap-3 font-mono text-[11px] tracking-wider text-slate-400 sm:gap-4"
            >
              {[
                { id: 'operator', label: 'OPERATOR' },
                { id: 'project-deck', label: 'PROJECT DECK' },
                { id: 'mission-logs', label: 'MISSION LOGS' },
              ].map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    className={`hidden border-b py-1 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] sm:inline ${
                      isActive
                        ? 'border-[#38BDF8] font-semibold text-[#38BDF8]'
                        : 'border-transparent hover:text-[#38BDF8]'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <button
                type="button"
                data-cli-trigger
                onClick={() => setCliOpen(true)}
                onMouseMove={(e) => {
                  if (
                    window.matchMedia('(pointer: coarse)').matches ||
                    window.matchMedia('(prefers-reduced-motion: reduce)').matches
                  )
                    return;
                  const r = e.currentTarget.getBoundingClientRect();
                  const dx = ((e.clientX - r.left) / r.width - 0.5) * 6;
                  const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
                  e.currentTarget.style.setProperty('--mag-x', `${dx.toFixed(1)}px`);
                  e.currentTarget.style.setProperty('--mag-y', `${dy.toFixed(1)}px`);
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.removeProperty('--mag-x');
                  e.currentTarget.style.removeProperty('--mag-y');
                }}
                className="magnetic-btn inline-flex min-h-[36px] items-center gap-1.5 border border-[#1E3A5F] bg-[#0B1120] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#38BDF8] hover:border-[#38BDF8] hover:text-white"
              >
                <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>[ &gt;_ CLI ]</span>
              </button>
              <span className="hidden items-center gap-2 md:flex">
                <span className="h-2 w-2 rounded-full bg-[#10B981]" aria-hidden="true" />
                <span>NMIT BENGALURU</span>
              </span>
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
          {/* Section Progress Rail (Desktop >= 1024px) */}
          <nav
            aria-label="Section Progress"
            className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 lg:flex"
          >
            {(
              [
                { id: 'splash', label: 'SPLASH' },
                { id: 'operator', label: 'OPERATOR' },
                { id: 'project-deck', label: 'DECK' },
                { id: 'mission-logs', label: 'LOGS' },
              ] as const
            ).map((sec) => {
              const active = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  aria-label={`Jump to ${sec.label}`}
                  aria-current={active ? 'location' : undefined}
                  onClick={() => {
                    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
                    document.getElementById(sec.id)?.scrollIntoView({
                      behavior: reduced ? 'auto' : 'smooth',
                    });
                  }}
                  className="group flex min-h-[28px] items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                >
                  <span
                    className={`font-mono text-[10px] tracking-widest transition-opacity duration-200 ${
                      active
                        ? 'text-[#38BDF8] opacity-100'
                        : 'text-[var(--text-muted)] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                    }`}
                  >
                    {sec.label}
                  </span>
                  <span
                    className={`block h-2.5 w-2.5 border transition-transform duration-200 ${
                      active
                        ? 'scale-125 border-[#38BDF8] bg-[#38BDF8] shadow-[0_0_10px_rgba(56,189,248,0.6)]'
                        : 'border-[#1E3A5F] bg-[#0B1120] group-hover:border-[#38BDF8]'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {unknownRouteNotice && (
            <div
              role="status"
              className="mt-4 flex items-center justify-between gap-3 border border-[#F43F5E]/60 bg-[#0B1120] px-4 py-2.5 font-mono text-xs text-[#F0F9FF]"
            >
              <span>
                ROUTE <strong className="text-[#F43F5E]">#{unknownRouteNotice}</strong> NOT FOUND —
                RETURNED TO COMMAND DECK
              </span>
              <button
                type="button"
                onClick={() => setUnknownRouteNotice(null)}
                className="min-h-[32px] border border-[#1E3A5F] px-2 py-0.5 text-[11px] text-[#38BDF8] hover:border-[#38BDF8]"
              >
                DISMISS
              </button>
            </div>
          )}
          <SplashCover />
          <HeroBento />
          <PortalGateway
            onSelectProtocol={handleSelectWithLockOn}
            lockingMode={lockingMode}
            onOpenContextMenu={(target, x, y, opener) =>
              setContextMenu({ target, x, y, opener })
            }
          />
          <AffiliationsAndLogs />
        </main>

        {lockingMode && (
          <div
            className="lock-scanline-wipe pointer-events-none fixed inset-x-0 top-0 z-50 h-24 bg-gradient-to-b from-transparent via-[#38BDF8]/40 to-transparent"
            aria-hidden="true"
          />
        )}

        <FooterComms mode="cybersec" />
        </div>

        <MissionControlOverlay
          isOpen={overviewOpen}
          onClose={() => setOverviewOpen(false)}
          onJumpSection={(sectionId) => {
            const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
            window.setTimeout(() => {
              document.getElementById(sectionId)?.scrollIntoView({
                behavior: reduced ? 'auto' : 'smooth',
              });
            }, 60);
          }}
          onSelectTrack={handleSelectWithLockOn}
          onOpenCli={() => setCliOpen(true)}
        />

        <CardContextMenu
          menu={contextMenu}
          onClose={() => setContextMenu(null)}
          onOpenTrack={handleSelectWithLockOn}
          onViewInCli={(track) => {
            setCliPendingCmd(`projects ${track}`);
            setCliOpen(true);
          }}
        />

        <TerminalCli
          isOpen={cliOpen}
          onClose={() => setCliOpen(false)}
          currentView={view}
          onNavigate={navigateView}
          pendingCommand={cliPendingCmd}
          onConsumePendingCommand={() => setCliPendingCmd(null)}
        />
      </div>
    );
  }

  /* STAGE 02: PROJECT-ONLY TRACK WORKSPACE */
  const mode: FlavorMode = view;
  const meta = FLAVOR_META[mode];
  const projects = PROJECTS_BY_FLAVOR[mode];

  return (
    <div key={mode} className="hud-backdrop animate-portal-boot min-h-screen text-[var(--text-primary)]">
      <TopHudBar
        mode={mode}
        onModeChange={(nextMode) => navigateView(nextMode)}
        onReturnGateway={() => navigateView('gateway')}
        onOpenCli={() => setCliOpen(true)}
      />

      <main className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pt-10">
        {/* Compact Track Header */}
        <section
          aria-labelledby="units-heading"
          className="hud-card hud-reticle hud-surface-chamfer animate-hud-enter mb-6 p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold tracking-widest text-[var(--accent-primary)]">
              {meta.code}
            </span>
            <span className="border border-[var(--accent-secondary)]/40 bg-[var(--accent-secondary-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums tracking-wider text-[var(--accent-secondary)]">
              {meta.unitBadgeLabel}
            </span>
          </div>
          <h1
            id="units-heading"
            className="hud-type-h1 mt-2 font-display font-bold text-[var(--text-primary)]"
          >
            {meta.sectionTitle}
          </h1>
          <p className="hud-type-body mt-1.5 max-w-[65ch] text-[var(--text-secondary)]">
            {meta.tagline}
          </p>
        </section>

        {/* Pure 2x2 Project Grid */}
        <section aria-label="Track Project Units">
          <div className="animate-mode-switch grid grid-cols-1 gap-4 md:grid-cols-2">
            {projects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                mode={mode}
                index={index}
                onOpenContextMenu={(target, x, y, opener) =>
                  setContextMenu({ target, x, y, opener })
                }
              />
            ))}
          </div>
        </section>
      </main>

      <FooterComms mode={mode} />

      <CardContextMenu
        menu={contextMenu}
        onClose={() => setContextMenu(null)}
        onOpenTrack={handleSelectWithLockOn}
        onViewInCli={(track) => {
          setCliPendingCmd(`projects ${track}`);
          setCliOpen(true);
        }}
      />

      <TerminalCli
        isOpen={cliOpen}
        onClose={() => setCliOpen(false)}
        currentView={view}
        onNavigate={navigateView}
        pendingCommand={cliPendingCmd}
        onConsumePendingCommand={() => setCliPendingCmd(null)}
      />
    </div>
  );
}

export default App;
