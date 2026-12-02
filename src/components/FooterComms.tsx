import React from 'react';
import { FileText, Github, Linkedin, Mail, Phone } from 'lucide-react';
import { FLAVOR_META, FlavorMode, PROFILE } from '../data/portfolioData';
import { isPlaceholderHref } from '../utils/links';

interface FooterCommsProps {
  mode: FlavorMode;
}

export const FooterComms: React.FC<FooterCommsProps> = ({ mode }) => {
  const meta = FLAVOR_META[mode];

  return (
    <footer
      id="comms"
      className="mt-12 border-t border-white/[0.08] bg-[#090E1A]/85 py-8 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold tracking-wider text-[var(--accent-primary)]">
            {meta.code} // COMMS TERMINAL
          </p>
          <p className="mt-1 font-display text-base font-bold text-[var(--text-primary)]">
            {PROFILE.name} ({PROFILE.handle})
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            {PROFILE.degree} · {PROFILE.institution}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`tel:${PROFILE.phone}`}
            className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-secondary)]"
          >
            <Phone className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
            <span>{PROFILE.phone}</span>
          </a>
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-primary)]"
          >
            <Github className="h-3.5 w-3.5" aria-hidden="true" />
            <span>GitHub</span>
          </a>
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-primary)]"
          >
            <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>LinkedIn</span>
          </a>
          <a
            href={PROFILE.email}
            className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-primary)]"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Email</span>
          </a>
          {isPlaceholderHref(PROFILE.resumeUrl) ? (
            <button
              type="button"
              disabled
              aria-disabled="true"
              title="Resume PDF — Coming soon"
              className="inline-flex min-h-[44px] cursor-not-allowed items-center gap-1.5 border border-[var(--border-hud)] bg-[var(--bg-card-elevated)]/70 px-3 py-2 font-mono text-xs text-[var(--text-muted)] opacity-75"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Resume (Soon)</span>
            </button>
          ) : (
            <a
              href={PROFILE.resumeUrl}
              className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--accent-secondary)]/40 bg-[var(--accent-secondary-soft)] px-3 py-2 font-mono text-xs text-[var(--accent-secondary)] transition-colors duration-200 hover:border-[var(--accent-secondary)] active:scale-[0.98]"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Resume PDF</span>
            </a>
          )}
        </div>
      </div>
    </footer>
  );
};
