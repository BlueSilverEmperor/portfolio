import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { FLAVOR_META, FlavorMode } from '../data/portfolioData';
import { PortalCardArt } from './PortalCardArt';

const DeckEmblem3D = lazy(() => import('./DeckEmblem3D'));

interface TrackSplashHeroProps {
  mode: FlavorMode;
  meta: (typeof FLAVOR_META)[FlavorMode];
}

const TRACK_SPLASH_CONFIG: Record<
  FlavorMode,
  {
    lines: [string, string];
    pillPrefix: string;
    accentHex: string;
  }
> = {
  kernel: {
    lines: ['KERNEL &', 'RESEARCH'],
    pillPrefix: 'KERNEL',
    accentHex: '#818CF8',
  },
  cybersec: {
    lines: ['CYBERSEC', '& OPS'],
    pillPrefix: 'CYBERSEC',
    accentHex: '#10B981',
  },
  asura: {
    lines: ['ASURA', 'SYSTEMS'],
    pillPrefix: 'ASURA',
    accentHex: '#F43F5E',
  },
  fullstack: {
    lines: ['FULL-STACK', 'DEV'],
    pillPrefix: 'FULL-STACK',
    accentHex: '#06B6D4',
  },
  spatial: {
    lines: ['3D &', 'SIMULATION'],
    pillPrefix: 'SPATIAL',
    accentHex: '#2DD4BF',
  },
};

export const TrackSplashHero: React.FC<TrackSplashHeroProps> = ({ mode, meta }) => {
  const cfg = TRACK_SPLASH_CONFIG[mode];
  const protocolCode = meta.code.split(' // ')[0];
  const modelUrl = `/assets/emblem_${mode}.glb`;
  const ticksOuter = Array.from({ length: 36 }, (_, i) => i * 10);

  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    setWebglReady(false);
  }, [mode]);

  useEffect(() => {
    setProgress(0);
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let current = 0;
    let target = 0;
    let isVisible = true;

    const computeTarget = () => {
      const el = sectionRef.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const total = Math.max(el.offsetHeight - window.innerHeight * 0.45, 1);
      return Math.min(Math.max(-rect.top / total, 0), 1);
    };

    const tick = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.001) {
        current = target;
        setProgress(current);
        rafId = 0;
        return;
      }
      current += diff * 0.14;
      setProgress(current);
      if (isVisible) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onScroll = () => {
      target = computeTarget();
      if (isVisible && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const el = sectionRef.current;
    const observer =
      el && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = entry.isIntersecting;
              if (isVisible) onScroll();
            },
            { threshold: 0 }
          )
        : null;

    if (el && observer) observer.observe(el);
    target = computeTarget();
    current = target;
    setProgress(current);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [mode]);

  const eased = 1 - Math.pow(1 - progress, 2);
  const exitPhase = Math.max((progress - 0.45) / 0.55, 0);
  const outerScale = 1 + eased * 0.36;
  const outerRotate = eased * 72;
  const innerRotate = -eased * 54;
  const coreScale = 1 + eased * 0.18;
  const emblemExitScale = 1 - exitPhase * 0.28;
  const emblemOpacity = Math.max(1 - exitPhase * 1.15, 0.08);
  const handleY = -eased * 24;
  const titleY = -eased * 44;
  const ctaY = -eased * 56;
  const contentOpacity = Math.max(1 - progress * 1.15, 0);
  const glowScale = 1 + eased * 0.45;
  const reticleOffset = eased * 22;
  const isScrolling = progress > 0 && progress < 1;
  const wcClass = isScrolling ? 'will-change-transform' : '';

  const handleScrollToUnits = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.getElementById('track-units')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="units-heading"
      className="relative mb-8 flex min-h-screen flex-col border-b border-[var(--border-hud)] md:min-h-[125vh]"
    >
      <div
        className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden py-10 md:sticky md:top-0 md:h-screen"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56, 189, 248, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      >
        {/* Scroll-Driven Accent Radial Glow behind 3D Emblem */}
        <div
          className="pointer-events-none absolute right-[6%] top-1/2 h-[420px] w-[420px] rounded-full opacity-20 blur-3xl"
          style={{
            backgroundColor: cfg.accentHex,
            transform: `translate(0, -50%) scale(${glowScale.toFixed(3)})`,
          }}
          aria-hidden="true"
        />

        {/* 2px Track-Colored Expanding Visor Corner Brackets */}
        <div className="splash-reticle-in pointer-events-none absolute inset-4 sm:inset-7" aria-hidden="true">
          <span
            className="absolute left-0 top-0 h-6 w-6 border-l-2 border-t-2"
            style={{
              borderColor: cfg.accentHex,
              transform: `translate(${-reticleOffset}px, ${-reticleOffset}px)`,
            }}
          />
          <span
            className="absolute right-0 top-0 h-6 w-6 border-r-2 border-t-2"
            style={{
              borderColor: cfg.accentHex,
              transform: `translate(${reticleOffset}px, ${-reticleOffset}px)`,
            }}
          />
          <span
            className="absolute bottom-0 left-0 h-6 w-6 border-b-2 border-l-2"
            style={{
              borderColor: cfg.accentHex,
              transform: `translate(${-reticleOffset}px, ${reticleOffset}px)`,
            }}
          />
          <span
            className="absolute bottom-0 right-0 h-6 w-6 border-b-2 border-r-2"
            style={{
              borderColor: cfg.accentHex,
              transform: `translate(${reticleOffset}px, ${reticleOffset}px)`,
            }}
          />
        </div>

        {/* Asymmetric 2-Column Track Hero */}
        <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 px-6 md:grid-cols-[1.05fr_0.95fr] md:gap-10 lg:px-10">
          {/* Left Column: Parallax Protocol Eyebrow + Stacked Track Title + Pill CTA */}
          <div className="flex flex-col items-start text-left">
            <div
              className={`splash-handle-in relative inline-flex items-center pr-4 pt-1 font-mono text-xs font-semibold tracking-[0.22em] sm:text-sm ${wcClass}`}
              style={{
                color: cfg.accentHex,
                transform: `translateY(${handleY.toFixed(1)}px)`,
                opacity: contentOpacity,
              }}
            >
              <span>// {protocolCode}</span>
              <span
                className="pointer-events-none absolute right-0 top-0 h-2 w-2 border-r border-t opacity-80"
                style={{ borderColor: cfg.accentHex }}
                aria-hidden="true"
              />
            </div>

            <h1
              id="units-heading"
              tabIndex={-1}
              className={`splash-title-in mt-3 font-display text-[clamp(2.5rem,6vw,4.75rem)] font-bold uppercase leading-[0.94] tracking-[0.04em] text-[#F0F9FF] focus:outline-none ${wcClass}`}
              style={{
                transform: `translateY(${titleY.toFixed(1)}px)`,
                opacity: contentOpacity,
              }}
            >
              <span className="block">{cfg.lines[0]}</span>
              <span className="block">{cfg.lines[1]}</span>
            </h1>

            {/* Chamfered Track Unit Pill CTA */}
            <div
              className="splash-cta-in mt-6 flex items-center gap-2.5"
              style={{
                transform: `translateY(${ctaY.toFixed(1)}px)`,
                opacity: contentOpacity,
              }}
            >
              <span className="hidden items-center sm:inline-flex" aria-hidden="true">
                <span
                  className="h-1 w-1 rounded-full opacity-70"
                  style={{ backgroundColor: cfg.accentHex }}
                />
                <span
                  className="h-px w-8 opacity-40"
                  style={{ backgroundColor: cfg.accentHex }}
                />
              </span>
              <a
                href="#track-units"
                onClick={handleScrollToUnits}
                className="hud-surface-chamfer magnetic-btn inline-flex min-h-[42px] items-center border bg-[#0B1120]/90 px-5 py-2 font-mono text-xs font-semibold tabular-nums tracking-[0.18em] text-[#E0F2FE] transition-colors hover:text-white active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] sm:text-[13px]"
                style={{
                  borderColor: `${cfg.accentHex}99`,
                  boxShadow: `0 0 22px ${cfg.accentHex}26`,
                }}
              >
                {cfg.pillPrefix}{' '}
                <span className="mx-2" style={{ color: cfg.accentHex }}>
                  //
                </span>{' '}
                {meta.unitBadgeLabel}
              </a>
              <span className="hidden items-center sm:inline-flex" aria-hidden="true">
                <span
                  className="h-px w-10 opacity-40"
                  style={{ backgroundColor: cfg.accentHex }}
                />
                <span
                  className="h-1 w-1 rounded-full opacity-70"
                  style={{ backgroundColor: cfg.accentHex }}
                />
              </span>
            </div>
          </div>

          {/* Right Column: Scroll-Reactive Blender 3D Emblem + Orbital Frame */}
          <div className="flex items-center justify-center md:justify-end">
            <div
              className={`splash-emblem-in relative h-64 w-64 sm:h-76 sm:w-76 lg:h-[360px] lg:w-[360px] ${wcClass}`}
              style={{
                opacity: emblemOpacity,
                transform: `scale(${emblemExitScale.toFixed(3)})`,
              }}
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 420 420"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                fill="none"
              >
                <line x1="25" y1="25" x2="395" y2="395" stroke={cfg.accentHex} strokeOpacity="0.14" strokeWidth="1" />
                <line x1="395" y1="25" x2="25" y2="395" stroke={cfg.accentHex} strokeOpacity="0.14" strokeWidth="1" />
                <line x1="6" y1="210" x2="414" y2="210" stroke={cfg.accentHex} strokeOpacity="0.22" strokeWidth="1" />
                <line x1="210" y1="6" x2="210" y2="414" stroke={cfg.accentHex} strokeOpacity="0.22" strokeWidth="1" />
                <g
                  style={{
                    transformOrigin: '210px 210px',
                    transform: `scale(${outerScale.toFixed(3)}) rotate(${outerRotate.toFixed(1)}deg)`,
                  }}
                >
                  <circle cx="210" cy="210" r="202" stroke={cfg.accentHex} strokeOpacity="0.22" strokeWidth="1" />
                  <circle
                    cx="210"
                    cy="210"
                    r="186"
                    stroke={cfg.accentHex}
                    strokeOpacity="0.4"
                    strokeWidth="1.2"
                    strokeDasharray="64 18 18 18"
                  />
                  {ticksOuter.map((deg) => (
                    <line
                      key={deg}
                      x1="210"
                      y1="22"
                      x2="210"
                      y2="30"
                      stroke={cfg.accentHex}
                      strokeOpacity="0.45"
                      strokeWidth="1"
                      transform={`rotate(${deg} 210 210)`}
                    />
                  ))}
                </g>
              </svg>

              <div
                className="relative z-10 h-full w-full scale-[0.82]"
                style={{ viewTransitionName: 'active-track-emblem' }}
              >
                {!webglReady && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <PortalCardArt variant={mode} />
                  </div>
                )}
                <Suspense fallback={null}>
                  <DeckEmblem3D
                    modelUrl={modelUrl}
                    accentColor={cfg.accentHex}
                    outerRotateDeg={outerRotate}
                    innerRotateDeg={innerRotate}
                    coreScale={coreScale}
                    onLoaded={() => setWebglReady(true)}
                  />
                </Suspense>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Craft Progress Hairline */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#1E3A5F]/40"
          aria-hidden="true"
        >
          <div
            className="h-full origin-left transition-transform duration-150 ease-out"
            style={{
              background: `linear-gradient(to right, ${cfg.accentHex}, #38BDF8)`,
              transform: `scaleX(${progress.toFixed(3)})`,
            }}
          />
        </div>
      </div>
    </section>
  );
};
