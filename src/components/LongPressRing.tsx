import React from 'react';
import { createPortal } from 'react-dom';

interface LongPressRingProps {
  x: number;
  y: number;
  durationMs: number;
}

export const LongPressRing: React.FC<LongPressRingProps> = ({ x, y, durationMs }) => {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      data-longpress-ring="true"
      aria-hidden="true"
      style={
        {
          left: `${x}px`,
          top: `${y}px`,
          '--press-dur': `${durationMs}ms`,
        } as React.CSSProperties
      }
      className="pointer-events-none fixed z-50 h-11 w-11 -translate-x-1/2 -translate-y-1/2"
    >
      <svg viewBox="0 0 44 44" className="h-full w-full">
        <circle
          cx={22}
          cy={22}
          r={18}
          fill="rgba(56, 189, 248, 0.08)"
          stroke="rgba(56, 189, 248, 0.25)"
          strokeWidth={1.5}
        />
        <circle
          cx={22}
          cy={22}
          r={18}
          fill="none"
          stroke="var(--accent-primary, #38BDF8)"
          strokeWidth={2}
          strokeDasharray="34 80"
          strokeLinecap="round"
          className="longpress-ring-arc"
        />
      </svg>
      <span className="longpress-ring-core absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-primary,#38BDF8)]/60" />
    </div>,
    document.body
  );
};
