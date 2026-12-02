import React from 'react';
import { FlavorMode } from '../data/portfolioData';

interface PortalCardArtProps {
  variant: FlavorMode;
}

const PALETTE: Record<
  FlavorMode,
  { primary: string; secondary: string; deep: string; glow: string }
> = {
  kernel: { primary: '#818CF8', secondary: '#38BDF8', deep: '#0B1536', glow: '#818CF8' },
  cybersec: { primary: '#10B981', secondary: '#38BDF8', deep: '#072125', glow: '#34D399' },
  asura: { primary: '#F43F5E', secondary: '#38BDF8', deep: '#240B1A', glow: '#FB7185' },
  fullstack: { primary: '#06B6D4', secondary: '#0EA5E9', deep: '#081A33', glow: '#22D3EE' },
  spatial: { primary: '#2DD4BF', secondary: '#38BDF8', deep: '#072229', glow: '#5EEAD4' },
};

/**
 * Hard-Surface Anime-Mecha Emblem Artwork (strictly zero wings).
 * Features stepped mecha-relic outer bezel, corner armor claws, hex rivets,
 * lateral rail clamps & servo locks, counter-rotating split-ring astrolabe,
 * and distinct high-detail center sigils.
 */
export const PortalCardArt: React.FC<PortalCardArtProps> = ({ variant }) => {
  const { primary, secondary, deep, glow } = PALETTE[variant];

  const vernierTicks = Array.from({ length: 36 }, (_, i) => {
    const rad = (i * 10 * Math.PI) / 180;
    const r1 = i % 3 === 0 ? 73 : 77;
    const r2 = 81;
    return {
      x1: 150 + r1 * Math.cos(rad),
      y1: 158 + r1 * Math.sin(rad),
      x2: 150 + r2 * Math.cos(rad),
      y2: 158 + r2 * Math.sin(rad),
      major: i % 3 === 0,
    };
  });

  return (
    <svg
      viewBox="0 0 300 420"
      className="h-full w-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`hs-bg-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#04070E" />
          <stop offset="48%" stopColor={deep} />
          <stop offset="100%" stopColor="#04070E" />
        </linearGradient>

        <radialGradient id={`hs-core-${variant}`} cx="50%" cy="38%" r="48%">
          <stop offset="0%" stopColor={glow} stopOpacity="0.46" />
          <stop offset="48%" stopColor={primary} stopOpacity="0.16" />
          <stop offset="100%" stopColor="#04070E" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`hs-bezel-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.9" />
          <stop offset="50%" stopColor={primary} stopOpacity="0.8" />
          <stop offset="100%" stopColor={secondary} stopOpacity="0.45" />
        </linearGradient>

        <filter id={`hs-neon-${variant}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Cosmic backdrop + core aura */}
      <rect width="300" height="420" fill={`url(#hs-bg-${variant})`} />
      <rect width="300" height="420" fill={`url(#hs-core-${variant})`} />

      {/* Star-constellation nodes */}
      {[
        [38, 54], [82, 42], [218, 42], [262, 54], [46, 224], [254, 224],
        [72, 96], [228, 96], [150, 48],
      ].map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={idx % 2 === 0 ? '1.5' : '1'}
          fill="#F0F9FF"
          opacity="0.55"
        />
      ))}

      {/* Ornate Stepped Mecha-Relic Outer Bezel */}
      <path
        d="M14 34 L34 14 H266 L286 34 V386 L266 406 H34 L14 386 Z"
        stroke={`url(#hs-bezel-${variant})`}
        strokeOpacity="0.5"
        strokeWidth="1.4"
      />
      <path
        d="M22 40 L40 22 H260 L278 40 V268 L262 284 H38 L22 268 Z"
        stroke={primary}
        strokeOpacity="0.28"
        strokeWidth="1"
        fill="#050B18"
        fillOpacity="0.38"
      />

      {/* Corner Armor Claws & Hex Rivets */}
      <path d="M14 52 L28 38 M286 52 L272 38 M14 368 L28 382 M286 368 L272 382" stroke={primary} strokeWidth="2" />
      {[
        [24, 24], [276, 24], [24, 396], [276, 396],
      ].map(([rx, ry], idx) => (
        <circle key={idx} cx={rx} cy={ry} r="2.2" fill="#0B1120" stroke={secondary} strokeWidth="1" />
      ))}

      {/* Hard-Surface Tactical Mecha Rail Clamps & Servo Locks (Left & Right) */}
      <g stroke={`url(#hs-bezel-${variant})`} strokeWidth="1.3" fill="#0A1428">
        <path d="M14 128 H36 L44 138 V178 L36 188 H14 Z" />
        <path d="M286 128 H264 L256 138 V178 L264 188 H286 Z" />
        <rect x="20" y="146" width="12" height="24" fill={primary} fillOpacity="0.25" />
        <rect x="268" y="146" width="12" height="24" fill={primary} fillOpacity="0.25" />
      </g>

      {/* Floating Micro-Telemetry Data-Shards */}
      <polygon points="56,82 68,76 62,88" fill={secondary} fillOpacity="0.55" />
      <polygon points="244,82 232,76 238,88" fill={primary} fillOpacity="0.55" />
      <rect x="46" y="242" width="14" height="3" fill={primary} fillOpacity="0.6" />
      <rect x="240" y="242" width="14" height="3" fill={secondary} fillOpacity="0.6" />

      {/* Split-Ring Astrolabe & Cardinal Vernier Scales */}
      <g className="ring-cw">
        <circle
          cx="150"
          cy="158"
          r="86"
          stroke={primary}
          strokeOpacity="0.38"
          strokeWidth="1.2"
          strokeDasharray="24 8 6 8"
        />
      </g>
      <g className="ring-ccw">
        <circle
          cx="150"
          cy="158"
          r="68"
          stroke={secondary}
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeDasharray="12 6"
        />
      </g>
      {vernierTicks.map((t, i) => (
        <line
          key={i}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          stroke={t.major ? '#E0F2FE' : primary}
          strokeOpacity={t.major ? '0.65' : '0.28'}
          strokeWidth={t.major ? '1.3' : '0.8'}
        />
      ))}

      {/* Center Hard-Surface Sigils */}
      <g filter={`url(#hs-neon-${variant})`}>
        {variant === 'kernel' && (
          <g>
            {/* Silicon Astral Reactor: PCB traces + Processor Package + Quantum Diamond + eBPF/RF Wave */}
            <path d="M96 128 H118 M96 188 H118 M182 128 H204 M182 188 H204" stroke={secondary} strokeWidth="1.3" />
            {[-18, -6, 6, 18].map((o) => (
              <g key={o} stroke="#E0F2FE" strokeWidth="1.6">
                <line x1={150 + o} y1="112" x2={150 + o} y2="124" />
                <line x1={150 + o} y1="192" x2={150 + o} y2="204" />
                <line x1="104" y1={158 + o} x2="116" y2={158 + o} />
                <line x1="184" y1={158 + o} x2="196" y2={158 + o} />
              </g>
            ))}
            <rect x="116" y="124" width="68" height="68" rx="6" fill="#071226" stroke={`url(#hs-bezel-${variant})`} strokeWidth="2" />
            <rect x="128" y="136" width="44" height="44" rx="3" fill={primary} fillOpacity="0.2" stroke={secondary} strokeWidth="1.4" />
            <polygon points="150,141 167,158 150,175 133,158" fill={primary} fillOpacity="0.45" stroke="#F0F9FF" strokeWidth="1.5" />
            <circle cx="150" cy="158" r="4" fill="#F0F9FF" />
            <path d="M68 238 Q88 220 108 238 T150 238 T192 238 T232 238" stroke={primary} strokeWidth="1.8" />
          </g>
        )}

        {variant === 'cybersec' && (
          <g>
            {/* Aegis Citadel Crest: Double-beveled shield + glowing padlock + hex mesh */}
            <path
              d="M150 104 L196 122 V160 C196 188 176 208 150 218 C124 208 104 188 104 160 V122 Z"
              fill="#061920"
              stroke={`url(#hs-bezel-${variant})`}
              strokeWidth="2.2"
            />
            <path
              d="M150 116 L184 130 V160 C184 180 169 196 150 204 C131 196 116 180 116 160 V130 Z"
              fill={primary}
              fillOpacity="0.22"
              stroke={secondary}
              strokeWidth="1.4"
            />
            <rect x="137" y="154" width="26" height="22" rx="3" fill="#040D14" stroke="#F0F9FF" strokeWidth="1.8" />
            <path d="M143 154 V147 A7 7 0 0 1 157 147 V154" stroke="#F0F9FF" strokeWidth="1.8" />
            <circle cx="150" cy="165" r="3" fill={primary} />
          </g>
        )}

        {variant === 'asura' && (
          <g>
            {/* Sovereign Mecha Crown & Singularity: V-fin crown + fractured diamond eye + lateral blades */}
            <path d="M98 142 L122 106 L142 128 L150 96 L158 128 L178 106 L202 142 L176 136 L150 144 L124 136 Z" fill={primary} fillOpacity="0.3" stroke={`url(#hs-bezel-${variant})`} strokeWidth="1.8" />
            <path d="M84 182 L112 172 L112 192 Z M216 182 L188 172 L188 192 Z" fill={secondary} fillOpacity="0.55" />
            <polygon points="150,148 186,184 150,220 114,184" fill="#180814" stroke={primary} strokeWidth="2.2" />
            <polygon points="150,160 174,184 150,208 126,184" fill={primary} fillOpacity="0.38" stroke="#F0F9FF" strokeWidth="1.5" />
            <circle cx="150" cy="184" r="5.5" fill={primary} />
            <circle cx="150" cy="184" r="2.2" fill="#F0F9FF" />
          </g>
        )}

        {variant === 'fullstack' && (
          <g>
            {/* Nexus Data Spire: 3-tier DB core + {} brackets + fiber-optic bus + cyber-city base */}
            <ellipse cx="150" cy="126" rx="34" ry="11" fill="#07182E" stroke={`url(#hs-bezel-${variant})`} strokeWidth="2" />
            <path d="M116 126 V180 A34 11 0 0 0 184 180 V126" fill={primary} fillOpacity="0.2" stroke={`url(#hs-bezel-${variant})`} strokeWidth="2" />
            <path d="M116 144 A34 11 0 0 0 184 144" stroke={secondary} strokeWidth="1.4" />
            <path d="M116 162 A34 11 0 0 0 184 162" stroke={secondary} strokeWidth="1.4" />
            <path d="M96 136 L84 146 V154 L76 159 L84 164 V172 L96 182" stroke="#F0F9FF" strokeWidth="2" strokeLinecap="round" />
            <path d="M204 136 L216 146 V154 L224 159 L216 164 V172 L204 182" stroke="#F0F9FF" strokeWidth="2" strokeLinecap="round" />
            <path d="M72 246 H228 M92 232 H208 M112 232 V246 M150 226 V246 M188 232 V246" stroke={primary} strokeOpacity="0.65" strokeWidth="1.3" />
          </g>
        )}

        {variant === 'spatial' && (
          <g>
            {/* Tesseract Gyroscope: 3-axis gimbal + nested wireframe octahedron + XYZ vectors + terrain grid */}
            <ellipse cx="150" cy="158" rx="74" ry="24" transform="rotate(-24 150 158)" stroke={secondary} strokeWidth="1.4" />
            <ellipse cx="150" cy="158" rx="74" ry="24" transform="rotate(24 150 158)" stroke={primary} strokeWidth="1.4" />
            <polygon points="150,110 192,158 150,206 108,158" fill={primary} fillOpacity="0.22" stroke={`url(#hs-bezel-${variant})`} strokeWidth="2" />
            <polygon points="150,126 174,158 150,190 126,158" stroke="#F0F9FF" strokeWidth="1.4" fill="none" />
            <line x1="108" y1="158" x2="192" y2="158" stroke={secondary} strokeWidth="1.4" />
            <circle cx="150" cy="158" r="4.5" fill="#F0F9FF" />
            <path d="M62 246 H238 M84 234 H216 M106 234 L72 256 M150 234 V256 M194 234 L228 256" stroke={primary} strokeOpacity="0.55" strokeWidth="1.2" />
          </g>
        )}
      </g>
    </svg>
  );
};
