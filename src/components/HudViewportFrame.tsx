import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { useHudPointer } from '../hooks/useHudPointer';
import { HudRulerWaveform } from './HudRulerWaveform';

export interface HudViewportFrameProps {
  suppressed?: boolean;
}

const FRAME_FIT_SCALE = 1.11;

const COLOR_CYAN = new THREE.Color('#38BDF8');
const COLOR_VIOLET = new THREE.Color('#818CF8');
const COLOR_ROSE = new THREE.Color('#F43F5E');
const SCRATCH_ACCENT = new THREE.Color('#38BDF8');
const SCRATCH_FLANK = new THREE.Color('#818CF8');
const SCRATCH_TINT = new THREE.Color();

export const HudViewportFrame: React.FC<HudViewportFrameProps> = ({ suppressed = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const hudCycleRef = useRef(0);
  const suppressedRef = useRef(suppressed);
  suppressedRef.current = suppressed;
  const bus = useHudPointer(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (win.requestIdleCallback) {
      const id = win.requestIdleCallback(() => setReady(true), { timeout: 1200 });
      return () => win.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(() => setReady(true), 400);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const container = containerRef.current;
    if (!container) return;

    const mql = window.matchMedia?.('(min-width: 768px)');
    if (mql && !mql.matches) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      });
    } catch {
      return;
    }

    const w0 = Math.max(window.innerWidth, 768);
    const h0 = Math.max(window.innerHeight, 480);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w0, h0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fov = 24;
    const camZ = 4.6;
    const camera = new THREE.PerspectiveCamera(fov, w0 / h0, 0.1, 20);
    camera.position.set(0, 0, camZ);

    scene.add(new THREE.AmbientLight(0xdbeafe, 0.65));

    const keyLight = new THREE.DirectionalLight(0xf0f9ff, 1.85);
    keyLight.position.set(2.0, 3.5, 5.5);
    scene.add(keyLight);

    const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.4);
    cyanRim.position.set(-2.5, -2.5, 4.0);
    scene.add(cyanRim);

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let disposed = false;
    let model: THREE.Group | null = null;
    const baseSize = new THREE.Vector3(1.97, 1.31, 0.1);
    const baseCenter = new THREE.Vector3(0, 0, 0);

    interface TickAnim {
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      axis: 'x' | 'y';
      absNorm: number;
      normX: number;
      normY: number;
      baseScaleX: number;
      baseScaleY: number;
      baseEmissive: number;
      baseEmissiveColor: THREE.Color;
      baseColor: THREE.Color;
      wasTinted: boolean;
    }
    interface BracketAnim {
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      dirX: number;
      dirY: number;
      basePosX: number;
      basePosZ: number;
      baseEmissive: number;
    }
    const ticks: TickAnim[] = [];
    const brackets: BracketAnim[] = [];

    let cachedWinW = w0;
    let cachedWinH = h0;
    let wasIdleRendered = false;

    const fitModel = () => {
      if (disposed || !renderer || !model) return;
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      cachedWinW = w;
      cachedWinH = h;
      wasIdleRendered = false;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      const visH = 2 * camZ * Math.tan(THREE.MathUtils.degToRad(fov / 2));
      const visW = visH * (w / h);
      const sx = (visW * FRAME_FIT_SCALE) / Math.max(baseSize.x, 0.001);
      const sy = (visH * FRAME_FIT_SCALE) / Math.max(baseSize.y, 0.001);
      model.scale.set(sx, sy, Math.min(sx, sy));
      model.position.set(-baseCenter.x * sx, -baseCenter.y * sy, -baseCenter.z * Math.min(sx, sy));
      renderer.render(scene, camera);
    };

    let rafId = 0;
    const startTime = performance.now();

    const animate = (now: number) => {
      if (disposed || !renderer || !model) {
        rafId = 0;
        return;
      }
      if (document.hidden || reducedMotion) {
        rafId = 0;
        return;
      }

      // 5.0s periodic cycle: target lock-on contraction + counter-propagating telemetry ripple
      const cycle = ((now - startTime) % 5000) / 1000;
      hudCycleRef.current = cycle / 5;

      // Corner bracket target lock-on (0..0.45s contract inward, 0.45..0.75s hold, 0.75..1.45s release)
      let lockPhase = 0;
      if (cycle < 0.45) {
        const u = cycle / 0.45;
        lockPhase = 1 - Math.pow(1 - u, 3);
      } else if (cycle < 0.75) {
        lockPhase = 1;
      } else if (cycle < 1.45) {
        const u = (cycle - 0.75) / 0.7;
        lockPhase = Math.pow(1 - u, 2);
      }

      for (let i = 0; i < brackets.length; i++) {
        const b = brackets[i];
        b.mesh.position.x = b.basePosX - b.dirX * lockPhase * 0.022;
        b.mesh.position.z = b.basePosZ + b.dirY * lockPhase * 0.022;
        b.mat.emissiveIntensity = b.baseEmissive + lockPhase * 1.45;
      }

      // Counter-propagating symmetric telemetry ripple:
      // Top/Bottom ripple outward from center (0 -> 1); Left/Right ripple inward (1 -> 0)
      const inRipple = cycle < 2.1;
      const frontOut = inRipple ? (cycle / 2.1) * 1.35 : -99;
      const frontIn = inRipple ? 1.15 - (cycle / 2.1) * 1.35 : -99;

      const st = bus.state;
      const winW = cachedWinW;
      const winH = cachedWinH;
      const hasPointer =
        !suppressedRef.current && bus.isEligible() && st.hasPosition && st.active;

      // Skip redundant WebGL renders during the 2.9s resting window when pointer is idle
      if (lockPhase === 0 && !inRipple && !hasPointer && wasIdleRendered) {
        rafId = window.requestAnimationFrame(animate);
        return;
      }

      const sigma = 72 + st.speed * 20;
      const twoSigmaSq = 2 * sigma * sigma;
      const isGateway = !st.palette.flavor || st.palette.flavor === 'gateway';
      if (!isGateway) {
        SCRATCH_ACCENT.set(st.palette.primary);
      }

      for (let i = 0; i < ticks.length; i++) {
        const t = ticks[i];
        const targetFront = t.axis === 'y' ? frontOut : frontIn;
        const dist = Math.abs(t.absNorm - targetFront);
        const boost = inRipple && dist < 0.28 ? Math.cos((dist / 0.28) * (Math.PI / 2)) : 0;

        let g = 0;
        if (hasPointer) {
          const tickScreenPos =
            t.axis === 'y'
              ? winW * 0.5 + t.normX * winW * FRAME_FIT_SCALE
              : winH * 0.5 - t.normY * winH * FRAME_FIT_SCALE;
          const pointerPos = t.axis === 'y' ? st.rx : st.ry;
          const d = tickScreenPos - pointerPos;
          g = Math.exp(-(d * d) / twoSigmaSq);
        }

        const totalBoost = Math.min(1.35, boost + g * (0.85 + 0.35 * st.speed));
        const scaleBoost = 1 + totalBoost * 0.85;
        if (t.axis === 'y') {
          t.mesh.scale.set(t.baseScaleX, t.baseScaleY * scaleBoost, t.mesh.scale.z);
        } else {
          t.mesh.scale.set(t.baseScaleX * scaleBoost, t.baseScaleY, t.mesh.scale.z);
        }
        t.mat.emissiveIntensity = t.baseEmissive + totalBoost * 2.4;

        if (g > 0.04) {
          if (isGateway) {
            if (g > 0.55) {
              SCRATCH_TINT.copy(COLOR_VIOLET).lerp(COLOR_CYAN, (g - 0.55) / 0.45);
            } else {
              SCRATCH_FLANK.copy(st.speed > 0.32 ? COLOR_ROSE : t.baseEmissiveColor);
              SCRATCH_TINT.copy(SCRATCH_FLANK).lerp(COLOR_VIOLET, g / 0.55);
            }
          } else {
            if (g > 0.55) {
              SCRATCH_TINT.copy(SCRATCH_ACCENT).lerp(COLOR_CYAN, (g - 0.55) / 0.45);
            } else {
              SCRATCH_TINT.copy(t.baseEmissiveColor).lerp(SCRATCH_ACCENT, g / 0.55);
            }
          }
          t.mat.emissive.copy(SCRATCH_TINT);
          t.mat.color.copy(SCRATCH_TINT);
          t.wasTinted = true;
        } else if (t.wasTinted) {
          t.mat.emissive.copy(t.baseEmissiveColor);
          t.mat.color.copy(t.baseColor);
          t.wasTinted = false;
        }
      }

      wasIdleRendered = lockPhase === 0 && !inRipple && !hasPointer;
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    const onVisibilityChange = () => {
      if (!document.hidden && !reducedMotion && model && !rafId && !disposed) {
        rafId = window.requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const loader = new GLTFLoader();
    loader.load(
      '/assets/hud_frame.glb',
      (gltf) => {
        if (disposed) return;
        model = gltf.scene;
        model.rotation.x = Math.PI / 2;
        model.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(model);
        box.getSize(baseSize);
        box.getCenter(baseCenter);

        model.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh)) return;
          const n = obj.name || '';
          if (n.startsWith('TB_Tick_') || n.startsWith('LR_Tick_')) {
            const mat = (obj.material as THREE.MeshStandardMaterial).clone();
            obj.material = mat;
            const b = new THREE.Box3().setFromObject(obj);
            const c = new THREE.Vector3();
            b.getCenter(c);
            const isTB = n.startsWith('TB_Tick_');
            ticks.push({
              mesh: obj,
              mat,
              axis: isTB ? 'y' : 'x',
              absNorm: isTB ? Math.abs(c.x) / 0.26 : Math.abs(c.y) / 0.18,
              normX: (c.x - baseCenter.x) / Math.max(baseSize.x, 0.001),
              normY: (c.y - baseCenter.y) / Math.max(baseSize.y, 0.001),
              baseScaleX: obj.scale.x,
              baseScaleY: obj.scale.y,
              baseEmissive: mat.emissiveIntensity ?? 1.0,
              baseEmissiveColor: mat.emissive.clone(),
              baseColor: mat.color.clone(),
              wasTinted: false,
            });
          } else if (n.startsWith('HudBracket') || n.startsWith('HudCornerTick')) {
            const mat = (obj.material as THREE.MeshStandardMaterial).clone();
            obj.material = mat;
            const b = new THREE.Box3().setFromObject(obj);
            const c = new THREE.Vector3();
            b.getCenter(c);
            brackets.push({
              mesh: obj,
              mat,
              dirX: c.x >= 0 ? 1 : -1,
              dirY: c.y >= 0 ? 1 : -1,
              basePosX: obj.position.x,
              basePosZ: obj.position.z,
              baseEmissive: mat.emissiveIntensity ?? 1.0,
            });
          }
        });

        scene.add(model);
        fitModel();
        if (!reducedMotion && !document.hidden) {
          rafId = window.requestAnimationFrame(animate);
        }
      },
      undefined,
      () => {}
    );

    window.addEventListener('resize', fitModel, { passive: true });
    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', fitModel);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }, [ready]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 hidden md:block"
      aria-hidden="true"
    >
      <div ref={containerRef} className="pointer-events-none absolute inset-0" />
      <HudRulerWaveform cycleRef={hudCycleRef} suppressed={suppressed} />
    </div>
  );
};

export default HudViewportFrame;
