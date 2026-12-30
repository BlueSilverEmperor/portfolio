import React, { useEffect, useRef } from 'react';
import { damp, useHudPointer } from '../hooks/useHudPointer';

export const alwaysShowHexBackdrop = false;
export const HEX_TRACK_TINT_MIX = 0;

export interface AegisHexShieldRippleProps {
  active?: boolean;
  suppressed?: boolean;
}

interface RGB {
  r: number;
  g: number;
  b: number;
}

const EMERALD: RGB = { r: 16, g: 185, b: 129 };   // #10B981
const ICE_CYAN: RGB = { r: 56, g: 189, b: 248 };   // #38BDF8
const STEEL_BLUE: RGB = { r: 30, g: 58, b: 95 };  // #1E3A5F

const HEX_RADIUS = 38;
const HEX_GAP = 3;
const DRAW_RADIUS = HEX_RADIUS - HEX_GAP * 0.5;
const SQRT3 = Math.sqrt(3);
const DX_COL = SQRT3 * HEX_RADIUS;
const DY_ROW = 1.5 * HEX_RADIUS;
const ACTIVE_RADIUS = 195;
const RIPPLE_RADIUS = 230;
const ACTIVE_BOUND_SQ = (ACTIVE_RADIUS + HEX_RADIUS) * (ACTIVE_RADIUS + HEX_RADIUS);
const RIPPLE_BOUND_SQ = (RIPPLE_RADIUS + HEX_RADIUS) * (RIPPLE_RADIUS + HEX_RADIUS);
const ACTIVE_RADIUS_SQ = ACTIVE_RADIUS * ACTIVE_RADIUS;
const RIPPLE_RADIUS_SQ = RIPPLE_RADIUS * RIPPLE_RADIUS;
const SLEEP_EPSILON = 0.004;

// Precomputed unit pointy-top hex vertices (angles -90, -30, 30, 90, 150, 210 deg)
const HEX_COS = new Float64Array(6);
const HEX_SIN = new Float64Array(6);
for (let i = 0; i < 6; i++) {
  const angle = (Math.PI / 180) * (60 * i - 90);
  HEX_COS[i] = Math.cos(angle);
  HEX_SIN[i] = Math.sin(angle);
}

function parseHexToRgb(hex: string, fallback: RGB): RGB {
  const clean = hex.trim().replace('#', '');
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  }
  return fallback;
}

function lerpRgb(a: RGB, b: RGB, t: number, out: RGB): void {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  out.r = Math.round(a.r + (b.r - a.r) * c);
  out.g = Math.round(a.g + (b.g - a.g) * c);
  out.b = Math.round(a.b + (b.b - a.b) * c);
}

function smoothFalloff(normDist: number): number {
  if (normDist >= 1) return 0;
  const t = 1 - normDist;
  return t * t * (3 - 2 * t);
}

export const AegisHexShieldRipple: React.FC<AegisHexShieldRippleProps> = ({
  active = true,
  suppressed = false,
}) => {
  const enabled = alwaysShowHexBackdrop || active;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wakeRef = useRef<() => void>(() => {});
  const suppressedRef = useRef(suppressed);
  suppressedRef.current = suppressed;

  const bus = useHudPointer(enabled, () => wakeRef.current());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    if (!enabled) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let rafId = 0;
    let running = false;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let lastTime = 0;
    let activityFade = 0;

    // Pre-allocated scratch structs (zero per-frame heap allocs)
    const coreRgb: RGB = { r: 16, g: 185, b: 129 };
    const finalRgb: RGB = { r: 16, g: 185, b: 129 };
    const trackRgb: RGB = { r: 16, g: 185, b: 129 };
    const vx = new Float64Array(6);
    const vy = new Float64Array(6);
    let cachedFlavor = '';

    const syncSize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w <= 0 || h <= 0) {
        width = 0;
        height = 0;
        return;
      }
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = w;
      height = h;
      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };

    const drawHexTile = (
      cx: number,
      cy: number,
      e: number,
      nudgeX: number,
      nudgeY: number
    ) => {
      const clampedE = e > 1.25 ? 1.25 : e;
      const flex = clampedE > 1 ? 1 : clampedE;
      const scale = 0.94 + 0.06 * (1 - flex * 0.65);
      const r = DRAW_RADIUS * scale;
      const px = cx + nudgeX;
      const py = cy + nudgeY;

      for (let i = 0; i < 6; i++) {
        vx[i] = px + HEX_COS[i] * r;
        vy[i] = py + HEX_SIN[i] * r;
      }

      // Color ramp: Steel Blue -> Neon Emerald -> Ice Cyan
      if (flex > 0.58) {
        lerpRgb(EMERALD, ICE_CYAN, (flex - 0.58) / 0.42, coreRgb);
      } else if (flex > 0.18) {
        lerpRgb(STEEL_BLUE, EMERALD, (flex - 0.18) / 0.4, coreRgb);
      } else {
        coreRgb.r = STEEL_BLUE.r;
        coreRgb.g = STEEL_BLUE.g;
        coreRgb.b = STEEL_BLUE.b;
      }

      if (HEX_TRACK_TINT_MIX > 0) {
        lerpRgb(coreRgb, trackRgb, HEX_TRACK_TINT_MIX, finalRgb);
      } else {
        finalRgb.r = coreRgb.r;
        finalRgb.g = coreRgb.g;
        finalRgb.b = coreRgb.b;
      }

      // 1. Dark translucent armor plate fill
      ctx.beginPath();
      ctx.moveTo(vx[0], vy[0]);
      for (let i = 1; i < 6; i++) ctx.lineTo(vx[i], vy[i]);
      ctx.closePath();
      ctx.fillStyle = `rgba(11,17,32,${Math.min(0.62, clampedE * 0.5).toFixed(3)})`;
      ctx.fill();

      // 2. Core chamfer stroke + optional outer bloom pass (zero shadowBlur)
      if (clampedE >= 0.22) {
        ctx.strokeStyle = `rgba(${finalRgb.r},${finalRgb.g},${finalRgb.b},${Math.min(0.22, clampedE * 0.16).toFixed(3)})`;
        ctx.lineWidth = 3.2;
        ctx.stroke();
      }

      ctx.strokeStyle = `rgba(${finalRgb.r},${finalRgb.g},${finalRgb.b},${Math.min(0.88, clampedE * 0.72).toFixed(3)})`;
      ctx.lineWidth = 1.15;
      ctx.stroke();

      if (clampedE >= 0.16) {
        // 3. Upper-left specular bevel highlight (vertices 4 -> 5 -> 0 -> 1)
        const innerR = r * 0.84;
        ctx.beginPath();
        ctx.moveTo(px + HEX_COS[4] * innerR, py + HEX_SIN[4] * innerR);
        ctx.lineTo(px + HEX_COS[5] * innerR, py + HEX_SIN[5] * innerR);
        ctx.lineTo(px + HEX_COS[0] * innerR, py + HEX_SIN[0] * innerR);
        ctx.lineTo(px + HEX_COS[1] * innerR, py + HEX_SIN[1] * innerR);
        ctx.strokeStyle = `rgba(186,230,253,${Math.min(0.45, clampedE * 0.34).toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();

        // 4. Lower-right shadow bevel edge (vertices 1 -> 2 -> 3 -> 4)
        ctx.beginPath();
        ctx.moveTo(px + HEX_COS[1] * innerR, py + HEX_SIN[1] * innerR);
        ctx.lineTo(px + HEX_COS[2] * innerR, py + HEX_SIN[2] * innerR);
        ctx.lineTo(px + HEX_COS[3] * innerR, py + HEX_SIN[3] * innerR);
        ctx.lineTo(px + HEX_COS[4] * innerR, py + HEX_SIN[4] * innerR);
        ctx.strokeStyle = `rgba(2,6,16,${Math.min(0.55, clampedE * 0.42).toFixed(3)})`;
        ctx.lineWidth = 1.0;
        ctx.stroke();
      }
    };

    const drawFrame = (now: number) => {
      rafId = 0;
      if (document.hidden || !bus.isEligible() || width <= 0 || height <= 0) {
        running = false;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }

      if (lastTime === 0) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const st = bus.state;
      if (HEX_TRACK_TINT_MIX > 0 && st.palette.flavor !== cachedFlavor) {
        cachedFlavor = st.palette.flavor;
        const parsed = parseHexToRgb(st.palette.primary, EMERALD);
        trackRgb.r = parsed.r;
        trackRgb.g = parsed.g;
        trackRgb.b = parsed.b;
      }

      const targetActivity = st.active && st.hasPosition && !suppressedRef.current ? 1 : 0;
      activityFade = damp(activityFade, targetActivity, 6.5, dt);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const ripples = st.ripples;
      let anyRippleActive = false;
      for (let i = 0; i < ripples.length; i++) {
        if (ripples[i].active) {
          anyRippleActive = true;
          break;
        }
      }

      const hx = st.hx;
      const hy = st.hy;
      const cursorActive = activityFade >= 0.015 && st.hasPosition;
      const suppressScale = suppressedRef.current ? 0.18 : 1;

      const evalCell = (cx: number, cy: number) => {
        let e = 0;
        let domX = hx;
        let domY = hy;
        let domWeight = 0;

        if (cursorActive) {
          const dx = cx - hx;
          const dy = cy - hy;
          const distSq = dx * dx + dy * dy;
          if (distSq < ACTIVE_RADIUS_SQ) {
            const dist = Math.sqrt(distSq);
            const cEnergy = smoothFalloff(dist / ACTIVE_RADIUS) * activityFade * (0.72 + 0.28 * st.speed);
            e += cEnergy;
            domWeight = cEnergy;
          }
        }

        for (let i = 0; i < ripples.length; i++) {
          const rp = ripples[i];
          if (!rp.active) continue;
          const dx = cx - rp.x;
          const dy = cy - rp.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < RIPPLE_RADIUS_SQ) {
            const dist = Math.sqrt(distSq);
            const waveFront = 24 + rp.age * 360;
            const bandDist = Math.abs(dist - waveFront);
            if (bandDist < 72) {
              const lifeFade = Math.max(0, 1 - rp.age / 0.65);
              const rEnergy =
                smoothFalloff(bandDist / 72) * lifeFade * lifeFade * rp.strength * 0.95;
              e += rEnergy;
              if (rEnergy > domWeight) {
                domWeight = rEnergy;
                domX = rp.x;
                domY = rp.y;
              }
            }
          }
        }

        e *= suppressScale;
        if (e < 0.02) return;

        const ndx = cx - domX;
        const ndy = cy - domY;
        const ndist = Math.hypot(ndx, ndy);
        const flexPush = Math.min(1, e) * 2.6;
        const nudgeX = ndist > 1 ? (ndx / ndist) * flexPush : 0;
        const nudgeY = ndist > 1 ? (ndy / ndist) * flexPush : 0;

        drawHexTile(cx, cy, e, nudgeX, nudgeY);
      };

      // Pass 0: bounded cursor neighborhood
      if (cursorActive) {
        const minRow = Math.floor((hy - ACTIVE_RADIUS - HEX_RADIUS) / DY_ROW);
        const maxRow = Math.ceil((hy + ACTIVE_RADIUS + HEX_RADIUS) / DY_ROW);
        for (let row = minRow; row <= maxRow; row++) {
          const cy = row * DY_ROW;
          const rowOff = (row & 1) !== 0 ? DX_COL * 0.5 : 0;
          const minCol = Math.floor((hx - ACTIVE_RADIUS - rowOff - HEX_RADIUS) / DX_COL);
          const maxCol = Math.ceil((hx + ACTIVE_RADIUS - rowOff + HEX_RADIUS) / DX_COL);
          for (let col = minCol; col <= maxCol; col++) {
            const cx = col * DX_COL + rowOff;
            const ddx = cx - hx;
            const ddy = cy - hy;
            if (ddx * ddx + ddy * ddy <= ACTIVE_BOUND_SQ) {
              evalCell(cx, cy);
            }
          }
        }
      }

      // Pass 1..N: bounded active ripple neighborhoods (skip already-evaluated cells)
      if (anyRippleActive) {
        for (let k = 0; k < ripples.length; k++) {
          const rp = ripples[k];
          if (!rp.active) continue;
          const minRow = Math.floor((rp.y - RIPPLE_RADIUS - HEX_RADIUS) / DY_ROW);
          const maxRow = Math.ceil((rp.y + RIPPLE_RADIUS + HEX_RADIUS) / DY_ROW);
          for (let row = minRow; row <= maxRow; row++) {
            const cy = row * DY_ROW;
            const rowOff = (row & 1) !== 0 ? DX_COL * 0.5 : 0;
            const minCol = Math.floor((rp.x - RIPPLE_RADIUS - rowOff - HEX_RADIUS) / DX_COL);
            const maxCol = Math.ceil((rp.x + RIPPLE_RADIUS - rowOff + HEX_RADIUS) / DX_COL);
            for (let col = minCol; col <= maxCol; col++) {
              const cx = col * DX_COL + rowOff;
              const rdx = cx - rp.x;
              const rdy = cy - rp.y;
              if (rdx * rdx + rdy * rdy > RIPPLE_BOUND_SQ) continue;
              if (cursorActive) {
                const cdx = cx - hx;
                const cdy = cy - hy;
                if (cdx * cdx + cdy * cdy <= ACTIVE_BOUND_SQ) continue;
              }
              let seenEarlier = false;
              for (let j = 0; j < k; j++) {
                const prev = ripples[j];
                if (prev.active) {
                  const pdx = cx - prev.x;
                  const pdy = cy - prev.y;
                  if (pdx * pdx + pdy * pdy <= RIPPLE_BOUND_SQ) {
                    seenEarlier = true;
                    break;
                  }
                }
              }
              if (!seenEarlier) {
                evalCell(cx, cy);
              }
            }
          }
        }
      }

      const settled =
        activityFade < SLEEP_EPSILON &&
        !anyRippleActive &&
        targetActivity === 0 &&
        st.speed < SLEEP_EPSILON;

      if (settled) {
        activityFade = 0;
        running = false;
        lastTime = 0;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    const wake = () => {
      if (!enabled) return;
      if (document.hidden || !bus.isEligible()) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        running = false;
        activityFade = 0;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      if (!running) {
        running = true;
        lastTime = 0;
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    wakeRef.current = wake;
    syncSize();
    wake();

    const onResize = () => {
      syncSize();
      wake();
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId) cancelAnimationFrame(rafId);
      running = false;
    };
  }, [bus, enabled]);

  useEffect(() => {
    wakeRef.current();
  }, [suppressed, enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] hidden md:block"
    />
  );
};
