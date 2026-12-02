import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, ExternalLink, FolderGit2, Terminal } from 'lucide-react';
import {
  FLAVOR_META,
  FlavorMode,
  PROJECTS_BY_FLAVOR,
  ProjectUnit,
} from '../data/portfolioData';
import { isPlaceholderHref } from '../utils/links';

export type ContextMenuTarget =
  | { kind: 'deck'; mode: FlavorMode }
  | { kind: 'project'; mode: FlavorMode; project: ProjectUnit };

export interface CardContextMenuState {
  target: ContextMenuTarget;
  x: number;
  y: number;
  opener: HTMLElement | null;
}

interface CardContextMenuProps {
  menu: CardContextMenuState | null;
  onClose: () => void;
  onOpenTrack: (mode: FlavorMode) => void;
  onViewInCli: (mode: FlavorMode) => void;
}

export const CardContextMenu: React.FC<CardContextMenuProps> = ({
  menu,
  onClose,
  onOpenTrack,
  onViewInCli,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);
  const [copiedAction, setCopiedAction] = useState(false);
  const [coords, setCoords] = useState<{ left: number; top: number; origin: string }>({
    left: 0,
    top: 0,
    origin: '0px 0px',
  });

  const triggerClose = React.useCallback(
    (restoreFocus = true) => {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const opener = menu?.opener;
      if (reduced) {
        onClose();
        if (restoreFocus) opener?.focus();
        return;
      }
      setClosing(true);
      window.setTimeout(() => {
        setClosing(false);
        onClose();
        if (restoreFocus) opener?.focus();
      }, 100);
    },
    [menu, onClose]
  );

  useLayoutEffect(() => {
    if (!menu || !menuRef.current) return;
    const rect = menuRef.current.getBoundingClientRect();
    const pad = 8;
    const left = Math.min(Math.max(pad, menu.x), window.innerWidth - rect.width - pad);
    const top = Math.min(Math.max(pad, menu.y), window.innerHeight - rect.height - pad);
    const ox = Math.max(0, menu.x - left);
    const oy = Math.max(0, menu.y - top);
    setCoords({ left, top, origin: `${ox.toFixed(0)}px ${oy.toFixed(0)}px` });
  }, [menu]);

  useEffect(() => {
    if (!menu) return;
    setClosing(false);
    setCopiedAction(false);

    const focusTimer = window.setTimeout(() => {
      const firstItem = menuRef.current?.querySelector<HTMLButtonElement>(
        '[role="menuitem"]:not([disabled])'
      );
      firstItem?.focus();
    }, 10);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        triggerClose(true);
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const items = Array.from(
          menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([disabled])') ??
            []
        );
        if (items.length === 0) return;
        e.preventDefault();
        const currentIdx = items.indexOf(document.activeElement as HTMLButtonElement);
        const delta = e.key === 'ArrowDown' ? 1 : -1;
        const nextIdx =
          currentIdx === -1 ? 0 : (currentIdx + delta + items.length) % items.length;
        items[nextIdx]?.focus();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        triggerClose(false);
      }
    };

    const onScrollOrResize = () => {
      triggerClose(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [menu, triggerClose]);

  if (!menu) return null;

  const copyText = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedAction(true);
    window.setTimeout(() => triggerClose(true), 220);
  };

  let content: React.ReactNode = null;
  let ariaLabel = 'Card Actions Menu';

  if (menu.target.kind === 'deck') {
    const mode = menu.target.mode;
    const meta = FLAVOR_META[mode];
    const projects = PROJECTS_BY_FLAVOR[mode];
    ariaLabel = `${meta.label} track stats and actions`;

    const statusCounts = projects.reduce<Record<string, number>>((acc, p) => {
      acc[p.status] = (acc[p.status] || 0) + 1;
      return acc;
    }, {});

    const githubCount = projects.filter((p) =>
      p.links.some((l) => !isPlaceholderHref(l.href) && l.href.includes('github.com'))
    ).length;

    const liveCount = projects.filter((p) =>
      p.links.some((l) => !isPlaceholderHref(l.href) && !l.href.includes('github.com'))
    ).length;

    const tagCounts = new Map<string, number>();
    projects.forEach((p) =>
      p.tags.forEach((t) => tagCounts.set(t, (tagCounts.get(t) || 0) + 1))
    );
    const topTags = Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([tag]) => tag);

    const trackUrl = `${window.location.origin}${window.location.pathname}#${mode}`;

    content = (
      <>
        <div className="border-b border-[#1E3A5F] pb-2.5">
          <p className="font-mono text-[10px] font-semibold tracking-widest text-[#38BDF8]">
            {meta.code}
          </p>
          <p className="mt-0.5 font-display text-sm font-bold text-[#F0F9FF]">{meta.label}</p>
        </div>

        <div className="my-2.5 space-y-2 border-b border-[#1E3A5F] pb-2.5 font-mono text-[11px]">
          <div className="flex items-center justify-between text-[#94A3B8]">
            <span>TOTAL UNITS</span>
            <strong className="text-[#F0F9FF]">{projects.length}</strong>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(statusCounts).map(([status, count]) => (
              <span
                key={status}
                className="border border-[#1E3A5F] bg-[#0F172A] px-1.5 py-0.5 text-[10px] text-[#38BDF8]"
              >
                {status}: {count}
              </span>
            ))}
          </div>
          <div className="flex items-center justify-between text-[10px] text-[#8B9CB5]">
            <span>GITHUB LINKS: {githubCount}</span>
            <span>LIVE LINKS: {liveCount}</span>
          </div>
          <div className="flex flex-wrap gap-1 pt-0.5">
            {topTags.map((tag) => (
              <span
                key={tag}
                className="border border-[#1E3A5F]/80 bg-[#04070D] px-1.5 py-0.5 text-[10px] text-[#94A3B8]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              triggerClose(false);
              onOpenTrack(mode);
            }}
            className="flex min-h-[38px] w-full items-center gap-2 border border-transparent px-2.5 py-1.5 text-left font-mono text-xs text-[#F0F9FF] transition-colors hover:border-[#38BDF8]/50 hover:bg-[#38BDF8]/15 hover:text-[#38BDF8] focus:border-[#38BDF8] focus:bg-[#38BDF8]/15 focus:outline-none"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            <span>[ Open track ]</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => copyText(trackUrl)}
            className="flex min-h-[38px] w-full items-center gap-2 border border-transparent px-2.5 py-1.5 text-left font-mono text-xs text-[#F0F9FF] transition-colors hover:border-[#38BDF8]/50 hover:bg-[#38BDF8]/15 hover:text-[#38BDF8] focus:border-[#38BDF8] focus:bg-[#38BDF8]/15 focus:outline-none"
          >
            {copiedAction ? (
              <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            )}
            <span>{copiedAction ? '[ Copied link ]' : '[ Copy track link ]'}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              triggerClose(false);
              onViewInCli(mode);
            }}
            className="flex min-h-[38px] w-full items-center gap-2 border border-transparent px-2.5 py-1.5 text-left font-mono text-xs text-[#F0F9FF] transition-colors hover:border-[#38BDF8]/50 hover:bg-[#38BDF8]/15 hover:text-[#38BDF8] focus:border-[#38BDF8] focus:bg-[#38BDF8]/15 focus:outline-none"
          >
            <Terminal className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
            <span>[ View in CLI ]</span>
          </button>
        </div>
      </>
    );
  } else {
    const { project } = menu.target;
    ariaLabel = `${project.title} project actions`;
    const repoLink =
      project.links.find((l) => l.href.includes('github.com')) ?? project.links[0] ?? null;
    const isDisabled = !repoLink || isPlaceholderHref(repoLink.href);

    content = (
      <>
        <div className="border-b border-[#1E3A5F] pb-2.5">
          <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
            <span className="font-semibold text-[#38BDF8]">{project.unitCode}</span>
            <span className="border border-[#1E3A5F] bg-[#0F172A] px-1.5 py-0.5 text-[#10B981]">
              {project.status}
            </span>
          </div>
          <p className="mt-1 font-display text-xs font-bold leading-snug text-[#F0F9FF]">
            {project.title}
          </p>
          {(project.subtitle || project.metaNote) && (
            <p className="mt-0.5 font-mono text-[10px] text-[#8B9CB5]">
              {project.subtitle ?? project.metaNote}
            </p>
          )}
        </div>

        <div className="my-2.5 flex flex-wrap gap-1 border-b border-[#1E3A5F] pb-2.5 font-mono">
          {project.tags.slice(0, 5).map((tag) => (
            <span
              key={tag}
              className="border border-[#1E3A5F]/80 bg-[#04070D] px-1.5 py-0.5 text-[10px] text-[#94A3B8]"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex flex-col gap-1">
          <button
            type="button"
            role="menuitem"
            disabled={isDisabled}
            aria-disabled={isDisabled}
            title={isDisabled ? 'Repository link coming soon' : repoLink.href}
            onClick={() => {
              if (isDisabled || !repoLink) return;
              window.open(repoLink.href, '_blank', 'noopener,noreferrer');
              triggerClose(true);
            }}
            className={`flex min-h-[38px] w-full items-center gap-2 border border-transparent px-2.5 py-1.5 text-left font-mono text-xs transition-colors focus:outline-none ${
              isDisabled
                ? 'cursor-not-allowed text-[#8B9CB5] opacity-60'
                : 'text-[#F0F9FF] hover:border-[#38BDF8]/50 hover:bg-[#38BDF8]/15 hover:text-[#38BDF8] focus:border-[#38BDF8] focus:bg-[#38BDF8]/15'
            }`}
          >
            <FolderGit2 className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            <span>{isDisabled ? '[ Open repo · Coming soon ]' : '[ Open repo ]'}</span>
          </button>

          <button
            type="button"
            role="menuitem"
            disabled={isDisabled}
            aria-disabled={isDisabled}
            title={isDisabled ? 'Repository link coming soon' : 'Copy repository URL'}
            onClick={() => {
              if (isDisabled || !repoLink) return;
              copyText(repoLink.href);
            }}
            className={`flex min-h-[38px] w-full items-center gap-2 border border-transparent px-2.5 py-1.5 text-left font-mono text-xs transition-colors focus:outline-none ${
              isDisabled
                ? 'cursor-not-allowed text-[#8B9CB5] opacity-60'
                : 'text-[#F0F9FF] hover:border-[#38BDF8]/50 hover:bg-[#38BDF8]/15 hover:text-[#38BDF8] focus:border-[#38BDF8] focus:bg-[#38BDF8]/15'
            }`}
          >
            {copiedAction ? (
              <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            )}
            <span>
              {isDisabled
                ? '[ Copy repo link · Coming soon ]'
                : copiedAction
                ? '[ Copied repo link ]'
                : '[ Copy repo link ]'}
            </span>
          </button>
        </div>
      </>
    );
  }

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      aria-label={ariaLabel}
      style={{
        left: `${coords.left}px`,
        top: `${coords.top}px`,
        transformOrigin: coords.origin,
      }}
      className={`hud-reticle fixed z-50 w-72 border border-[#38BDF8]/70 bg-[#0B1120]/95 p-3 shadow-[0_18px_48px_rgba(4,7,13,0.85)] backdrop-blur-md ${
        closing ? 'ctx-menu-close' : 'ctx-menu-open'
      }`}
    >
      {content}
    </div>,
    document.body
  );
};
