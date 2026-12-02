import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { PROFILE, PROJECTS_BY_FLAVOR, TRACK_ORDER } from '../data/portfolioData';

const ACTIVE_UNIT_COUNT = Object.values(PROJECTS_BY_FLAVOR)
  .flat()
  .filter((p) => p.status !== 'STAGING').length;
const TRACK_COUNT = TRACK_ORDER.length;

export const SplashCover: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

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

  return (
    <section
      ref={sectionRef}
      id="splash"
      aria-label="Minimalist Mecha-HUD Splash"
      className="relative flex min-h-[125vh] flex-col border-b border-[#1E3A5F]/70"
    >
      <div className="sticky top-[53px] flex h-[calc(100vh-53px)] flex-col items-center justify-center overflow-hidden py-12">
        {/* Scroll-driven radial spotlight */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div
            className="absolute left-1/2 top-1/2 h-[420px] w-[420px] rounded-full bg-[#38BDF8]/[0.07] blur-3xl"
            style={{
              transform: `translate(-50%, -50%) scale(${glowScale.toFixed(3)})`,
            }}
          />
        </div>

        {/* Visor Corner Reticles */}
        <div className="splash-reticle-in pointer-events-none absolute inset-6 sm:inset-10" aria-hidden="true">
          <span
            className="absolute left-0 top-0 h-5 w-5 border-l border-t border-[#38BDF8]/35"
            style={{ transform: `translate(${-reticleOffset}px, ${-reticleOffset}px)` }}
          >
            <span className="absolute left-2 top-1.5 hidden font-mono text-[9px] tracking-widest text-[#38BDF8]/60 sm:inline">
              SYS.READY
            </span>
          </span>
          <span
            className="absolute right-0 top-0 h-5 w-5 border-r border-t border-[#38BDF8]/35"
            style={{ transform: `translate(${reticleOffset}px, ${-reticleOffset}px)` }}
          >
            <span className="absolute right-2 top-1.5 hidden font-mono text-[9px] tracking-widest text-[#38BDF8]/60 sm:inline">
              HUD.v2
            </span>
          </span>
          <span
            className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-[#818CF8]/35"
            style={{ transform: `translate(${-reticleOffset}px, ${reticleOffset}px)` }}
          />
          <span
            className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-[#818CF8]/35"
            style={{ transform: `translate(${reticleOffset}px, ${reticleOffset}px)` }}
          />
        </div>

        <div className="relative z-10 flex flex-col items-center text-center">
          {/* Scroll-Craft Astrolabe Iris Emblem */}
          <div
            className={`splash-emblem-in mb-7 h-32 w-32 sm:h-36 sm:w-36 ${wcClass}`}
            style={{
              opacity: emblemOpacity,
              transform: `scale(${emblemExitScale.toFixed(3)})`,
            }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 160 160" className="h-full w-full overflow-visible" fill="none">
              <g
                style={{
                  transformOrigin: '80px 80px',
                  transform: `scale(${outerScale.toFixed(3)}) rotate(${outerRotate.toFixed(1)}deg)`,
                }}
              >
                <circle
                  cx="80"
                  cy="80"
                  r="68"
                  stroke="#38BDF8"
                  strokeOpacity="0.4"
                  strokeWidth="1.2"
                  strokeDasharray="22 8 6 8"
                />
              </g>
              <g
                style={{
                  transformOrigin: '80px 80px',
                  transform: `rotate(${innerRotate.toFixed(1)}deg)`,
                }}
              >
                <circle
                  cx="80"
                  cy="80"
                  r="52"
                  stroke="#818CF8"
                  strokeOpacity="0.5"
                  strokeWidth="1.2"
                  strokeDasharray="10 6"
                />
              </g>
              <g
                style={{
                  transformOrigin: '80px 80px',
                  transform: `scale(${coreScale.toFixed(3)})`,
                }}
              >
                <polygon
                  points="80,34 126,80 80,126 34,80"
                  fill="#071022"
                  fillOpacity="0.88"
                  stroke="#38BDF8"
                  strokeWidth="1.5"
                />
                <polygon
                  points="80,52 108,80 80,108 52,80"
                  fill="#38BDF8"
                  fillOpacity="0.18"
                  stroke="#F0F9FF"
                  strokeWidth="1.2"
                />
                <circle cx="80" cy="80" r="5" fill="#F0F9FF" className="animate-pulse" />
              </g>
            </svg>
          </div>

          {/* Layered Parallax Typography & CTA */}
          <p
            className={`splash-handle-in font-mono text-xs font-semibold tracking-[0.26em] text-[#38BDF8] ${wcClass}`}
            style={{
              transform: `translateY(${handleY.toFixed(1)}px)`,
              opacity: contentOpacity,
            }}
          >
            // {PROFILE.handle.toUpperCase()}
          </p>

          <h1
            className={`splash-title-in hud-type-display mt-2 font-display font-bold text-[var(--text-primary)] ${wcClass}`}
            style={{
              transform: `translateY(${titleY.toFixed(1)}px)`,
              opacity: contentOpacity,
            }}
          >
            {PROFILE.name.toUpperCase()}
          </h1>

          {/* Computed Telemetry Pills */}
          <div
            className="splash-cta-in mt-5 flex flex-wrap items-center justify-center gap-2 font-mono text-[11px] tabular-nums"
            style={{
              transform: `translateY(${ctaY.toFixed(1)}px)`,
              opacity: contentOpacity,
            }}
          >
            <span className="border border-white/[0.1] bg-[#0B1120]/80 px-2.5 py-1 text-[#94A3B8]">
              PROTOCOLS: <strong className="text-[#38BDF8]">0{TRACK_COUNT}</strong>
            </span>
            <span className="border border-white/[0.1] bg-[#0B1120]/80 px-2.5 py-1 text-[#94A3B8]">
              ACTIVE UNITS: <strong className="text-[#10B981]">{ACTIVE_UNIT_COUNT}</strong>
            </span>
            <span className="border border-white/[0.1] bg-[#0B1120]/80 px-2.5 py-1 text-[#94A3B8]">
              NMIT <span className="text-[#F0F9FF]">// 2029</span>
            </span>
          </div>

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
            className="splash-cta-in magnetic-btn mt-6 inline-flex min-h-[48px] items-center gap-2.5 border border-[#38BDF8]/70 bg-[#38BDF8]/15 px-7 py-3 font-mono text-xs font-semibold tracking-[0.2em] text-[#F0F9FF] shadow-[0_0_26px_rgba(56,189,248,0.22)] hover:border-[#38BDF8] hover:bg-[#38BDF8]/25 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            style={{
              transform: `translateY(${ctaY.toFixed(1)}px) translate(var(--mag-x, 0px), var(--mag-y, 0px))`,
              opacity: contentOpacity,
            }}
          >
            <span>[ ENTER ]</span>
            <ArrowDown className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
          </a>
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
