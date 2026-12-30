import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Cpu, Globe, Layers, Orbit, Shield, Terminal, User, X } from 'lucide-react';
import {
  FLAVOR_META,
  FlavorMode,
  getPortfolioCounts,
  MISSION_LOGS,
  PROFILE,
  PROJECTS_BY_FLAVOR,
} from '../data/portfolioData';

const COUNTS = getPortfolioCounts();

interface MissionControlOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpSection: (sectionId: 'splash' | 'operator' | 'project-deck' | 'mission-logs') => void;
  onSelectTrack: (mode: FlavorMode) => void;
  onOpenCli: () => void;
}

export const MissionControlOverlay: React.FC<MissionControlOverlayProps> = ({
  isOpen,
  onClose,
  onJumpSection,
  onSelectTrack,
  onOpenCli,
}) => {
  const [closing, setClosing] = useState(false);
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
      }, 190);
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
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        requestClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [isOpen, requestClose]);

  if (!isOpen && !closing) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mission Control 4-Side Overview"
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#02050B]/70 p-4 backdrop-blur-xl md:overflow-hidden md:p-6 ${
        closing ? 'mc-backdrop-close' : 'mc-backdrop-open'
      }`}
      onClick={() => requestClose()}
    >
      {/* TOP SIDE: Operator Identity & Overview Controls */}
      <div
        className="mc-from-top mc-space-card mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-3 border border-[#38BDF8]/40 bg-[#0B1120]/90 px-4 py-3 shadow-[0_18px_48px_rgba(0,0,0,0.65)] backdrop-blur-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center border border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#38BDF8]">
            <User className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="font-mono text-[10px] tracking-widest text-[#38BDF8]">
              MISSION CONTROL // 01 OPERATOR
            </p>
            <p className="font-display text-sm font-bold text-[#F0F9FF]">
              {PROFILE.name} ·{' '}
              <span className="font-mono text-xs font-normal text-[#94A3B8]">
                {COUNTS.totalUnits} Total · {COUNTS.deployedUnits} Deployed · {COUNTS.activeUnits} Active
              </span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => requestClose(() => onJumpSection('operator'))}
            className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#1E3A5F] bg-[#0F172A] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#F0F9FF] transition-colors hover:border-[#38BDF8] hover:text-[#38BDF8] active:scale-[0.97]"
          >
            <span>OPERATOR DOSSIER</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => requestClose()}
            aria-label="Exit Mission Control"
            className="inline-flex h-[38px] w-[38px] items-center justify-center border border-[#1E3A5F] bg-[#0F172A] text-[#94A3B8] transition-colors hover:border-[#F43F5E] hover:text-[#F43F5E] active:scale-[0.97]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* MIDDLE ROW: LEFT SIDE + CENTER MINIMISED LANDING TARGET + RIGHT SIDE */}
      <div className="my-4 grid w-full grid-cols-1 items-center gap-4 md:my-0 md:grid-cols-12">
        {/* LEFT SIDE: Kernel & Cybersec Tracks */}
        <div
          className="mc-from-left mc-space-card flex flex-col gap-2.5 border border-[#38BDF8]/35 bg-[#0B1120]/90 p-4 shadow-[0_18px_48px_rgba(0,0,0,0.65)] backdrop-blur-md md:col-span-3"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="font-mono text-[10px] font-semibold tracking-widest text-[#38BDF8]">
            SYSTEMS &amp; DEFENSE // 01–02
          </p>
          {(['kernel', 'cybersec'] as FlavorMode[]).map((mode) => {
            const meta = FLAVOR_META[mode];
            const count = PROJECTS_BY_FLAVOR[mode].length;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => requestClose(() => onSelectTrack(mode))}
                className="flex min-h-[48px] items-center justify-between border border-[#1E3A5F] bg-[#0F172A] px-3 py-2 text-left transition-colors hover:border-[#38BDF8] active:scale-[0.98]"
              >
                <span className="flex items-center gap-2 font-mono text-xs font-semibold text-[#F0F9FF]">
                  {mode === 'kernel' ? (
                    <Cpu className="h-3.5 w-3.5 text-[#818CF8]" aria-hidden="true" />
                  ) : (
                    <Shield className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                  )}
                  <span>{meta.label}</span>
                </span>
                <span className="font-mono text-[10px] tabular-nums text-[#8B9CB5]">
                  0{count} UNITS
                </span>
              </button>
            );
          })}
        </div>

        {/* CENTER: Click-to-Restore Window Frame over the Minimised Landing Page */}
        <div className="flex flex-col items-center justify-center md:col-span-6">
          <button
            type="button"
            onClick={() => requestClose()}
            className="group relative flex h-44 w-full max-w-md flex-col items-center justify-center rounded-2xl border border-[#38BDF8]/40 bg-transparent px-4 text-center transition-all duration-200 hover:border-[#38BDF8] hover:bg-[#38BDF8]/[0.04] md:h-64"
            aria-label="Restore Landing Page"
          >
            <span className="rounded-full border border-[#38BDF8]/60 bg-[#04070D]/90 px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-widest text-[#38BDF8] shadow-[0_0_24px_rgba(56,189,248,0.25)] transition-transform group-hover:scale-105">
              PORTFOLIO // SPACE 00 — CLICK TO RESTORE
            </span>
            <span className="mt-2 font-mono text-[10px] text-[#8B9CB5]">
              OR PRESS ESC
            </span>
          </button>
        </div>

        {/* RIGHT SIDE: Full-Stack, 3D & Asura Tracks */}
        <div
          className="mc-from-right mc-space-card flex flex-col gap-2.5 border border-[#38BDF8]/35 bg-[#0B1120]/90 p-4 shadow-[0_18px_48px_rgba(0,0,0,0.65)] backdrop-blur-md md:col-span-3"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="font-mono text-[10px] font-semibold tracking-widest text-[#2DD4BF]">
            APPS, 3D &amp; STAGING // 03–05
          </p>
          {(['fullstack', 'spatial', 'asura'] as FlavorMode[]).map((mode) => {
            const meta = FLAVOR_META[mode];
            const count = PROJECTS_BY_FLAVOR[mode].length;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => requestClose(() => onSelectTrack(mode))}
                className="flex min-h-[44px] items-center justify-between border border-[#1E3A5F] bg-[#0F172A] px-3 py-2 text-left transition-colors hover:border-[#38BDF8] active:scale-[0.98]"
              >
                <span className="flex items-center gap-2 font-mono text-xs font-semibold text-[#F0F9FF]">
                  {mode === 'fullstack' ? (
                    <Globe className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
                  ) : mode === 'spatial' ? (
                    <Orbit className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
                  ) : (
                    <Layers className="h-3.5 w-3.5 text-[#F43F5E]" aria-hidden="true" />
                  )}
                  <span>{meta.label}</span>
                </span>
                <span className="font-mono text-[10px] tabular-nums text-[#8B9CB5]">
                  0{count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* BOTTOM SIDE: Deck, Mission Logs & CLI Quick Actions */}
      <div
        className="mc-from-bottom mc-space-card mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-2 border border-[#38BDF8]/40 bg-[#0B1120]/90 px-4 py-3 shadow-[0_18px_48px_rgba(0,0,0,0.65)] backdrop-blur-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => requestClose(() => onJumpSection('project-deck'))}
            className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#1E3A5F] bg-[#0F172A] px-3 py-1.5 font-mono text-xs font-semibold text-[#F0F9FF] transition-colors hover:border-[#38BDF8] hover:text-[#38BDF8] active:scale-[0.97]"
          >
            <span>05 PROTOCOL DECK</span>
          </button>
          <button
            type="button"
            onClick={() => requestClose(() => onJumpSection('mission-logs'))}
            className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#1E3A5F] bg-[#0F172A] px-3 py-1.5 font-mono text-xs font-semibold text-[#F0F9FF] transition-colors hover:border-[#10B981] hover:text-[#10B981] active:scale-[0.97]"
          >
            <span>MISSION LOGS ({MISSION_LOGS.length})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => requestClose(() => onOpenCli())}
          className="inline-flex min-h-[40px] items-center gap-2 border border-[#38BDF8]/60 bg-[#38BDF8]/15 px-3.5 py-1.5 font-mono text-xs font-semibold text-[#38BDF8] transition-colors hover:bg-[#38BDF8]/25 hover:text-white active:scale-[0.97]"
        >
          <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>[ &gt;_ LAUNCH CLI ]</span>
        </button>
      </div>
    </div>
  );
};
