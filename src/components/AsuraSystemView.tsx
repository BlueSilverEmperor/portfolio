import React, { useEffect, useRef, useState } from 'react';
import {
  ASURA_CITADEL_RELATION,
  ASURA_SYSTEM_NODES,
  AsuraSubsystemNode,
  AsuraSubsystemStatus,
} from '../data/portfolioData';
import { isPlaceholderHref } from '../utils/links';

function statusBadgeClasses(status: AsuraSubsystemStatus): string {
  switch (status) {
    case 'BUILT':
      return 'border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]';
    case 'IN PROGRESS':
      return 'border-[#38BDF8]/50 bg-[#38BDF8]/15 text-[#38BDF8]';
    case 'PLANNED':
      return 'border-dashed border-[#8B9CB5]/50 bg-[#0F172A] text-[#8B9CB5]';
  }
}

const EDGES: Array<{ id: string; from: string; to: string }> = [
  { id: 'e-1-2', from: 'asura-01', to: 'asura-02' },
  { id: 'e-1-3', from: 'asura-01', to: 'asura-03' },
  { id: 'e-1-4', from: 'asura-01', to: 'asura-04' },
  { id: 'e-2-3', from: 'asura-02', to: 'asura-03' },
  { id: 'e-3-4', from: 'asura-03', to: 'asura-04' },
];

export const AsuraSystemView: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Array<SVGGElement | null>>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isInView, setIsInView] = useState<boolean>(true);

  const activeId = hoveredId ?? selectedId;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && (selectedId !== null || hoveredId !== null)) {
        e.stopPropagation();
        setSelectedId(null);
        setHoveredId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [selectedId, hoveredId]);

  const nodeMap = new Map<string, AsuraSubsystemNode>(
    ASURA_SYSTEM_NODES.map((n) => [n.id, n])
  );
  const activeNode = activeId ? nodeMap.get(activeId) ?? null : null;

  const handleNodeKeyDown = (e: React.KeyboardEvent<SVGGElement>, index: number, nodeId: string) => {
    const total = ASURA_SYSTEM_NODES.length;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = (index + 1) % total;
      nodeRefs.current[next]?.focus();
      setSelectedId(ASURA_SYSTEM_NODES[next].id);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = (index - 1 + total) % total;
      nodeRefs.current[prev]?.focus();
      setSelectedId(ASURA_SYSTEM_NODES[prev].id);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setSelectedId((prev) => (prev === nodeId ? null : nodeId));
    } else if (e.key === 'Escape') {
      if (selectedId !== null || hoveredId !== null) {
        e.preventDefault();
        e.stopPropagation();
        setSelectedId(null);
        setHoveredId(null);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      data-inview={isInView ? 'true' : 'false'}
      className={`space-y-4 animate-mode-switch ${isInView ? '' : 'asura-paused'}`}
    >
      {/* Inline-SVG System Topology Diagram */}
      <div className="hud-card hud-reticle hud-surface-chamfer p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hud)] pb-2.5">
          <span className="font-mono text-xs font-semibold tracking-wider text-[var(--accent-primary)]">
            SYSTEM TOPOLOGY // ASURA-01..04
          </span>
          <span className="font-mono text-[10px] text-[var(--text-muted)]">
            4 SUBSYSTEM NODES · 5 BUS LINKS
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 720 340"
            className="mx-auto h-auto w-full min-w-[320px] max-w-3xl"
            role="img"
            aria-label="Asura Systems 4-node subsystem architecture diagram"
          >
            {/* Connection Lines & Data-Flow Packets */}
            {EDGES.map((edge, idx) => {
              const a = nodeMap.get(edge.from);
              const b = nodeMap.get(edge.to);
              if (!a || !b) return null;
              const isHighlighted =
                activeId === edge.from || activeId === edge.to;
              const isDimmed = activeId !== null && !isHighlighted;
              const xm = (a.x + b.x) / 2;
              const ym = (a.y + b.y) / 2;
              return (
                <g key={edge.id}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={isHighlighted ? '#38BDF8' : '#1E3A5F'}
                    strokeWidth={isHighlighted ? 2 : 1.25}
                    strokeOpacity={isDimmed ? 0.25 : 0.9}
                  />
                  <circle
                    cx={0}
                    cy={0}
                    r={isHighlighted ? 3.5 : 2.75}
                    fill={isHighlighted ? '#F43F5E' : '#38BDF8'}
                    className="asura-packet pointer-events-none"
                    style={
                      {
                        '--x1': `${a.x}px`,
                        '--y1': `${a.y}px`,
                        '--x2': `${b.x}px`,
                        '--y2': `${b.y}px`,
                        '--xm': `${xm}px`,
                        '--ym': `${ym}px`,
                        '--pkt-dur': `${3.8 + idx * 0.45}s`,
                        '--pkt-delay': `${idx * -0.7}s`,
                        opacity: isDimmed ? 0.15 : undefined,
                      } as React.CSSProperties
                    }
                  />
                </g>
              );
            })}

            {/* Subsystem SVG Nodes */}
            {ASURA_SYSTEM_NODES.map((node, index) => {
              const active = activeId === node.id;
              const dimmed =
                activeId !== null &&
                !active &&
                !node.connections.includes(activeId);
              const strokeColor = !node.statusConfirmed
                ? '#38BDF8'
                : node.status === 'BUILT'
                ? '#10B981'
                : node.status === 'IN PROGRESS'
                ? '#38BDF8'
                : '#8B9CB5';
              const statusClass = !node.statusConfirmed
                ? ''
                : node.status === 'BUILT'
                ? 'asura-node-built'
                : node.status === 'IN PROGRESS'
                ? 'asura-node-inprogress'
                : 'asura-node-planned';

              return (
                <g
                  key={node.id}
                  ref={(el) => {
                    nodeRefs.current[index] = el;
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={
                    node.statusConfirmed
                      ? `${node.code} ${node.title}, ${node.status}`
                      : `${node.code} ${node.title}`
                  }
                  aria-expanded={active}
                  transform={`translate(${node.x}, ${node.y})`}
                  style={{ opacity: dimmed ? 0.35 : 1, cursor: 'pointer' }}
                  className="focus:outline-none"
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => setHoveredId(node.id)}
                  onBlur={() => setHoveredId((prev) => (prev === node.id ? null : prev))}
                  onKeyDown={(e) => handleNodeKeyDown(e, index, node.id)}
                  onClick={() => setSelectedId((prev) => (prev === node.id ? null : node.id))}
                >
                  <rect
                    x={-118}
                    y={-36}
                    width={236}
                    height={72}
                    fill="#0B1120"
                    className={statusClass}
                    stroke={active ? '#F0F9FF' : strokeColor}
                    strokeWidth={active ? 2 : 1.25}
                    strokeDasharray={
                      node.statusConfirmed && node.status === 'PLANNED' ? '5 4' : undefined
                    }
                  />
                  <text
                    x={-104}
                    y={-12}
                    fill={strokeColor}
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="600"
                  >
                    {node.statusConfirmed ? `${node.code} // ${node.status}` : node.code}
                  </text>
                  <text
                    x={-104}
                    y={10}
                    fill="#F0F9FF"
                    fontSize="13"
                    fontFamily="Space Grotesk, sans-serif"
                    fontWeight="700"
                  >
                    {node.title}
                  </text>
                  <text
                    x={-104}
                    y={26}
                    fill="#94A3B8"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.role}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Short Node Inspection Panel (hover / focus / click; Escape closes) */}
        {activeNode && (
          <div
            role="region"
            aria-label={`${activeNode.code} details`}
            aria-live="polite"
            className="mt-4 border border-[var(--accent-primary)]/40 bg-[#050811]/90 p-3.5 sm:p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
                  {activeNode.code}
                </span>
                <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {activeNode.title}
                </span>
                {activeNode.statusConfirmed && (
                  <span
                    className={`border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider ${statusBadgeClasses(activeNode.status)}`}
                  >
                    {activeNode.status}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedId(null);
                  setHoveredId(null);
                }}
                className="border border-[var(--border-hud)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-muted)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
              >
                [ ESC ] CLOSE
              </button>
            </div>
            <p className="mt-2 font-sans text-xs leading-relaxed text-[var(--text-secondary)]">
              {activeNode.purpose}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2">
              <span className="font-mono text-[10px] text-[var(--text-muted)]">
                LINKS: {activeNode.connections.map((c) => c.toUpperCase()).join(' · ')}
              </span>
              {activeNode.linkHref && !isPlaceholderHref(activeNode.linkHref) && (
                <a
                  href={activeNode.linkHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-[var(--accent-primary)]/50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary-soft)]"
                >
                  {activeNode.linkLabel || 'OPEN MODULE'} ↗
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 2x2 Subsystem Cards matching visual density of other tracks */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {ASURA_SYSTEM_NODES.map((node, index) => (
          <article
            key={node.id}
            style={{ animationDelay: `${index * 70}ms` }}
            className="hud-card hud-reticle hud-card-interactive animate-hud-enter flex h-full flex-col justify-between p-5 sm:p-6"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold tracking-wider text-[var(--accent-primary)]">
                  {node.code}
                </span>
                {node.statusConfirmed && (
                  <span
                    className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-widest ${statusBadgeClasses(
                      node.status
                    )}`}
                  >
                    <span>{node.status}</span>
                  </span>
                )}
              </div>
              <h3 className="mt-3 font-display text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
                {node.title}
              </h3>
              <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">{node.role}</p>
              <p className="hud-type-body mt-3 max-w-[65ch] text-[var(--text-secondary)]">
                {node.purpose}
              </p>
            </div>
            <div className="mt-5 border-t border-[var(--border-hud)] pt-4">
              <div className="flex flex-wrap gap-1.5">
                {node.tags.map((tag) => (
                  <span
                    key={tag}
                    className="tag-chip border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Citadel Relationship Block linked to ASURA-03 */}
      <section
        aria-label={ASURA_CITADEL_RELATION.heading}
        className="hud-card hud-reticle p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hud)] pb-2.5">
          <span className="font-mono text-xs font-semibold tracking-wider text-[var(--accent-primary)]">
            {ASURA_CITADEL_RELATION.heading}
          </span>
          <a
            href="#cybersec"
            className="font-mono text-[10px] tracking-wider text-[var(--text-muted)] transition-colors hover:text-[var(--accent-primary)]"
          >
            PROTOCOL 02 // CYBERSEC ↗
          </a>
        </div>
        <p className="mt-3 font-sans text-xs leading-relaxed text-[var(--text-secondary)]">
          {ASURA_CITADEL_RELATION.note}
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {ASURA_CITADEL_RELATION.relatedUnits.map((unit) => (
            <div
              key={unit.label}
              className="flex flex-col justify-between border border-[var(--border-hud)] bg-[var(--bg-card-elevated)] p-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                    {unit.label}
                  </span>
                  <span className="font-mono text-[9px] tracking-wider text-[var(--accent-primary)]">
                    ASURA-03
                  </span>
                </div>
                <p className="mt-1.5 font-sans text-[11px] leading-relaxed text-[var(--text-muted)]">
                  {unit.detail}
                </p>
              </div>
              <div className="mt-3 border-t border-white/[0.06] pt-2">
                <a
                  href="#cybersec"
                  className="inline-block font-mono text-[10px] font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  [ VIEW IN CYBERSEC ]
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
