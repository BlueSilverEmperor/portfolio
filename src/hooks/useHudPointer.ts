import { useEffect, useRef } from 'react';

export interface HudRippleImpulse {
  x: number;
  y: number;
  age: number;
  strength: number;
  active: boolean;
}

export interface HudFlavorPalette {
  flavor: string;
  primary: string;
  secondary: string;
}

export interface HudPointerState {
  tx: number;
  ty: number;
  active: boolean;
  rx: number;
  ry: number;
  hx: number;
  hy: number;
  speed: number;
  hasPosition: boolean;
  ripples: HudRippleImpulse[];
  palette: HudFlavorPalette;
}

export function damp(cur: number, target: number, k: number, dt: number): number {
  return cur + (target - cur) * (1 - Math.exp(-k * dt));
}

function readFlavorPalette(): HudFlavorPalette {
  if (typeof document === 'undefined') {
    return { flavor: 'gateway', primary: '#38bdf8', secondary: '#06b6d4' };
  }
  const el = document.documentElement;
  const cs = getComputedStyle(el);
  return {
    flavor: el.getAttribute('data-flavor') || 'gateway',
    primary: cs.getPropertyValue('--accent-primary').trim() || '#38bdf8',
    secondary: cs.getPropertyValue('--accent-secondary').trim() || '#06b6d4',
  };
}

interface BusEntry {
  state: HudPointerState;
  subscribers: Set<() => void>;
  isEligible: () => boolean;
}

let sharedBus: BusEntry | null = null;
let refCount = 0;
let cleanupListeners: (() => void) | null = null;

function createInitialState(): HudPointerState {
  const ripples: HudRippleImpulse[] = [];
  for (let i = 0; i < 6; i++) {
    ripples.push({ x: 0, y: 0, age: 0, strength: 0, active: false });
  }
  return {
    tx: 0,
    ty: 0,
    active: false,
    rx: 0,
    ry: 0,
    hx: 0,
    hy: 0,
    speed: 0,
    hasPosition: false,
    ripples,
    palette: readFlavorPalette(),
  };
}

function ensureBus(): BusEntry {
  if (!sharedBus) {
    const state = createInitialState();
    const subscribers = new Set<() => void>();
    const mqlFine =
      typeof window !== 'undefined' ? window.matchMedia?.('(pointer: fine)') : null;
    const mqlDesktop =
      typeof window !== 'undefined' ? window.matchMedia?.('(min-width: 768px)') : null;
    const mqlReduced =
      typeof window !== 'undefined'
        ? window.matchMedia?.('(prefers-reduced-motion: reduce)')
        : null;

    const isEligible = () =>
      Boolean(
        (!mqlFine || mqlFine.matches) &&
          (!mqlDesktop || mqlDesktop.matches) &&
          (!mqlReduced || !mqlReduced.matches)
      );

    sharedBus = { state, subscribers, isEligible };
  }
  return sharedBus;
}

function wakeSubscribers(bus: BusEntry) {
  bus.subscribers.forEach((cb) => cb());
}

function attachGlobalListeners(bus: BusEntry) {
  if (cleanupListeners || typeof window === 'undefined') return;

  let lastMoveTime = performance.now();
  let lastX = 0;
  let lastY = 0;
  let rawSpeedTarget = 0;
  let lastImpulseTime = 0;
  let rippleCursor = 0;
  let stepRaf = 0;
  let lastStepNow = performance.now();

  const spawnRipple = (x: number, y: number, strength: number) => {
    const slot = bus.state.ripples[rippleCursor];
    slot.x = x;
    slot.y = y;
    slot.age = 0;
    slot.strength = strength;
    slot.active = true;
    rippleCursor = (rippleCursor + 1) % bus.state.ripples.length;
  };

  const stepPhysics = (now: number) => {
    const dt = Math.min(Math.max((now - lastStepNow) / 1000, 0.001), 0.05);
    lastStepNow = now;
    const s = bus.state;

    if (!bus.isEligible() || document.hidden) {
      s.speed = 0;
      s.active = false;
      stepRaf = 0;
      return;
    }

    // Decay rawSpeedTarget quickly if pointer stopped moving
    if (now - lastMoveTime > 48) {
      rawSpeedTarget = 0;
    }

    s.rx = damp(s.rx, s.tx, 16, dt);
    s.ry = damp(s.ry, s.ty, 16, dt);
    s.hx = damp(s.hx, s.tx, 10, dt);
    s.hy = damp(s.hy, s.ty, 10, dt);

    const speedK = rawSpeedTarget > s.speed ? 14 : 4.5;
    s.speed = damp(s.speed, rawSpeedTarget, speedK, dt);
    if (s.speed < 0.002 && rawSpeedTarget === 0) s.speed = 0;

    let anyRipple = false;
    for (let i = 0; i < s.ripples.length; i++) {
      const r = s.ripples[i];
      if (!r.active) continue;
      r.age += dt;
      if (r.age > 0.72) {
        r.active = false;
        r.strength = 0;
      } else {
        anyRipple = true;
      }
    }

    const moving =
      Math.abs(s.rx - s.tx) > 0.25 ||
      Math.abs(s.ry - s.ty) > 0.25 ||
      Math.abs(s.hx - s.tx) > 0.25 ||
      Math.abs(s.hy - s.ty) > 0.25 ||
      s.speed > 0.004 ||
      anyRipple;

    if (moving) {
      stepRaf = window.requestAnimationFrame(stepPhysics);
    } else {
      stepRaf = 0;
    }
  };

  const ensureStepping = () => {
    if (!stepRaf && bus.isEligible() && !document.hidden) {
      lastStepNow = performance.now();
      stepRaf = window.requestAnimationFrame(stepPhysics);
    }
    wakeSubscribers(bus);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!bus.isEligible()) return;
    const now = performance.now();
    const s = bus.state;
    if (!s.hasPosition) {
      s.rx = e.clientX;
      s.ry = e.clientY;
      s.hx = e.clientX;
      s.hy = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      s.hasPosition = true;
    }
    const dtMs = Math.max(now - lastMoveTime, 8);
    const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
    const pxPerSec = (dist / dtMs) * 1000;
    rawSpeedTarget = Math.min(pxPerSec / 1800, 1);

    if (rawSpeedTarget > 0.78 && now - lastImpulseTime >= 220) {
      spawnRipple(e.clientX, e.clientY, 0.75);
      lastImpulseTime = now;
    }

    s.tx = e.clientX;
    s.ty = e.clientY;
    s.active = true;
    lastX = e.clientX;
    lastY = e.clientY;
    lastMoveTime = now;
    ensureStepping();
  };

  const onPointerDown = (e: PointerEvent) => {
    if (!bus.isEligible()) return;
    const now = performance.now();
    bus.state.tx = e.clientX;
    bus.state.ty = e.clientY;
    bus.state.active = true;
    if (!bus.state.hasPosition) {
      bus.state.rx = e.clientX;
      bus.state.ry = e.clientY;
      bus.state.hx = e.clientX;
      bus.state.hy = e.clientY;
      bus.state.hasPosition = true;
    }
    if (now - lastImpulseTime >= 160) {
      spawnRipple(e.clientX, e.clientY, 1.0);
      lastImpulseTime = now;
    }
    ensureStepping();
  };

  const onPointerLeave = () => {
    bus.state.active = false;
    rawSpeedTarget = 0;
    wakeSubscribers(bus);
  };

  const onEnvChange = () => {
    if (!bus.isEligible()) {
      bus.state.active = false;
      bus.state.speed = 0;
      for (let i = 0; i < bus.state.ripples.length; i++) {
        bus.state.ripples[i].active = false;
      }
      if (stepRaf) {
        window.cancelAnimationFrame(stepRaf);
        stepRaf = 0;
      }
    }
    wakeSubscribers(bus);
  };

  const onResize = () => wakeSubscribers(bus);

  const mqlFine = window.matchMedia?.('(pointer: fine)');
  const mqlDesktop = window.matchMedia?.('(min-width: 768px)');
  const mqlReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');

  const mo = new MutationObserver(() => {
    bus.state.palette = readFlavorPalette();
    wakeSubscribers(bus);
  });
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-flavor'],
  });

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  document.addEventListener('mouseleave', onPointerLeave, { passive: true });
  document.addEventListener('visibilitychange', onEnvChange);
  window.addEventListener('resize', onResize, { passive: true });
  mqlFine?.addEventListener('change', onEnvChange);
  mqlDesktop?.addEventListener('change', onEnvChange);
  mqlReduced?.addEventListener('change', onEnvChange);

  cleanupListeners = () => {
    if (stepRaf) {
      window.cancelAnimationFrame(stepRaf);
      stepRaf = 0;
    }
    mo.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerdown', onPointerDown);
    document.removeEventListener('mouseleave', onPointerLeave);
    document.removeEventListener('visibilitychange', onEnvChange);
    window.removeEventListener('resize', onResize);
    mqlFine?.removeEventListener('change', onEnvChange);
    mqlDesktop?.removeEventListener('change', onEnvChange);
    mqlReduced?.removeEventListener('change', onEnvChange);
    cleanupListeners = null;
  };
}

export function useHudPointer(enabled: boolean, onWake?: () => void) {
  const bus = ensureBus();
  const wakeRef = useRef(onWake);
  wakeRef.current = onWake;

  useEffect(() => {
    if (!enabled) return;
    const cb = () => wakeRef.current?.();
    bus.subscribers.add(cb);
    refCount += 1;
    if (refCount === 1) {
      attachGlobalListeners(bus);
    }
    return () => {
      bus.subscribers.delete(cb);
      refCount = Math.max(0, refCount - 1);
      if (refCount === 0 && cleanupListeners) {
        cleanupListeners();
      }
    };
  }, [enabled, bus]);

  return bus;
}
