import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { FlavorMode } from '../data/portfolioData';
import { ContextMenuTarget } from './CardContextMenu';
import { PortalCardArt } from './PortalCardArt';

interface PortalGatewayProps {
  onSelectProtocol: (mode: FlavorMode) => void;
  lockingMode?: FlavorMode | null;
  onOpenContextMenu?: (
    target: ContextMenuTarget,
    x: number,
    y: number,
    opener: HTMLElement | null
  ) => void;
}

interface GatewayProtocolCard {
  mode: FlavorMode;
  keyHint: string;
  protocolLabel: string;
  topBadge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  imageSrc?: string;
  svgVariant?: 'kernel' | 'asura' | 'spatial';
  imageAlt: string;
  accentColor: string;
  secondaryAccent: string;
  isCenterStaging?: boolean;
}

const DECK_CARDS: GatewayProtocolCard[] = [
  {
    mode: 'kernel',
    keyHint: '1',
    protocolLabel: 'PROTOCOL 01',
    topBadge: '[1]',
    title: '01 // KERNEL & RESEARCH',
    subtitle: '5 RESEARCH & LOW-LEVEL UNITS',
    ctaLabel: '[ INITIALIZE RESEARCH ]',
    svgVariant: 'kernel',
    imageAlt: 'Kernel & Research Holographic Microchip Mecha-HUD Card',
    accentColor: '#818CF8',
    secondaryAccent: '#38BDF8',
  },
  {
    mode: 'cybersec',
    keyHint: '2',
    protocolLabel: 'PROTOCOL 02',
    topBadge: '[2]',
    title: '02 // CYBERSEC & OPS',
    subtitle: '5 SECURITY & DEFENSE UNITS',
    ctaLabel: '[ INITIALIZE CYBERSEC ]',
    imageSrc: '/assets/card-cybersec.png',
    imageAlt: 'Cybersec & Ops Holographic Shield Mecha-HUD Card',
    accentColor: '#10B981',
    secondaryAccent: '#38BDF8',
  },
  {
    mode: 'asura',
    keyHint: '3',
    protocolLabel: 'PROTOCOL 03',
    topBadge: 'STAGING // DUMMY MODULE',
    title: '03 // ASURA SYSTEMS',
    subtitle: 'AUTONOMOUS CYBERNETIC ARCHITECTURE',
    ctaLabel: '[ PREVIEW ASURA // DUMMY ]',
    svgVariant: 'asura',
    imageAlt: 'Asura Systems Sovereign Crown-Sigil Mecha-HUD Card',
    accentColor: '#F43F5E',
    secondaryAccent: '#38BDF8',
    isCenterStaging: true,
  },
  {
    mode: 'fullstack',
    keyHint: '4',
    protocolLabel: 'PROTOCOL 04',
    topBadge: '[4]',
    title: '04 // FULL-STACK DEV',
    subtitle: '6 WEB & APP UNITS',
    ctaLabel: '[ INITIALIZE FULL-STACK ]',
    imageSrc: '/assets/card-fullstack.png',
    imageAlt: 'Full-Stack Dev Holographic Database Mecha-HUD Card',
    accentColor: '#06B6D4',
    secondaryAccent: '#0EA5E9',
  },
  {
    mode: 'spatial',
    keyHint: '5',
    protocolLabel: 'PROTOCOL 05',
    topBadge: '[5]',
    title: '05 // 3D & SIMULATION',
    subtitle: '4 SPATIAL & SIMULATION UNITS',
    ctaLabel: '[ INITIALIZE 3D LAB ]',
    svgVariant: 'spatial',
    imageAlt: '3D & Simulation Holographic Polyhedron Mecha-HUD Card',
    accentColor: '#2DD4BF',
    secondaryAccent: '#38BDF8',
  },
];

const DECK_GEOMETRY = [
  { desktopDeg: -12, desktopY: 34, tabletDeg: -8, tabletY: 20 },
  { desktopDeg: -6, desktopY: 10, tabletDeg: -4, tabletY: 6 },
  { desktopDeg: 0, desktopY: -4, tabletDeg: 0, tabletY: -2 },
  { desktopDeg: 6, desktopY: 10, tabletDeg: 4, tabletY: 6 },
  { desktopDeg: 12, desktopY: 34, tabletDeg: 8, tabletY: 20 },
];

export const PortalGateway: React.FC<PortalGatewayProps> = ({
  onSelectProtocol,
  lockingMode = null,
  onOpenContextMenu,
}) => {
  const deckRef = useRef<HTMLElement>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressFiredRef = useRef(false);
  const touchStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const [deckProgress, setDeckProgress] = useState<number>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return 1;
    }
    return 0;
  });
  const [isDeckOnScreen, setIsDeckOnScreen] = useState(false);
  const deckInView = deckProgress >= 0.96;

  useEffect(() => {
    const el = deckRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsDeckOnScreen(true);
      return;
    }
    const visObserver = new IntersectionObserver(
      ([entry]) => {
        setIsDeckOnScreen(entry.isIntersecting);
      },
      { threshold: 0 }
    );
    visObserver.observe(el);
    return () => visObserver.disconnect();
  }, []);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDeckProgress(1);
      return;
    }

    let isIntersecting = false;
    let snapped = false;

    const updateProgress = () => {
      if (snapped) return;
      const el = deckRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const startY = window.innerHeight * 0.95;
      const endY = window.innerHeight * 0.42;
      const raw = (startY - rect.top) / Math.max(startY - endY, 1);
      const clamped = Math.min(Math.max(raw, 0), 1);
      if (clamped >= 0.96) {
        snapped = true;
        setDeckProgress(1);
        window.removeEventListener('scroll', onScroll);
        observer?.disconnect();
      } else if (isIntersecting || clamped > 0) {
        setDeckProgress(clamped);
      }
    };

    const onScroll = () => {
      if (!snapped && isIntersecting) {
        updateProgress();
      }
    };

    const el = deckRef.current;
    const observer =
      el && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isIntersecting = entry.isIntersecting;
              if (isIntersecting) {
                updateProgress();
              }
            },
            { threshold: 0 }
          )
        : null;

    if (el && observer) observer.observe(el);
    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '1') onSelectProtocol('kernel');
      else if (e.key === '2') onSelectProtocol('cybersec');
      else if (e.key === '3') onSelectProtocol('asura');
      else if (e.key === '4') onSelectProtocol('fullstack');
      else if (e.key === '5') onSelectProtocol('spatial');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onSelectProtocol]);

  const handleSelect = (mode: FlavorMode, cardEl?: HTMLElement | null) => {
    if (cardEl && deckRef.current) {
      const deckRect = deckRef.current.getBoundingClientRect();
      const cardRect = cardEl.getBoundingClientRect();
      const dx = deckRect.left + deckRect.width / 2 - (cardRect.left + cardRect.width / 2);
      cardEl.style.setProperty('--dock-x', `${dx.toFixed(1)}px`);
    }
    onSelectProtocol(mode);
  };

  const handleCardKeyDown = (e: React.KeyboardEvent<HTMLElement>, idx: number, mode: FlavorMode) => {
    if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
      e.preventDefault();
      const r = e.currentTarget.getBoundingClientRect();
      onOpenContextMenu?.(
        { kind: 'deck', mode },
        r.left + r.width / 2,
        r.top + r.height / 2,
        e.currentTarget
      );
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleSelect(mode, e.currentTarget);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = DECK_CARDS[(idx + 1) % DECK_CARDS.length];
      document.querySelector<HTMLElement>(`[data-gateway-card="${next.mode}"]`)?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = DECK_CARDS[(idx - 1 + DECK_CARDS.length) % DECK_CARDS.length];
      document.querySelector<HTMLElement>(`[data-gateway-card="${prev.mode}"]`)?.focus();
    }
  };

  const arcTicks = Array.from({ length: 25 }, (_, i) => {
    const angleDeg = -168 + (i / 24) * 156;
    const rad = (angleDeg * Math.PI) / 180;
    const cx = 620;
    const cy = 510;
    const rInner = i % 6 === 0 ? 480 : 488;
    const rOuter = 498;
    return {
      x1: cx + rInner * Math.cos(rad),
      y1: cy + rInner * Math.sin(rad),
      x2: cx + rOuter * Math.cos(rad),
      y2: cy + rOuter * Math.sin(rad),
      major: i % 6 === 0,
    };
  });

  return (
    <section
      ref={deckRef}
      id="project-deck"
      aria-labelledby="deck-heading"
      data-deck-offscreen={isDeckOnScreen ? 'false' : 'true'}
      style={{ '--deck-progress': deckProgress.toFixed(3) } as React.CSSProperties}
      className={`relative mt-8 flex flex-col items-center justify-center py-4 sm:mt-10 ${
        deckInView ? 'is-deck-visible' : ''
      }`}
    >
      {/* Semicircular HUD Radar / Orbital Arc SVG */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-2 top-6 hidden items-center justify-center overflow-hidden md:flex"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1240 530"
          className="h-auto w-[98%] max-w-[1200px] opacity-70"
          fill="none"
        >
          <path
            d="M 70 510 A 550 550 0 0 1 1170 510"
            stroke="rgba(56, 189, 248, 0.14)"
            strokeWidth="1"
            strokeDasharray="4 8"
          />
          <path
            d="M 122 510 A 498 498 0 0 1 1118 510"
            stroke="rgba(56, 189, 248, 0.25)"
            strokeWidth="1"
            className="deck-arc-line"
          />
          <path
            d="M 220 510 A 400 400 0 0 1 1020 510"
            stroke="rgba(244, 63, 94, 0.16)"
            strokeWidth="1"
          />
          {arcTicks.map((t, idx) => (
            <line
              key={idx}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={t.major ? 'rgba(56, 189, 248, 0.5)' : 'rgba(56, 189, 248, 0.22)'}
              strokeWidth={t.major ? '1.5' : '1'}
            />
          ))}
        </svg>
      </div>

      <div className="relative z-10 mb-8 text-center sm:mb-12">
        <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#38BDF8]">
          SELECT PROJECT DECK // 05 SPECIALIZED ARCHIVES
        </p>
        <h2
          id="deck-heading"
          className="hud-type-h2 mt-1 font-display font-bold text-[var(--text-primary)]"
        >
          SELECT SYSTEM PROTOCOL
        </h2>
      </div>

      <div
        className={`gateway-grid relative z-10 mx-auto grid w-full max-w-7xl grid-cols-2 place-items-center gap-3 sm:gap-4 md:flex md:items-center md:justify-center md:gap-2.5 lg:gap-4 xl:gap-5 ${
          deckInView ? 'is-deck-visible' : ''
        }`}
      >
        {DECK_CARDS.map((card, idx) => {
          const geom = DECK_GEOMETRY[idx];
          const stackOffsetPx = (2 - idx) * 60;
          const cardStyle = {
            '--arc-rotate-desktop': `${geom.desktopDeg}deg`,
            '--arc-y-desktop': `${geom.desktopY}px`,
            '--arc-rotate-tablet': `${geom.tabletDeg}deg`,
            '--arc-y-tablet': `${geom.tabletY}px`,
            '--deck-stack-x': `${stackOffsetPx}px`,
            '--card-glow': `${card.accentColor}55`,
            transitionDelay: deckInView ? `${idx * 45}ms` : '0ms',
          } as React.CSSProperties;

          return (
            <div
              key={card.mode}
              className={`arc-float-${idx} w-full ${card.isCenterStaging
                ? 'order-first col-span-2 max-w-[235px] sm:max-w-[255px] md:order-none md:w-[148px] lg:w-[208px] xl:w-[232px]'
                : 'max-w-[178px] sm:max-w-[220px] md:w-[140px] lg:w-[196px] xl:w-[218px]'
                }`}
            >
              <div
                role="button"
                tabIndex={0}
                data-gateway-card={card.mode}
                style={cardStyle}
                onClick={(e) => {
                  if (longPressFiredRef.current) {
                    longPressFiredRef.current = false;
                    return;
                  }
                  handleSelect(card.mode, e.currentTarget);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  onOpenContextMenu?.(
                    { kind: 'deck', mode: card.mode },
                    e.clientX,
                    e.clientY,
                    e.currentTarget
                  );
                }}
                onTouchStart={(e) => {
                  const touch = e.touches[0];
                  if (!touch) return;
                  longPressFiredRef.current = false;
                  touchStartPosRef.current = { x: touch.clientX, y: touch.clientY };
                  const targetEl = e.currentTarget;
                  longPressTimerRef.current = window.setTimeout(() => {
                    longPressFiredRef.current = true;
                    onOpenContextMenu?.(
                      { kind: 'deck', mode: card.mode },
                      touch.clientX,
                      touch.clientY,
                      targetEl
                    );
                  }, 500);
                }}
                onTouchMove={(e) => {
                  const touch = e.touches[0];
                  const start = touchStartPosRef.current;
                  if (!touch || !start) return;
                  if (Math.hypot(touch.clientX - start.x, touch.clientY - start.y) > 10) {
                    if (longPressTimerRef.current) {
                      window.clearTimeout(longPressTimerRef.current);
                      longPressTimerRef.current = null;
                    }
                  }
                }}
                onTouchEnd={() => {
                  if (longPressTimerRef.current) {
                    window.clearTimeout(longPressTimerRef.current);
                    longPressTimerRef.current = null;
                  }
                }}
                onTouchCancel={() => {
                  if (longPressTimerRef.current) {
                    window.clearTimeout(longPressTimerRef.current);
                    longPressTimerRef.current = null;
                  }
                }}
                onKeyDown={(e) => handleCardKeyDown(e, idx, card.mode)}
                onMouseMove={(e) => {
                  if (
                    window.matchMedia('(pointer: coarse)').matches ||
                    window.matchMedia('(prefers-reduced-motion: reduce)').matches
                  )
                    return;
                  const r = e.currentTarget.getBoundingClientRect();
                  const nx = (e.clientX - r.left) / r.width - 0.5;
                  const ny = (e.clientY - r.top) / r.height - 0.5;
                  const mx = ((e.clientX - r.left) / r.width) * 100;
                  const my = ((e.clientY - r.top) / r.height) * 100;
                  e.currentTarget.style.setProperty('--tilt-x', `${(-ny * 8).toFixed(2)}deg`);
                  e.currentTarget.style.setProperty('--tilt-y', `${(nx * 8).toFixed(2)}deg`);
                  e.currentTarget.style.setProperty('--mx', `${mx.toFixed(1)}%`);
                  e.currentTarget.style.setProperty('--my', `${my.toFixed(1)}%`);
                  e.currentTarget.style.setProperty('--emblem-x', `${(-nx * 10).toFixed(1)}px`);
                  e.currentTarget.style.setProperty('--emblem-y', `${(-ny * 10).toFixed(1)}px`);
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.removeProperty('--tilt-x');
                  e.currentTarget.style.removeProperty('--tilt-y');
                  e.currentTarget.style.removeProperty('--mx');
                  e.currentTarget.style.removeProperty('--my');
                  e.currentTarget.style.removeProperty('--emblem-x');
                  e.currentTarget.style.removeProperty('--emblem-y');
                }}
                aria-label={`Initialize ${card.protocolLabel}: ${card.title}`}
                className={`arc-card group relative aspect-[3/4] w-full cursor-pointer overflow-hidden border bg-[#0B1120] hover:border-[#38BDF8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${card.isCenterStaging
                  ? 'border-[#F43F5E]/60 shadow-[0_0_24px_rgba(244,63,94,0.18)]'
                  : 'border-[#1E3A5F]'
                  } ${
                    lockingMode === card.mode
                      ? 'is-locked-on'
                      : lockingMode
                      ? 'is-locked-out'
                      : ''
                  }`}
              >
                <div className="deck-card-emblem h-full w-full">
                  {card.imageSrc ? (
                    <img
                      src={card.imageSrc}
                      alt={card.imageAlt}
                      className="h-full w-full object-cover object-center"
                    />
                  ) : (
                    <PortalCardArt variant={card.svgVariant ?? 'kernel'} />
                  )}
                </div>

                {/* Pointer-follow accent edge spotlight */}
                <div
                  className="deck-card-spotlight pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                  aria-hidden="true"
                />

                {/* 1px Corner Reticles */}
                <span
                  className="pointer-events-none absolute left-1.5 top-1.5 z-20 h-2.5 w-2.5 border-l border-t"
                  style={{ borderColor: card.accentColor }}
                  aria-hidden="true"
                />
                <span
                  className="pointer-events-none absolute bottom-1.5 right-1.5 z-20 h-2.5 w-2.5 border-b border-r"
                  style={{ borderColor: card.secondaryAccent }}
                  aria-hidden="true"
                />

                {/* Top Tag */}
                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-1 bg-gradient-to-b from-[#04070D]/90 via-[#04070D]/45 to-transparent p-2.5 sm:p-3">
                  <span
                    className="font-mono text-[9px] font-semibold tracking-wider sm:text-[10px]"
                    style={{ color: card.accentColor }}
                  >
                    {card.protocolLabel}
                  </span>
                  <span
                    className={`border px-1.5 py-0.5 font-mono text-[8px] font-semibold tracking-wider sm:text-[9px] ${card.isCenterStaging
                      ? 'border-[#F43F5E]/60 bg-[#F43F5E]/15 text-[#FDA4AF]'
                      : 'border-[#1E3A5F] bg-[#04070D]/85 text-slate-300'
                      }`}
                  >
                    {card.topBadge}
                  </span>
                </div>

                {/* Bottom Dark Gradient Scrim + Overlay HUD */}
                <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#04070D] via-[#04070D]/92 to-transparent p-2.5 pt-10 sm:p-3.5 sm:pt-12">
                  <h3 className="font-display text-xs font-bold tracking-wide text-[#F0F9FF] sm:text-sm">
                    {card.title}
                  </h3>
                  <p className="mt-0.5 truncate font-mono text-[9px] tracking-wider text-slate-300 sm:text-[10px]">
                    {card.subtitle}
                  </p>

                  <div
                    className={`mt-2 flex items-center justify-between border px-2 py-1.5 font-mono text-[9px] font-semibold tracking-wider text-[#F0F9FF] transition-colors duration-200 sm:mt-2.5 sm:px-2.5 sm:py-2 sm:text-[10px] ${card.isCenterStaging
                      ? 'border-[#F43F5E]/60 bg-[#F43F5E]/15 shadow-[0_0_16px_rgba(244,63,94,0.2)] group-hover:border-[#38BDF8] group-hover:bg-[#38BDF8]/25'
                      : 'border-[#38BDF8]/50 bg-[#38BDF8]/15 shadow-[0_0_16px_rgba(56,189,248,0.2)] group-hover:border-[#38BDF8] group-hover:bg-[#38BDF8]/25'
                      }`}
                  >
                    <span className="truncate text-[#38BDF8] group-hover:text-white">
                      {card.ctaLabel}
                    </span>
                    <ArrowRight
                      className="h-3 w-3 shrink-0 text-[#38BDF8] transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Centered Arc Telemetry Readout */}
      <div className="relative z-10 mt-8 sm:mt-11">
        <span className="border border-[#1E3A5F] bg-[#0B1120]/90 px-4 py-1.5 font-mono text-[10px] tracking-widest text-[#38BDF8] sm:text-[11px]">
          [ SELECT PROJECT DECK // 05 UNITS REGISTERED (01 STAGING) ]
        </span>
      </div>

      <p className="fine-pointer-only relative z-10 mt-6 text-center font-mono text-[11px] tracking-wider text-[var(--text-muted)]">
        right-click a card for stats
      </p>
    </section>
  );
};
