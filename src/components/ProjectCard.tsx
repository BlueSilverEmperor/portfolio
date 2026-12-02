import React, { useEffect, useRef, useState } from 'react';
import { FlavorMode, ProjectUnit } from '../data/portfolioData';
import { ContextMenuTarget } from './CardContextMenu';
import { isPlaceholderHref } from '../utils/links';

interface ProjectCardProps {
  project: ProjectUnit;
  mode: FlavorMode;
  index: number;
  onOpenContextMenu?: (
    target: ContextMenuTarget,
    x: number,
    y: number,
    opener: HTMLElement | null
  ) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  mode,
  index,
  onOpenContextMenu,
}) => {
  const longPressTimerRef = useRef<number | null>(null);
  const pressStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const [isPressing, setIsPressing] = useState(false);
  const [pressNotice, setPressNotice] = useState<string | null>(null);

  const deployedLink =
    project.links.find((l) => l.variant === 'primary' && !isPlaceholderHref(l.href)) ??
    project.links.find((l) => !isPlaceholderHref(l.href)) ??
    null;

  const clearLongPress = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    pressStartPosRef.current = null;
    setIsPressing(false);
  };

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current) {
        window.clearTimeout(longPressTimerRef.current);
      }
    };
  }, []);
  const statusStyles =
    project.status === 'FINALIST' || project.status === 'STAGING'
      ? 'border-[var(--accent-secondary)]/50 bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]'
      : 'border-[var(--accent-primary)]/50 bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]';

  const shouldPulse = project.status === 'ACTIVE' || project.status === 'FINALIST';
  const maxVisibleTags = 4;
  const visibleTags = project.tags.slice(0, maxVisibleTags);
  const hiddenTags = project.tags.slice(maxVisibleTags);

  return (
    <article
      tabIndex={0}
      onContextMenu={(e) => {
        e.preventDefault();
        onOpenContextMenu?.(
          { kind: 'project', mode, project },
          e.clientX,
          e.clientY,
          e.currentTarget
        );
      }}
      onKeyDown={(e) => {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault();
          const r = e.currentTarget.getBoundingClientRect();
          onOpenContextMenu?.(
            { kind: 'project', mode, project },
            r.left + r.width / 2,
            r.top + r.height / 2,
            e.currentTarget
          );
        }
      }}
      onPointerDown={(e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if ((e.target as HTMLElement | null)?.closest('a, button')) return;
        pressStartPosRef.current = { x: e.clientX, y: e.clientY };
        setIsPressing(true);
        longPressTimerRef.current = window.setTimeout(() => {
          clearLongPress();
          if (deployedLink) {
            const win = window.open(deployedLink.href, '_blank', 'noopener,noreferrer');
            if (!win) {
              window.location.assign(deployedLink.href);
            }
          } else {
            setPressNotice('Deployed link coming soon');
            window.setTimeout(() => setPressNotice(null), 1800);
          }
        }, 500);
      }}
      onPointerMove={(e) => {
        const start = pressStartPosRef.current;
        if (!start) return;
        if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) {
          clearLongPress();
        }
      }}
      onPointerUp={clearLongPress}
      onPointerCancel={clearLongPress}
      onMouseMove={(e) => {
        if (
          window.matchMedia('(pointer: coarse)').matches ||
          window.matchMedia('(prefers-reduced-motion: reduce)').matches
        )
          return;
        const r = e.currentTarget.getBoundingClientRect();
        const px = ((e.clientX - r.left) / r.width) * 100;
        const py = ((e.clientY - r.top) / r.height) * 100;
        e.currentTarget.style.setProperty('--px', `${px.toFixed(1)}%`);
        e.currentTarget.style.setProperty('--py', `${py.toFixed(1)}%`);
      }}
      onMouseLeave={(e) => {
        clearLongPress();
        e.currentTarget.style.removeProperty('--px');
        e.currentTarget.style.removeProperty('--py');
      }}
      className="hud-card hud-reticle hud-card-interactive animate-hud-enter group/card flex h-full flex-col justify-between overflow-hidden p-5 sm:p-6"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      {/* Long-press charge hairline */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] origin-left bg-[var(--accent-primary)] transition-transform duration-500 ease-linear"
        style={{ transform: `scaleX(${isPressing ? 1 : 0})` }}
        aria-hidden="true"
      />
      {pressNotice && (
        <div
          role="status"
          className="pointer-events-none absolute right-3 top-3 z-30 border border-[var(--accent-secondary)]/60 bg-[var(--bg-canvas)]/95 px-2.5 py-1 font-mono text-[10px] tracking-wider text-[var(--accent-secondary)]"
        >
          {pressNotice}
        </div>
      )}
      <div
        className="project-card-spotlight pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-200 group-hover/card:opacity-100"
        aria-hidden="true"
      />
      <div className="relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold tracking-wider text-[var(--accent-primary)]">
            {project.unitCode}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-widest ${statusStyles} ${
              shouldPulse ? 'status-pulse' : ''
            }`}
          >
            {shouldPulse && (
              <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            )}
            <span>{project.status}</span>
          </span>
        </div>

        <h3 className="mt-3 font-display text-lg font-bold leading-snug tracking-tight text-[var(--text-primary)] sm:text-xl">
          {project.title}
        </h3>

        {project.subtitle && (
          <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">{project.subtitle}</p>
        )}

        <p
          className="hud-type-body mt-3 line-clamp-3 max-w-[65ch] text-[var(--text-secondary)]"
          title={project.summary}
        >
          {project.summary}
        </p>

        {project.metaNote && (
          <p className="mt-3 border-l-2 border-[var(--accent-secondary)] bg-[var(--bg-card-elevated)] px-3 py-2 text-xs leading-relaxed text-[var(--text-primary)]">
            {project.metaNote}
          </p>
        )}
      </div>

      <div className="relative z-10 mt-5 border-t border-[var(--border-hud)] pt-4">
        <div className="flex flex-wrap gap-1.5">
          {visibleTags.map((tag) => (
            <span
              key={tag}
              className="tag-chip border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
            >
              {tag}
            </span>
          ))}
          {hiddenTags.length > 0 && (
            <span
              title={hiddenTags.join(', ')}
              className="border border-[var(--border-hud)]/80 bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]"
            >
              +{hiddenTags.length}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
