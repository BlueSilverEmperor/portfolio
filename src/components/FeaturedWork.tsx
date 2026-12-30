import React from 'react';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { FEATURED_PROJECTS, FLAVOR_META, FlavorMode } from '../data/portfolioData';
import { useInView } from '../hooks/useInView';

interface FeaturedWorkProps {
  onOpenTrack: (track: FlavorMode) => void;
}

export const FeaturedWork: React.FC<FeaturedWorkProps> = ({ onOpenTrack }) => {
  const { ref, inView } = useInView(0.08);

  return (
    <section
      id="featured-work"
      aria-label="Featured Work"
      className="pt-8 sm:pt-10"
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#38BDF8]">
            // FEATURED WORK
          </p>
          <h2 className="hud-type-h2 mt-1 font-display font-bold text-[var(--text-primary)]">
            Selected Projects
          </h2>
        </div>
        <p className="font-mono text-[11px] text-[var(--text-secondary)]">
          4 DEPLOYED HIGHLIGHTS ACROSS TRACKS
        </p>
      </div>

      <div ref={ref} className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {FEATURED_PROJECTS.map((item, idx) => {
          const trackMeta = FLAVOR_META[item.track];
          return (
            <article
              key={item.id}
              style={{ transitionDelay: `${idx * 60}ms` }}
              className={`hud-card hud-reticle hud-surface-chamfer reveal flex h-full flex-col justify-between p-5 ${
                inView ? 'is-visible' : ''
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenTrack(item.track)}
                    className="inline-flex min-h-[28px] items-center gap-1 border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#38BDF8] transition-colors hover:border-[#38BDF8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                  >
                    <span>{trackMeta.label.toUpperCase()}</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <span className="font-mono text-[10px] tracking-wider text-[var(--text-muted)]">
                    {item.stack.slice(0, 3).join(' · ')}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-lg font-bold leading-snug text-[var(--text-primary)]">
                  {item.title}
                </h3>

                {item.media?.src && (
                  <div className="hud-surface-chamfer relative mt-3 aspect-video w-full overflow-hidden border border-[var(--border-hud)] bg-[var(--bg-canvas)]">
                    <span
                      className="pointer-events-none absolute left-1.5 top-1.5 z-10 h-2 w-2 border-l border-t border-[#38BDF8]"
                      aria-hidden="true"
                    />
                    <span
                      className="pointer-events-none absolute right-1.5 top-1.5 z-10 h-2 w-2 border-r border-t border-[#38BDF8]"
                      aria-hidden="true"
                    />
                    <img
                      src={item.media.src}
                      alt={item.media.alt || `${item.title} screenshot`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                )}

                <dl className="mt-3 space-y-2 text-sm leading-relaxed">
                  <div>
                    <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Problem
                    </dt>
                    <dd className="mt-0.5 max-w-[65ch] text-[var(--text-secondary)]">
                      {item.problem}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      What I built
                    </dt>
                    <dd className="mt-0.5 max-w-[65ch] text-[var(--text-secondary)]">
                      {item.built}
                    </dd>
                  </div>
                  {item.result && (
                    <div>
                      <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#10B981]">
                        Result
                      </dt>
                      <dd className="mt-0.5 max-w-[65ch] font-medium text-[var(--text-primary)]">
                        {item.result}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border-hud)]/80 pt-3.5">
                {item.liveUrl && (
                  <a
                    href={item.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 border border-[#38BDF8]/60 bg-[#38BDF8]/15 px-3.5 py-2 font-mono text-xs font-semibold text-[#F0F9FF] transition-colors hover:border-[#38BDF8] hover:bg-[#38BDF8]/30 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                    <span>Live demo</span>
                  </a>
                )}
                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] px-3.5 py-2 font-mono text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[#38BDF8] hover:text-[#38BDF8] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                >
                  <Github className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Source</span>
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
