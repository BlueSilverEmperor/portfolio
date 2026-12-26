import React, { useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  Phone,
  Users,
} from 'lucide-react';
import {
  AFFILIATIONS,
  getPortfolioCounts,
  MISSION_LOGS,
  PROFILE,
  TOP_ACHIEVEMENT_IDS,
} from '../data/portfolioData';
import { useCountUp } from '../hooks/useCountUp';
import { useInView } from '../hooks/useInView';
import { isPlaceholderHref } from '../utils/links';

const COUNTS = getPortfolioCounts();
const TOP_ACHIEVEMENTS = MISSION_LOGS.filter((m) =>
  TOP_ACHIEVEMENT_IDS.includes(m.id)
).slice(0, 2);

export const HeroBento: React.FC = () => {
  const [copiedField, setCopiedField] = useState<'phone' | 'email' | null>(null);
  const { ref, inView } = useInView(0.12);

  const animatedTotal = useCountUp(COUNTS.totalUnits, inView, 750);
  const animatedDeployed = useCountUp(COUNTS.deployedUnits, inView, 700);
  const animatedActive = useCountUp(COUNTS.activeUnits, inView, 650);

  const handleCopy = (field: 'phone' | 'email', value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(field);
    setTimeout(() => setCopiedField((prev) => (prev === field ? null : prev)), 1800);
  };

  return (
    <section
      id="operator"
      aria-label="Operator Identity and Community Leadership"
      className="pt-5 sm:pt-7"
    >
      <div ref={ref} className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Operator Identity & Direct Comms */}
        <div
          className={`hud-card hud-reticle hud-surface-chamfer reveal operator-layer-primary flex flex-col justify-between p-5 sm:p-6 lg:col-span-8 ${
            inView ? 'is-visible' : ''
          }`}
        >
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] px-2.5 py-1 font-mono text-[11px] font-medium tracking-wider text-[#10B981]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                ABOUT · OPERATOR DOSSIER
              </span>
              <span className="font-mono text-xs tracking-wider text-[var(--text-secondary)]">
                HANDLE: <strong className="text-[#38BDF8]">{PROFILE.handle}</strong>
              </span>
            </div>

            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <h1 className="hud-type-h1 font-display font-bold text-[var(--text-primary)]">
                {PROFILE.name}
              </h1>
              <span className="font-mono text-xs text-[#38BDF8]">
                {PROFILE.expectedGraduation}
              </span>
            </div>

            <p className="mt-1.5 font-mono text-xs font-medium tracking-wide text-[#38BDF8]">
              Systems, Cybersecurity &amp; Full-Stack Engineer
            </p>
            <p className="hud-type-body mt-2 max-w-[65ch] text-[var(--text-secondary)]">
              Shipping low-latency eBPF telemetry, zero-trust P2P relays, Web3 transaction
              firewalls, pure-C data engines, and interactive 3D simulations.
            </p>

            {/* Clean Info Grid */}
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] p-3">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-[var(--text-muted)]">
                  <GraduationCap className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                  <span>EDUCATION</span>
                </div>
                <p className="mt-1 text-xs font-medium text-[var(--text-primary)]">
                  {PROFILE.degree}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  {PROFILE.institution}
                </p>
              </div>

              <div className="border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] p-3">
                <p className="font-mono text-[10px] font-semibold tracking-wider text-[var(--text-muted)]">
                  DIRECT COMMS (CLICK TO COPY)
                </p>
                <div className="mt-1.5 flex flex-col gap-1.5">
                  {PROFILE.showPhonePublicly && (
                    <button
                      type="button"
                      onClick={() => handleCopy('phone', PROFILE.phone)}
                      className="inline-flex min-h-[36px] items-center justify-between gap-2 border border-[var(--border-hud)] bg-[var(--bg-card)] px-2.5 py-1 font-mono text-xs text-[var(--text-primary)] transition-colors duration-200 hover:border-[#10B981] hover:text-[#10B981] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                      title="Copy phone number"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {copiedField === 'phone' ? (
                          <Check className="copy-pop h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                        ) : (
                          <Phone className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                        )}
                        <span>{copiedField === 'phone' ? 'COPIED' : PROFILE.phone}</span>
                      </span>
                      <Copy className="h-3 w-3 opacity-60" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCopy('email', PROFILE.emailLabel)}
                    className="inline-flex min-h-[36px] items-center justify-between gap-2 border border-[var(--border-hud)] bg-[var(--bg-card)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-primary)] transition-colors duration-200 hover:border-[#38BDF8] hover:text-[#38BDF8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                    title="Copy email address"
                  >
                    <span className="inline-flex min-w-0 items-center gap-1.5">
                      {copiedField === 'email' ? (
                        <Check className="copy-pop h-3.5 w-3.5 shrink-0 text-[#10B981]" aria-hidden="true" />
                      ) : (
                        <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span className="truncate">
                        {copiedField === 'email' ? 'COPIED' : PROFILE.emailLabel}
                      </span>
                    </span>
                    <Copy className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] p-3">
                <p className="font-mono text-[10px] font-semibold tracking-wider text-[var(--text-muted)]">
                  VERIFIED ARCHIVE
                </p>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5 text-center font-mono tabular-nums">
                  <div className="border border-[var(--border-hud)]/70 bg-[var(--bg-card)] px-1.5 py-1.5">
                    <div className="text-sm font-bold text-[#38BDF8]">{animatedTotal}</div>
                    <div className="text-[9px] text-[var(--text-muted)]">TOTAL</div>
                    <div className="mt-1 h-[2px] w-full bg-[#1E3A5F]/50" aria-hidden="true">
                      <div
                        className="h-full origin-left bg-[#38BDF8] transition-transform duration-700 ease-out"
                        style={{
                          transform: `scaleX(${
                            inView ? (COUNTS.nonStagingUnits / Math.max(COUNTS.totalUnits, 1)).toFixed(2) : 0
                          })`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="border border-[var(--border-hud)]/70 bg-[var(--bg-card)] px-1.5 py-1.5">
                    <div className="text-sm font-bold text-[#10B981]">{animatedDeployed}</div>
                    <div className="text-[9px] text-[var(--text-muted)]">DEPLOYED</div>
                    <div className="mt-1 h-[2px] w-full bg-[#1E3A5F]/50" aria-hidden="true">
                      <div
                        className="h-full origin-left bg-[#10B981] transition-transform duration-700 ease-out"
                        style={{
                          transform: `scaleX(${
                            inView ? (COUNTS.deployedUnits / Math.max(COUNTS.totalUnits, 1)).toFixed(2) : 0
                          })`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="border border-[var(--border-hud)]/70 bg-[var(--bg-card)] px-1.5 py-1.5">
                    <div className="text-sm font-bold text-[#818CF8]">{animatedActive}</div>
                    <div className="text-[9px] text-[var(--text-muted)]">ACTIVE</div>
                    <div className="mt-1 h-[2px] w-full bg-[#1E3A5F]/50" aria-hidden="true">
                      <div
                        className="h-full origin-left bg-[#818CF8] transition-transform duration-700 ease-out"
                        style={{
                          transform: `scaleX(${
                            inView ? (COUNTS.activeUnits / Math.max(COUNTS.totalUnits, 1)).toFixed(2) : 0
                          })`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

            {/* Primary Recruiter Actions */}
            {TOP_ACHIEVEMENTS.length > 0 && (
              <div className="mt-4 border-t border-[var(--border-hud)] pt-3">
                <p className="font-mono text-[10px] font-semibold tracking-wider text-[var(--text-muted)]">
                  TOP ACHIEVEMENTS
                </p>
                <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {TOP_ACHIEVEMENTS.map((ach) => (
                    <li
                      key={ach.id}
                      className="border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] px-3 py-2"
                    >
                      <p className="font-mono text-[10px] font-semibold text-[#10B981]">
                        {ach.badge}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-[var(--text-primary)]">
                        {ach.title}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-[var(--border-hud)] pt-4">
            {!isPlaceholderHref(PROFILE.resumeUrl) && (
              <a
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#38BDF8] bg-[#38BDF8]/20 px-4 py-2 font-mono text-xs font-semibold text-[#F0F9FF] transition-colors duration-200 hover:bg-[#38BDF8]/35 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
              >
                <FileText className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                <span>Resume PDF</span>
              </a>
            )}

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] px-4 py-2 font-mono text-xs font-medium text-[var(--text-primary)] transition-colors duration-200 hover:border-[#38BDF8] hover:text-[#38BDF8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              <span>GitHub</span>
            </a>

            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] px-4 py-2 font-mono text-xs font-medium text-[var(--text-primary)] transition-colors duration-200 hover:border-[#38BDF8] hover:text-[#38BDF8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>LinkedIn</span>
            </a>
          </div>
        </div>

        {/* Community & Leadership Badges */}
        <div
          className={`hud-card hud-reticle hud-surface-chamfer reveal operator-layer-secondary flex flex-col justify-between p-5 sm:p-6 lg:col-span-4 ${
            inView ? 'is-visible' : ''
          }`}
          style={{ transitionDelay: '60ms' }}
        >
          <div className="flex items-center justify-between border-b border-[var(--border-hud)] pb-2.5">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
              <span className="font-mono text-xs font-semibold tracking-wider text-[var(--text-primary)]">
                COMMUNITY &amp; LEADERSHIP
              </span>
            </div>
            <span className="font-mono text-[10px] text-[var(--text-muted)]">NMIT</span>
          </div>

          <ul className="mt-3 space-y-2">
            {AFFILIATIONS.map((aff) => (
              <li
                key={aff.code}
                className="border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] px-3 py-2"
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                  <span className="text-[#38BDF8]">{aff.role}</span>
                  <span className="text-[#10B981]">{aff.period}</span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-[var(--text-primary)]">
                  {aff.organization}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
