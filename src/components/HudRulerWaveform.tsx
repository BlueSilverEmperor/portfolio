import React, { useEffect, useRef } from 'react';
import { useHudPointer } from '../hooks/useHudPointer';

export interface HudRulerWaveformProps {
  cycleRef?: React.MutableRefObject<number>;
  suppressed?: boolean;
}

interface RGB {
  r: number;
  g: number;
  b: number;
}

const ICE_CYAN: RGB = { r: 56, g: 189, b: 248 };      // #38BDF8
const ASTRAL_VIOLET: RGB = { r: 129, g: 140, b: 248 }; // #818CF8
const CRIMSON_ROSE: RGB = { r: 244, g: 63, b: 94 };   // #F43F5E

function parseHexToRgb(hex: string, fallback: RGB): RGB {
  const clean = hex.trim().replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  } else if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  }
  return fallback;
}

const SLEEP_EPSILON = 0.004;

/**
 * Embedded bottom-rim velocity bar recessed into the bottom steel bezel trim.
 * The 4-side ruler ticks are driven directly on the 3D `hud_frame.glb` meshes
 * in `HudViewportFrame.tsx` so there are zero duplicate/offset ticks.
 */
export const HudRulerWaveform: React.FC<HudRulerWaveformProps> = ({
  suppressed = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wakeRef = useRef<() => void>(() => {});
  const suppressedRef = useRef(suppressed);
  suppressedRef.current = suppressed;

  const bus = useHudPointer(true, () => wakeRef.current());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let running = false;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let idleFrames = 0;

    const trackPrimaryRgb: RGB = { r: 56, g: 189, b: 248 };
    const trackSecondaryRgb: RGB = { r: 129, g: 140, b: 248 };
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

    const updateCachedPalette = () => {
      const p = bus.state.palette;
      if (p.flavor !== cachedFlavor) {
        cachedFlavor = p.flavor;
        const parsedPrimary = parseHexToRgb(p.primary, ICE_CYAN);
        const parsedSecondary = parseHexToRgb(p.secondary, ASTRAL_VIOLET);
        trackPrimaryRgb.r = parsedPrimary.r;
        trackPrimaryRgb.g = parsedPrimary.g;
        trackPrimaryRgb.b = parsedPrimary.b;
        trackSecondaryRgb.r = parsedSecondary.r;
        trackSecondaryRgb.g = parsedSecondary.g;
        trackSecondaryRgb.b = parsedSecondary.b;
      }
    };

    const drawFrame = () => {
      rafId = 0;
      if (document.hidden || !bus.isEligible() || width <= 0 || height <= 0) {
        running = false;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }

      updateCachedPalette();

      const st = bus.state;
      const isGateway = !cachedFlavor || cachedFlavor === 'gateway';
      const rx = st.rx;
      const speed = st.speed;
      const hasPos = st.hasPosition && st.active;
      const dampScale = suppressedRef.current ? 0.2 : 1.0;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Embedded Bottom-Rim Velocity Bar recessed in the bottom bezel trim
      const rimY = height * 0.982;
      const rimMinX = width * 0.16;
      const rimMaxX = width * 0.84;
      const rimWidth = rimMaxX - rimMinX;
      const maxBarHalf = rimWidth * 0.15;
      const barHalf = maxBarHalf * Math.min(1, speed * 1.15);

      if (barHalf > 0.75 && hasPos) {
        const clampedCx = Math.max(rimMinX + barHalf, Math.min(rimMaxX - barHalf, rx));
        const leftX = clampedCx - barHalf;
        const totalW = barHalf * 2;

        const grad = ctx.createLinearGradient(leftX, rimY, leftX + totalW, rimY);
        const edgeColor = isGateway
          ? speed > 0.35
            ? `rgba(${CRIMSON_ROSE.r},${CRIMSON_ROSE.g},${CRIMSON_ROSE.b},0)`
            : `rgba(${ASTRAL_VIOLET.r},${ASTRAL_VIOLET.g},${ASTRAL_VIOLET.b},0)`
          : `rgba(${trackSecondaryRgb.r},${trackSecondaryRgb.g},${trackSecondaryRgb.b},0)`;
        const midColor = isGateway
          ? speed > 0.35
            ? `rgba(${CRIMSON_ROSE.r},${CRIMSON_ROSE.g},${CRIMSON_ROSE.b},${(0.55 * dampScale).toFixed(3)})`
            : `rgba(${ASTRAL_VIOLET.r},${ASTRAL_VIOLET.g},${ASTRAL_VIOLET.b},${(0.65 * dampScale).toFixed(3)})`
          : `rgba(${trackPrimaryRgb.r},${trackPrimaryRgb.g},${trackPrimaryRgb.b},${(0.65 * dampScale).toFixed(3)})`;
        const coreColor = `rgba(${ICE_CYAN.r},${ICE_CYAN.g},${ICE_CYAN.b},${(0.92 * dampScale).toFixed(3)})`;

        grad.addColorStop(0, edgeColor);
        grad.addColorStop(0.24, midColor);
        grad.addColorStop(0.5, coreColor);
        grad.addColorStop(0.76, midColor);
        grad.addColorStop(1, edgeColor);

        // Soft glow pass (layered fillRect, zero shadowBlur)
        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.28;
        ctx.fillRect(leftX, rimY - 2, totalW, 5);
        ctx.globalAlpha = 1;
        ctx.fillRect(leftX, rimY - 0.75, totalW, 2.2);
      }

      const settled =
        !st.active ||
        (Math.abs(st.tx - st.rx) < 0.25 &&
          Math.abs(st.ty - st.ry) < 0.25 &&
          st.speed < SLEEP_EPSILON);

      if (settled) {
        idleFrames += 1;
      } else {
        idleFrames = 0;
      }

      if (idleFrames > 18) {
        running = false;
        return;
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    const wake = () => {
      if (document.hidden || !bus.isEligible()) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        running = false;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      idleFrames = 0;
      if (!running) {
        running = true;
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
  }, [bus]);

  useEffect(() => {
    wakeRef.current();
  }, [suppressed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  );
};
