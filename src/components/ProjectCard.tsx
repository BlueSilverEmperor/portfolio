import React from 'react';
import { ExternalLink, Github } from 'lucide-react';
import { FlavorMode, ProjectUnit } from '../data/portfolioData';
import { ContextMenuTarget } from './CardContextMenu';
import { useInView } from '../hooks/useInView';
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
  const { ref: cardRef, inView } = useInView(0.12);

  const visibleLinks = project.links.filter((l) => !isPlaceholderHref(l.href));
  const statusStyles =
    project.status === 'FINALIST' || project.status === 'STAGING'
      ? 'border-[var(--accent-secondary)]/50 bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]'
      : 'border-[var(--accent-primary)]/50 bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]';

  const shouldPulse = project.status === 'ACTIVE' || project.status === 'FINALIST';
  const maxVisibleTags = 4;
  const visibleTags = project.tags.slice(0, maxVisibleTags);
  const hiddenTags = project.tags.slice(maxVisibleTags);

  return (
    <div
      ref={cardRef}
      className={`reveal ${inView ? 'is-visible' : ''} h-full`}
      style={{ transitionDelay: `${index * 70}ms` }}
    >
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
        e.currentTarget.style.removeProperty('--px');
        e.currentTarget.style.removeProperty('--py');
      }}
      className="hud-card hud-reticle hud-card-interactive group/card flex h-full flex-col justify-between overflow-hidden p-5 sm:p-6"
    >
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

        {project.media?.src && (
          <div className="hud-surface-chamfer relative mt-4 aspect-video w-full overflow-hidden border border-[var(--border-hud)] bg-[var(--bg-canvas)]">
            <span className="pointer-events-none absolute left-1.5 top-1.5 z-10 h-2 w-2 border-l border-t border-[var(--accent-primary)]" aria-hidden="true" />
            <span className="pointer-events-none absolute right-1.5 top-1.5 z-10 h-2 w-2 border-r border-t border-[var(--accent-primary)]" aria-hidden="true" />
            <span className="pointer-events-none absolute bottom-1.5 left-1.5 z-10 h-2 w-2 border-b border-l border-[var(--accent-secondary)]" aria-hidden="true" />
            <span className="pointer-events-none absolute bottom-1.5 right-1.5 z-10 h-2 w-2 border-b border-r border-[var(--accent-secondary)]" aria-hidden="true" />
            {project.media.type === 'video' ? (
              <video
                src={project.media.src}
                poster={project.media.poster}
                autoPlay
                loop
                muted
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <img
                src={project.media.src}
                alt={project.media.alt || `${project.title} preview`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            )}
          </div>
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

        {visibleLinks.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border-hud)]/70 pt-3.5">
            {visibleLinks.map((link) => {
              const isSource = /github|repo|source/i.test(link.label);
              const buttonLabel = isSource ? 'Source' : 'Live demo';
              return (
                <a
                  key={link.href + link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className={
                    link.variant === 'primary'
                      ? 'inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--accent-primary)]/60 bg-[var(--accent-primary-soft)] px-3.5 py-2 font-mono text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]'
                      : 'inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] px-3.5 py-2 font-mono text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]'
                  }
                >
                  {isSource ? (
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ExternalLink className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                  )}
                  <span>{buttonLabel}</span>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </article>
    </div>
  );
};
