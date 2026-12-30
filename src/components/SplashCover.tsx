import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { FileText, Scan } from 'lucide-react';
import { getPortfolioCounts, PROFILE } from '../data/portfolioData';
import { isPlaceholderHref } from '../utils/links';

const Astrolabe3D = lazy(() => import('./Astrolabe3D'));

const COUNTS = getPortfolioCounts();

interface SplashCoverProps {
  hudMode: boolean;
  onToggleHudMode: () => void;
}

export const SplashCover: React.FC<SplashCoverProps> = ({
  hudMode,
  onToggleHudMode,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [mount3D, setMount3D] = useState(false);

  useEffect(() => {
    let activated = false;
    const activate = () => {
      if (activated) return;
      activated = true;
      setMount3D(true);
    };
    const events: Array<keyof WindowEventMap> = [
      'pointerdown',
      'pointermove',
      'keydown',
      'scroll',
      'touchstart',
    ];
    for (const ev of events) {
      window.addEventListener(ev, activate, { once: true, passive: true });
    }
    const timer = window.setTimeout(activate, 4500);
    return () => {
      window.clearTimeout(timer);
      for (const ev of events) {
        window.removeEventListener(ev, activate);
      }
    };
  }, []);

  useEffect(() => {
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
      const total = Math.max(el.offsetHeight - window.innerHeight * 0.4, 1);
      return Math.min(Math.max(-rect.top / total, 0), 1);
    };

    const applyProgress = (val: number) => {
      setProgress(val);
      const exitPhase = Math.max((val - 0.45) / 0.55, 0);
      document.documentElement.style.setProperty('--splash-exit', exitPhase.toFixed(3));
    };

    const tick = () => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      target = computeTarget();
      const diff = target - current;
      if (Math.abs(diff) > 0.0008) {
        current += diff * 0.14;
        applyProgress(current);
        rafId = window.requestAnimationFrame(tick);
      } else {
        current = target;
        applyProgress(current);
        rafId = 0;
      }
    };

    const onScroll = () => {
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
              if (isVisible && !rafId) {
                rafId = window.requestAnimationFrame(tick);
              }
            },
            { threshold: 0 }
          )
        : null;

    if (el && observer) observer.observe(el);

    target = computeTarget();
    current = target;
    applyProgress(current);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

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

  const handleEnterClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.getElementById('operator')?.scrollIntoView({ behavior: 'smooth' });
  };

  const [firstName, ...restName] = PROFILE.name.toUpperCase().split(' ');
  const lastName = restName.join(' ');
  const ticksOuter = Array.from({ length: 36 }, (_, i) => i * 10);

  return (
    <section
      ref={sectionRef}
      id="splash"
      aria-label="Minimalist Mecha-HUD Splash"
      className="relative flex min-h-screen flex-col border-b border-[#1E3A5F]/70 md:min-h-[125vh]"
    >
      <div
        className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden py-10 md:sticky md:top-0 md:h-screen"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56, 189, 248, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.045) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      >
        {/* Scroll-driven radial spotlight behind astrolabe */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div
            className="absolute right-[8%] top-1/2 h-[460px] w-[460px] rounded-full bg-[#38BDF8]/[0.08] blur-3xl"
            style={{
              transform: `translate(0, -50%) scale(${glowScale.toFixed(3)})`,
            }}
          />
        </div>

        {/* Visor Corner Brackets (2px cyan frame) */}
        <div className="splash-reticle-in pointer-events-none absolute inset-4 sm:inset-8" aria-hidden="true">
          <span
            className="absolute left-0 top-0 h-6 w-6 border-l-2 border-t-2 border-[#38BDF8]/80"
            style={{ transform: `translate(${-reticleOffset}px, ${-reticleOffset}px)` }}
          />
          <span
            className="absolute right-0 top-0 h-6 w-6 border-r-2 border-t-2 border-[#38BDF8]/80"
            style={{ transform: `translate(${reticleOffset}px, ${-reticleOffset}px)` }}
          />
          <span
            className="absolute bottom-0 left-0 h-6 w-6 border-b-2 border-l-2 border-[#38BDF8]/80"
            style={{ transform: `translate(${-reticleOffset}px, ${reticleOffset}px)` }}
          />
          <span
            className="absolute bottom-0 right-0 h-6 w-6 border-b-2 border-r-2 border-[#38BDF8]/80"
            style={{ transform: `translate(${reticleOffset}px, ${reticleOffset}px)` }}
          />
        </div>

        {/* Asymmetric 2-Column Hero Layout */}
        <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-6 px-6 md:grid-cols-[1.05fr_0.95fr] md:gap-10 lg:px-10">
          {/* Left Column: Handle + Stacked Name + Command Deck Badge + Enter CTA */}
          <div className="flex flex-col items-start text-left">
            <div
              className={`splash-handle-in relative inline-flex items-center pr-4 pt-1 font-mono text-xs font-semibold tracking-[0.22em] text-[#38BDF8] sm:text-sm ${wcClass}`}
              style={{
                transform: `translateY(${handleY.toFixed(1)}px)`,
                opacity: contentOpacity,
              }}
            >
              <span>// {PROFILE.handle.toUpperCase()}</span>
              <span
                className="pointer-events-none absolute right-0 top-0 h-2 w-2 border-r border-t border-[#38BDF8]/80"
                aria-hidden="true"
              />
            </div>

            <h1
              className={`splash-title-in mt-3 font-display text-[clamp(2.75rem,6.5vw,5.25rem)] font-bold uppercase leading-[0.94] tracking-[0.04em] text-[#F0F9FF] ${wcClass}`}
              style={{
                transform: `translateY(${titleY.toFixed(1)}px)`,
                opacity: contentOpacity,
              }}
            >
              <span className="block">{firstName}</span>
              {lastName && <span className="block">{lastName}</span>}
            </h1>

            {PROFILE.oneLineIntro && (
              <p
                className={`mt-3 max-w-[46ch] text-sm leading-relaxed text-[#CBD5E1] sm:text-base ${wcClass}`}
                style={{
                  transform: `translateY(${titleY.toFixed(1)}px)`,
                  opacity: contentOpacity,
                }}
              >
                {PROFILE.oneLineIntro}
              </p>
            )}

            {/* Chamfered Command Deck Pill CTA with dot-capped side hairlines */}
            <div
              className="splash-cta-in mt-6 flex items-center gap-2.5"
              style={{
                transform: `translateY(${ctaY.toFixed(1)}px)`,
                opacity: contentOpacity,
              }}
            >
              <span className="hidden items-center sm:inline-flex" aria-hidden="true">
                <span className="h-1 w-1 rounded-full bg-[#38BDF8]/60" />
                <span className="h-px w-8 bg-[#38BDF8]/35" />
              </span>
              <a
                href="#operator"
                onClick={handleEnterClick}
                onMouseMove={(e) => {
                  if (
                    window.matchMedia('(pointer: coarse)').matches ||
                    window.matchMedia('(prefers-reduced-motion: reduce)').matches
                  )
                    return;
                  const r = e.currentTarget.getBoundingClientRect();
                  const dx = ((e.clientX - r.left) / r.width - 0.5) * 8;
                  const dy = ((e.clientY - r.top) / r.height - 0.5) * 8;
                  e.currentTarget.style.setProperty('--mag-x', `${dx.toFixed(1)}px`);
                  e.currentTarget.style.setProperty('--mag-y', `${dy.toFixed(1)}px`);
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.removeProperty('--mag-x');
                  e.currentTarget.style.removeProperty('--mag-y');
                }}
                className="hud-surface-chamfer magnetic-btn inline-flex min-h-[42px] items-center border border-[#38BDF8]/60 bg-[#0B1120]/90 px-5 py-2 font-mono text-xs font-semibold tabular-nums tracking-[0.18em] text-[#E0F2FE] shadow-[0_0_22px_rgba(56,189,248,0.18)] transition-colors hover:border-[#38BDF8] hover:bg-[#38BDF8]/20 hover:text-white active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] sm:text-[13px]"
                style={{
                  transform: 'translate(var(--mag-x, 0px), var(--mag-y, 0px))',
                }}
              >
                COMMAND DECK <span className="mx-2 text-[#38BDF8]">//</span> {COUNTS.totalUnits} UNITS
              </a>
              {!isPlaceholderHref(PROFILE.resumeUrl) && (
                <a
                  href={PROFILE.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hud-surface-chamfer inline-flex min-h-[42px] items-center gap-2 border border-[#38BDF8]/50 bg-[#0B1120]/90 px-4 py-2 font-mono text-xs font-semibold tracking-[0.14em] text-[#38BDF8] transition-colors hover:border-[#38BDF8] hover:bg-[#38BDF8]/20 hover:text-white active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] sm:text-[13px]"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>RESUME</span>
                </a>
              )}
              <button
                type="button"
                data-hud-toggle
                aria-pressed={hudMode}
                onClick={onToggleHudMode}
                className={`hud-surface-chamfer hidden min-h-[42px] items-center gap-2 border px-4 py-2 font-mono text-xs font-semibold tracking-[0.14em] transition-colors active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] md:inline-flex sm:text-[13px] ${
                  hudMode
                    ? 'border-[#38BDF8] bg-[#38BDF8]/25 text-white shadow-[0_0_18px_rgba(56,189,248,0.28)]'
                    : 'border-[#1E3A5F] bg-[#0B1120]/90 text-[#94A3B8] hover:border-[#38BDF8]/70 hover:text-[#F0F9FF]'
                }`}
              >
                <Scan className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                <span>{hudMode ? 'HUD: ON' : 'HUD MODE'}</span>
              </button>
              <span className="hidden items-center sm:inline-flex" aria-hidden="true">
                <span className="h-px w-10 bg-[#38BDF8]/35" />
                <span className="h-1 w-1 rounded-full bg-[#38BDF8]/60" />
              </span>
            </div>
          </div>

          {/* Right Column: Blender 3D Astrolabe Emblem + Orbital Guide Frame */}
          <div className="flex items-center justify-center md:justify-end">
            <div
              className={`splash-emblem-in relative h-64 w-64 sm:h-80 sm:w-80 lg:h-[400px] lg:w-[400px] ${wcClass}`}
              style={{
                opacity: emblemOpacity,
                transform: `scale(${emblemExitScale.toFixed(3)})`,
              }}
              aria-hidden="true"
            >
              {/* Thin HUD orbital rings & crosshairs behind the 3D Blender emblem */}
              <svg
                viewBox="0 0 420 420"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                fill="none"
              >
                <line x1="25" y1="25" x2="395" y2="395" stroke="#38BDF8" strokeOpacity="0.14" strokeWidth="1" />
                <line x1="395" y1="25" x2="25" y2="395" stroke="#38BDF8" strokeOpacity="0.14" strokeWidth="1" />
                <line x1="6" y1="210" x2="414" y2="210" stroke="#38BDF8" strokeOpacity="0.2" strokeWidth="1" />
                <line x1="210" y1="6" x2="210" y2="414" stroke="#38BDF8" strokeOpacity="0.2" strokeWidth="1" />
                <g
                  style={{
                    transformOrigin: '210px 210px',
                    transform: `scale(${outerScale.toFixed(3)}) rotate(${outerRotate.toFixed(1)}deg)`,
                  }}
                >
                  <circle cx="210" cy="210" r="202" stroke="#38BDF8" strokeOpacity="0.22" strokeWidth="1" />
                  <circle
                    cx="210"
                    cy="210"
                    r="186"
                    stroke="#38BDF8"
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
                      stroke="#38BDF8"
                      strokeOpacity="0.45"
                      strokeWidth="1"
                      transform={`rotate(${deg} 210 210)`}
                    />
                  ))}
                </g>
              </svg>

              {/* Blender 3D Model Renderer */}
              <div className="relative z-10 h-full w-full">
                {mount3D ? (
                  <Suspense
                    fallback={
                      <svg
                        viewBox="0 0 240 240"
                        className="h-full w-full p-6 opacity-85"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle cx="120" cy="120" r="96" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="2" />
                        <circle cx="120" cy="120" r="70" stroke="#94A3B8" strokeOpacity="0.55" strokeWidth="1.5" />
                        <polygon
                          points="120,28 134,106 212,120 134,134 120,212 106,134 28,120 106,106"
                          fill="#818CF8"
                          fillOpacity="0.25"
                          stroke="#38BDF8"
                          strokeWidth="1.5"
                        />
                      </svg>
                    }
                  >
                    <Astrolabe3D
                      outerRotateDeg={outerRotate}
                      innerRotateDeg={innerRotate}
                      coreScale={coreScale}
                    />
                  </Suspense>
                ) : (
                  <svg
                    viewBox="0 0 240 240"
                    className="h-full w-full p-6 opacity-85"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="120" cy="120" r="96" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="2" />
                    <circle cx="120" cy="120" r="70" stroke="#94A3B8" strokeOpacity="0.55" strokeWidth="1.5" />
                    <polygon
                      points="120,28 134,106 212,120 134,134 120,212 106,134 28,120 106,106"
                      fill="#818CF8"
                      fillOpacity="0.25"
                      stroke="#38BDF8"
                      strokeWidth="1.5"
                    />
                  </svg>
                )}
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
            className="h-full origin-left bg-gradient-to-r from-[#38BDF8] via-[#818CF8] to-[#10B981] transition-transform duration-150 ease-out"
            style={{ transform: `scaleX(${progress.toFixed(3)})` }}
          />
        </div>
      </div>
    </section>
  );
};
