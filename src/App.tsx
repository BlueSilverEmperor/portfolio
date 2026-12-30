import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { FileText, Scan, Terminal } from 'lucide-react';
import { AffiliationsAndLogs } from './components/AffiliationsAndLogs';
import { AegisHexShieldRipple } from './components/AegisHexShieldRipple';
import { AsuraSystemView } from './components/AsuraSystemView';
import { CardContextMenu, CardContextMenuState } from './components/CardContextMenu';
import { FeaturedWork } from './components/FeaturedWork';
import { FooterComms } from './components/FooterComms';
import { HeroBento } from './components/HeroBento';
import { LongPressRing } from './components/LongPressRing';
import { MissionControlOverlay } from './components/MissionControlOverlay';
import { ProjectCard } from './components/ProjectCard';
import { SplashCover } from './components/SplashCover';
import { TerminalCli } from './components/TerminalCli';
import { TopHudBar } from './components/TopHudBar';
import { TrackSplashHero } from './components/TrackSplashHero';
import { FLAVOR_META, FlavorMode, PROFILE, PROJECTS_BY_FLAVOR, TRACK_ORDER } from './data/portfolioData';
import { isPlaceholderHref } from './utils/links';
import { preloadGatewayChunk } from './utils/preloadTracks';
import {
  prefersReducedMotion,
  runViewTransition,
  supportsViewTransitions,
  ViewTransitionOptions,
} from './utils/viewTransition';

const LogoWatermark3D = lazy(() => import('./components/LogoWatermark3D'));
const PortalGateway = lazy(() => import('./components/PortalGateway'));
const HudViewportFrame = lazy(() => import('./components/HudViewportFrame'));

const TRACK_ACCENTS: Record<FlavorMode, string> = {
  kernel: '#818CF8',
  cybersec: '#10B981',
  asura: '#F43F5E',
  fullstack: '#06B6D4',
  spatial: '#2DD4BF',
};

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
  const [cliHintDismissed, setCliHintDismissed] = useState(false);
  const [cliPendingCmd, setCliPendingCmd] = useState<string | null>(null);
  const [showSupportingUnits, setShowSupportingUnits] = useState(false);
  const [hudMode, setHudMode] = useState(false);
  const [topBarHover, setTopBarHover] = useState(false);
  const topBarTimerRef = useRef<number | null>(null);
  const [loadDeck, setLoadDeck] = useState(false);

  useEffect(() => {
    if (hudMode) {
      if (topBarTimerRef.current) {
        window.clearTimeout(topBarTimerRef.current);
        topBarTimerRef.current = null;
      }
      setTopBarHover(false);
      return;
    }

    const checkPointerY = (clientY: number) => {
      if (clientY <= 64) {
        if (!topBarTimerRef.current) {
          topBarTimerRef.current = window.setTimeout(() => {
            topBarTimerRef.current = null;
            setTopBarHover(true);
          }, 15);
        }
      } else if (clientY > 92) {
        if (topBarTimerRef.current) {
          window.clearTimeout(topBarTimerRef.current);
          topBarTimerRef.current = null;
        }
        setTopBarHover(false);
      }
    };

    const onPointerMove = (e: PointerEvent) => checkPointerY(e.clientY);
    const onMouseMove = (e: MouseEvent) => checkPointerY(e.clientY);

    const onDocLeave = (e: MouseEvent) => {
      if (e.clientY <= 64) return;
      if (topBarTimerRef.current) {
        window.clearTimeout(topBarTimerRef.current);
        topBarTimerRef.current = null;
      }
      setTopBarHover(false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onDocLeave);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onDocLeave);
      if (topBarTimerRef.current) {
        window.clearTimeout(topBarTimerRef.current);
        topBarTimerRef.current = null;
      }
    };
  }, [hudMode]);
  const deckSentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setShowSupportingUnits(false);
    setTopBarHover(false);
    if (view !== 'gateway') {
      preloadGatewayChunk();
    }
  }, [view]);

  useEffect(() => {
    if (view !== 'gateway' || loadDeck) return;
    if (window.location.hash === '#project-deck') {
      setLoadDeck(true);
      return;
    }
    const el = deckSentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setLoadDeck(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoadDeck(true);
          io.disconnect();
        }
      },
      { rootMargin: '900px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [view, loadDeck]);
  const [contextMenu, setContextMenu] = useState<CardContextMenuState | null>(null);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [bgPressPos, setBgPressPos] = useState<{ x: number; y: number } | null>(null);
  const bgPressTimerRef = useRef<number | null>(null);
  const bgPressStartRef = useRef<{ x: number; y: number } | null>(null);
  const [lockingMode, setLockingMode] = useState<FlavorMode | null>(null);
  const [activeEmblemMode, setActiveEmblemMode] = useState<FlavorMode | null>(null);
  const savedScrollYRef = useRef<number | null>(null);
  const lastTrackModeRef = useRef<FlavorMode | null>(null);
  const viewRef = useRef<PortalView>(view);
  viewRef.current = view;
  const [exitingStage2, setExitingStage2] = useState(false);
  const [activeSection, setActiveSection] = useState<LandingSection>('splash');
  const [isScrolled, setIsScrolled] = useState(false);
  const [unknownRouteNotice, setUnknownRouteNotice] = useState<string | null>(() =>
    isUnknownHash(window.location.hash)
  );

  useEffect(() => {
    if (cliOpen) setCliHintDismissed(true);
  }, [cliOpen]);

  const navigateView = useCallback(
    (
      nextView: PortalView,
      opts?: { updateHistory?: boolean; transition?: ViewTransitionOptions }
    ) => {
      const updateHistory = opts?.updateHistory !== false;
      const prevView = viewRef.current;
      if (prevView === 'gateway' && nextView !== 'gateway') {
        savedScrollYRef.current = window.scrollY;
        lastTrackModeRef.current = nextView;
      } else if (nextView !== 'gateway') {
        lastTrackModeRef.current = nextView;
      }

      let autoClasses = opts?.transition?.classNames ?? [];
      let autoAfterUpdate = opts?.transition?.afterUpdate;
      if (
        prevView !== 'gateway' &&
        nextView !== 'gateway' &&
        prevView !== nextView &&
        autoClasses.length === 0
      ) {
        const dirClass =
          TRACK_ORDER.indexOf(nextView) > TRACK_ORDER.indexOf(prevView)
            ? 'vt-track-next'
            : 'vt-track-prev';
        autoClasses = [dirClass];
        autoAfterUpdate = () => {
          document.getElementById('units-heading')?.focus({ preventScroll: true });
          opts?.transition?.afterUpdate?.();
        };
      }

      runViewTransition(
        () => {
          setLockingMode(null);
          if (nextView !== 'gateway') {
            setActiveEmblemMode(nextView);
          } else {
            setLoadDeck(true);
          }
          setView(nextView);
          document.documentElement.setAttribute('data-flavor', nextView);
          const nextHash = nextView === 'gateway' ? '' : `#${nextView}`;
          if (updateHistory && window.location.hash !== nextHash) {
            window.history.pushState(
              null,
              '',
              nextHash || window.location.pathname + window.location.search
            );
          }
        },
        {
          ...opts?.transition,
          classNames: autoClasses,
          afterUpdate: () => {
            if (nextView !== 'gateway') {
              window.scrollTo({ top: 0, behavior: 'auto' });
            }
            autoAfterUpdate?.();
          },
        }
      );
    },
    []
  );

  const handleSelectWithLockOn = useCallback(
    (mode: FlavorMode) => {
      if (prefersReducedMotion()) {
        setActiveEmblemMode(mode);
        navigateView(mode, {
          transition: {
            afterUpdate: () =>
              document.getElementById('units-heading')?.focus({ preventScroll: true }),
          },
        });
        return;
      }

      if (supportsViewTransitions()) {
        const deckEl = document.querySelector<HTMLElement>(`[data-deck-emblem="${mode}"]`);
        if (deckEl) {
          deckEl.style.viewTransitionName = 'active-track-emblem';
        }
        setActiveEmblemMode(mode);
        navigateView(mode, {
          transition: {
            classNames: ['vt-deck-to-track'],
            afterUpdate: () => {
              document.getElementById('units-heading')?.focus({ preventScroll: true });
            },
          },
        });
        return;
      }

      if (lockingMode) {
        navigateView(mode);
        return;
      }
      document.documentElement.setAttribute('data-flavor', mode);
      setLockingMode(mode);
      window.setTimeout(() => {
        navigateView(mode);
      }, 220);
    },
    [lockingMode, navigateView]
  );

  const handleReturnToDeck = useCallback(
    (opts?: { updateHistory?: boolean }) => {
      const returningFrom =
        viewRef.current !== 'gateway' ? viewRef.current : lastTrackModeRef.current;

      const restoreScrollAndFocus = () => {
        if (savedScrollYRef.current !== null) {
          window.scrollTo({ top: savedScrollYRef.current, behavior: 'instant' });
        } else {
          document
            .getElementById('project-deck')
            ?.scrollIntoView({ behavior: 'instant', block: 'center' });
        }
        if (returningFrom) {
          document
            .querySelector<HTMLElement>(`[data-gateway-card="${returningFrom}"]`)
            ?.focus({ preventScroll: true });
        } else {
          document.getElementById('deck-heading')?.focus({ preventScroll: true });
        }
      };

      if (prefersReducedMotion() || supportsViewTransitions()) {
        if (returningFrom) {
          setActiveEmblemMode(returningFrom);
        }
        navigateView('gateway', {
          updateHistory: opts?.updateHistory,
          transition: {
            classNames: ['vt-track-to-deck'],
            afterUpdate: restoreScrollAndFocus,
            onFinish: () => setActiveEmblemMode(null),
          },
        });
        return;
      }

      if (exitingStage2) {
        navigateView('gateway', { updateHistory: opts?.updateHistory });
        return;
      }
      setExitingStage2(true);
      window.setTimeout(() => {
        setExitingStage2(false);
        navigateView('gateway', {
          updateHistory: opts?.updateHistory,
          transition: {
            afterUpdate: () => {
              window.requestAnimationFrame(restoreScrollAndFocus);
            },
          },
        });
      }, 190);
    },
    [exitingStage2, navigateView]
  );

  const handleNavigateFromCli = useCallback(
    (next: PortalView) => {
      if (next === viewRef.current) return;
      if (next === 'gateway') {
        handleReturnToDeck();
      } else if (viewRef.current === 'gateway') {
        handleSelectWithLockOn(next);
      } else {
        navigateView(next);
      }
    },
    [handleReturnToDeck, handleSelectWithLockOn, navigateView]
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
    const onScroll = () => {
      const threshold = Math.max(window.innerHeight * 0.22, 160);
      setIsScrolled(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [view]);

  useEffect(() => {
    if (view !== 'gateway') return;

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
    const syncFromLocation = () => {
      const unknown = isUnknownHash(window.location.hash);
      if (unknown) {
        setUnknownRouteNotice(unknown);
        navigateView('gateway', { updateHistory: false });
        return;
      }
      const next = getInitialView();
      if (next === viewRef.current) return;
      if (next === 'gateway' && viewRef.current !== 'gateway') {
        handleReturnToDeck({ updateHistory: false });
      } else {
        navigateView(next, { updateHistory: false });
      }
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
          handleReturnToDeck();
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
    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [view, cliOpen, overviewOpen, contextMenu, navigateView, handleReturnToDeck]);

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
      <>
        {hudMode && (
          <Suspense fallback={null}>
            <HudViewportFrame suppressed={cliOpen || overviewOpen || Boolean(contextMenu)} />
          </Suspense>
        )}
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
          <Suspense fallback={null}>
            <LogoWatermark3D modelUrl="/assets/astrolabe_emblem.glb" accentColor="#38BDF8" />
          </Suspense>
          <AegisHexShieldRipple
            active={hudMode}
            suppressed={cliOpen || overviewOpen || Boolean(contextMenu)}
          />
          {bgPressPos && (
            <LongPressRing x={bgPressPos.x} y={bgPressPos.y} durationMs={450} />
          )}
          <div
            className={`stage-shell relative z-10 ${overviewOpen ? 'stage-minimised' : ''} ${lockingMode ? 'stage-exiting' : ''
              }`}
          >
            <header
              className={`fixed inset-x-0 top-0 z-40 border-b border-white/[0.14] bg-[#04070D]/45 shadow-[0_8px_32px_rgba(4,7,13,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 ${topBarHover && !hudMode
                ? 'translate-y-0 opacity-100 pointer-events-auto'
                : '-translate-y-full opacity-0 pointer-events-none'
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
                    { id: 'operator', label: 'ABOUT' },
                    { id: 'featured-work', label: 'FEATURED' },
                    { id: 'project-deck', label: 'PROJECTS' },
                    { id: 'mission-logs', label: 'ACHIEVEMENTS' },
                  ].map((item) => {
                    const isActive = activeSection === item.id;
                    return (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        aria-current={isActive ? 'location' : undefined}
                        className={`hidden border-b py-1 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] sm:inline ${isActive
                          ? 'border-[#38BDF8] font-semibold text-[#38BDF8]'
                          : 'border-transparent hover:text-[#38BDF8]'
                          }`}
                      >
                        {item.label}
                      </a>
                    );
                  })}
                  {!isPlaceholderHref(PROFILE.resumeUrl) && (
                    <a
                      href={PROFILE.resumeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#38BDF8]/50 bg-[#38BDF8]/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#F0F9FF] transition-colors hover:border-[#38BDF8] hover:bg-[#38BDF8]/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                    >
                      <FileText className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                      <span>RESUME</span>
                    </a>
                  )}
                  <button
                    type="button"
                    data-hud-toggle
                    aria-pressed={hudMode}
                    onClick={() => setHudMode((v) => !v)}
                    className={`hidden min-h-[36px] items-center gap-1.5 border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] md:inline-flex ${hudMode
                      ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-white'
                      : 'border-[#1E3A5F] bg-[#0B1120] text-[#94A3B8] hover:border-[#38BDF8] hover:text-white'
                      }`}
                  >
                    <Scan className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                    <span>{hudMode ? 'HUD: ON' : 'HUD'}</span>
                  </button>
                  <div className="relative">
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
                    {!cliHintDismissed && (
                      <div
                        role="status"
                        data-cli-hint="true"
                        className="absolute right-0 top-full z-40 mt-2 flex items-center gap-2 whitespace-nowrap border border-[#1E3A5F] bg-[#0B1120]/95 px-2.5 py-1 font-mono text-[10px] text-[#94A3B8] shadow-[0_8px_20px_rgba(4,7,13,0.75)]"
                      >
                        <span>
                          <span className="text-[#38BDF8]">&gt;_</span> Press{' '}
                          <kbd className="border border-[#1E3A5F] px-1 text-[#F0F9FF]">/</kbd> for CLI
                        </span>
                        <button
                          type="button"
                          aria-label="Dismiss CLI hint"
                          onClick={() => setCliHintDismissed(true)}
                          className="px-1 text-[#8B9CB5] hover:text-[#F0F9FF]"
                        >
                          ×
                        </button>
                      </div>
                    )}
                  </div>
                  <span className="hidden items-center gap-2 md:flex">
                    <span className="h-2 w-2 rounded-full bg-[#10B981]" aria-hidden="true" />
                    <span>NMIT BENGALURU</span>
                  </span>
                </nav>
              </div>
            </header>

            <SplashCover
              hudMode={hudMode}
              onToggleHudMode={() => setHudMode((v) => !v)}
            />

            <main
              className={`mx-auto max-w-[1560px] px-4 pb-16 sm:px-6 ${hudMode ? 'md:px-24 lg:px-28' : ''
                }`}
            >
              {/* Section Progress Rail (Desktop >= 1024px) */}
              <nav
                aria-label="Section Progress"
                className={`fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 transition-opacity duration-300 lg:flex ${isScrolled ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                  }`}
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
                        className={`font-mono text-[10px] tracking-widest transition-opacity duration-200 ${active
                          ? 'text-[#38BDF8] opacity-100'
                          : 'text-[var(--text-muted)] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                          }`}
                      >
                        {sec.label}
                      </span>
                      <span
                        className={`block h-2.5 w-2.5 border transition-transform duration-200 ${active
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
              <HeroBento />
              <FeaturedWork onOpenTrack={navigateView} />
              <div ref={deckSentinelRef} className="min-h-[420px]">
                {loadDeck ? (
                  <Suspense
                    fallback={
                      <div
                        id="project-deck"
                        className="mt-8 flex min-h-[420px] items-center justify-center font-mono text-xs tracking-widest text-[#38BDF8]"
                      >
                        LOADING PROJECT DECK...
                      </div>
                    }
                  >
                    <PortalGateway
                      onSelectProtocol={handleSelectWithLockOn}
                      lockingMode={lockingMode}
                      activeEmblemMode={activeEmblemMode}
                      onOpenContextMenu={(target, x, y, opener) =>
                        setContextMenu({ target, x, y, opener })
                      }
                    />
                  </Suspense>
                ) : (
                  <div
                    id="project-deck"
                    className="mt-8 flex min-h-[420px] items-center justify-center font-mono text-xs tracking-widest text-[#38BDF8]/60"
                  >
                    [ PROJECT DECK STANDBY ]
                  </div>
                )}
              </div>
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
            onNavigate={handleNavigateFromCli}
            pendingCommand={cliPendingCmd}
            onConsumePendingCommand={() => setCliPendingCmd(null)}
          />
        </div>
      </>
    );
  }

  /* STAGE 02: PROJECT-ONLY TRACK WORKSPACE */
  const mode: FlavorMode = view;
  const meta = FLAVOR_META[mode];
  const projects = PROJECTS_BY_FLAVOR[mode];

  return (
    <>
      {hudMode && (
        <Suspense fallback={null}>
          <HudViewportFrame suppressed={cliOpen} />
        </Suspense>
      )}
      <TopHudBar
        mode={mode}
        visible={topBarHover && !hudMode}
        hudMode={hudMode}
        onToggleHudMode={() => setHudMode((v) => !v)}
        onModeChange={(nextMode) => navigateView(nextMode)}
        onReturnGateway={handleReturnToDeck}
        onOpenCli={() => setCliOpen(true)}
      />
      <div
        key={mode}
        className={`hud-backdrop animate-portal-boot min-h-screen text-[var(--text-primary)] ${exitingStage2 ? 'stage-stage2-exiting' : ''
          }`}
      >
        <Suspense fallback={null}>
          <LogoWatermark3D
            modelUrl={`/assets/emblem_${mode}.glb`}
            accentColor={TRACK_ACCENTS[mode]}
          />
        </Suspense>
        <AegisHexShieldRipple active={hudMode} suppressed={cliOpen} />

        {/* Full-Bleed Track Landing Hero with Blender 3D Emblem */}
        <TrackSplashHero mode={mode} meta={meta} />

        <main
          className={`relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8 ${hudMode ? 'md:px-24 lg:px-28' : ''
            }`}
        >
          {/* Track Units or Asura System View */}
          <section id="track-units" aria-label="Track Project Units" className="scroll-mt-20">
            {mode === 'asura' ? (
              <AsuraSystemView />
            ) : (() => {
              const primaryProjects = projects.filter(
                (p) =>
                  p.status === 'FINALIST' ||
                  p.links.some((l) => l.variant === 'primary' && !isPlaceholderHref(l.href))
              );
              const supportingProjects = projects.filter(
                (p) => !primaryProjects.includes(p)
              );
              return (
                <div className="space-y-6">
                  <div className="animate-mode-switch grid grid-cols-1 gap-4 md:grid-cols-2">
                    {primaryProjects.map((project, index) => (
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

                  {supportingProjects.length > 0 && (
                    <div className="border border-[var(--border-hud)] bg-[var(--bg-card)]/75 p-4">
                      <button
                        type="button"
                        aria-expanded={showSupportingUnits}
                        aria-controls="supporting-units-grid"
                        onClick={() => setShowSupportingUnits((v) => !v)}
                        className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left font-mono text-xs font-semibold tracking-wider text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                      >
                        <span>
                          ADDITIONAL &amp; REPOSITORY-ONLY UNITS ({supportingProjects.length})
                        </span>
                        <span className="border border-[var(--border-hud)] px-2 py-0.5 text-[10px] text-[var(--accent-primary)]">
                          {showSupportingUnits ? '[ − HIDE ]' : '[ + SHOW ]'}
                        </span>
                      </button>
                      {showSupportingUnits && (
                        <div
                          id="supporting-units-grid"
                          className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
                        >
                          {supportingProjects.map((project, index) => (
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
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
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
          onNavigate={handleNavigateFromCli}
          pendingCommand={cliPendingCmd}
          onConsumePendingCommand={() => setCliPendingCmd(null)}
        />
      </div>
    </>
  );
}

export default App;
