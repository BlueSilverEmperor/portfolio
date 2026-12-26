import React from 'react';
import { Award } from 'lucide-react';
import { MISSION_LOGS } from '../data/portfolioData';
import { useInView } from '../hooks/useInView';

export const AffiliationsAndLogs: React.FC = () => {
  const { ref, inView } = useInView(0.1);

  return (
    <section
      id="mission-logs"
      aria-labelledby="mission-logs-heading"
      className="hud-card hud-reticle hud-surface-chamfer mt-10 p-5 sm:p-6"
    >
      <div className="flex items-center justify-between border-b border-[var(--border-hud)] pb-3">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
          <h2
            id="mission-logs-heading"
            className="font-display text-base font-bold tracking-wide text-[var(--text-primary)] sm:text-lg"
          >
            Achievements · Verified Milestones &amp; Mission Logs
          </h2>
        </div>
        <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
          0{MISSION_LOGS.length} ENTRIES
        </span>
      </div>

      <div ref={ref} className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {MISSION_LOGS.map((log, idx) => (
          <article
            key={log.id}
            className={`reveal border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] p-4 transition-colors duration-200 hover:border-[#38BDF8] ${
              inView ? 'is-visible' : ''
            }`}
            style={{ transitionDelay: `${idx * 60}ms` }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                {log.title}
              </h3>
              <span className="border border-[#10B981]/40 bg-[#10B981]/15 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#10B981]">
                {log.badge}
              </span>
            </div>
            <p className="mt-1 font-mono text-[11px] text-[#38BDF8]">{log.context}</p>
            <p className="mt-2 max-w-[65ch] text-xs leading-relaxed text-[var(--text-secondary)]">
              {log.detail}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
};
