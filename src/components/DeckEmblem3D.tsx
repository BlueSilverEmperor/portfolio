import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface DeckEmblem3DProps {
  modelUrl: string;
  accentColor: string;
  outerRotateDeg?: number;
  innerRotateDeg?: number;
  coreScale?: number;
  onLoaded?: () => void;
}

const OUTER_PREFIXES = ['Outer', 'Armor_', 'Rivet_', 'CardSplit_', 'Clamp', 'Tick_'];
const INNER_PREFIXES = [
  'Mid',
  'KernelInner',
  'SecSecond',
  'SecInner',
  'SecCardTick_',
  'SecDiagTick_',
  'SecSilverRivet_',
  'SecSidePip_',
  'AsuraDial',
  'StackSecond',
  'StackRivet_',
  'StackInner',
  'SpatialInner',
  'CardTab',
  'InnerTealTick_',
  'InnerCross_',
];

export const DeckEmblem3D: React.FC<DeckEmblem3DProps> = ({
  modelUrl,
  accentColor,
  outerRotateDeg = 0,
  innerRotateDeg = 0,
  coreScale = 1,
  onLoaded,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollStateRef = useRef({ outerRotateDeg, innerRotateDeg, coreScale });
  scrollStateRef.current = { outerRotateDeg, innerRotateDeg, coreScale };
  const onLoadedRef = useRef(onLoaded);
  onLoadedRef.current = onLoaded;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const finePointer =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: fine)').matches;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'default',
      });
    } catch {
      return;
    }

    const size = Math.max(container.clientWidth || 180, 120);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 30);
    camera.position.set(0, 0, 6.25);

    scene.add(new THREE.AmbientLight(0xdbeafe, 0.55));

    const keyLight = new THREE.DirectionalLight(0xf0f9ff, 1.85);
    keyLight.position.set(2.5, 4.0, 5.5);
    scene.add(keyLight);

    const accentLight = new THREE.DirectionalLight(new THREE.Color(accentColor), 1.35);
    accentLight.position.set(-3.0, -2.5, 4.0);
    scene.add(accentLight);

    const root = new THREE.Group();
    scene.add(root);

    const outerLayer = new THREE.Group();
    const innerLayer = new THREE.Group();
    const coreLayer = new THREE.Group();

    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;
    let isVisible = true;
    let disposed = false;
    let rafId = 0;

    const loader = new GLTFLoader();
    loader.load(
      modelUrl,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        const emblemRoot = model.getObjectByName('EmblemRoot') ?? model;
        const children = [...emblemRoot.children];
        for (const child of children) {
          const n = child.name;
          if (OUTER_PREFIXES.some((p) => n.startsWith(p))) {
            outerLayer.add(child);
          } else if (INNER_PREFIXES.some((p) => n.startsWith(p))) {
            innerLayer.add(child);
          } else {
            coreLayer.add(child);
          }
        }
        const holder = new THREE.Group();
        holder.rotation.x = Math.PI / 2;
        holder.add(outerLayer, innerLayer, coreLayer);
        root.add(holder);
        renderer?.render(scene, camera);
        onLoadedRef.current?.();
        if (!reducedMotion && !document.hidden && isVisible) {
          startLoop();
        }
      },
      undefined,
      () => {
        // Silent fallback
      }
    );

    const startTime = performance.now();
    const tick = (now: number) => {
      if (disposed || document.hidden || reducedMotion || !isVisible) {
        rafId = 0;
        return;
      }
      const t = (now - startTime) / 1000;
      const sway = Math.sin(t * 0.85) * 0.04;
      currentTiltX += (targetTiltX - currentTiltX) * 0.12;
      currentTiltY += (targetTiltY - currentTiltY) * 0.12;
      root.rotation.x = currentTiltX + sway * 0.5;
      root.rotation.y = currentTiltY + sway;

      const { outerRotateDeg: oDeg, innerRotateDeg: iDeg, coreScale: cScale } =
        scrollStateRef.current;
      outerLayer.rotation.z = THREE.MathUtils.degToRad(oDeg);
      innerLayer.rotation.z = THREE.MathUtils.degToRad(iDeg);
      coreLayer.scale.setScalar(cScale);

      renderer?.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId || disposed || reducedMotion || document.hidden || !isVisible) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = entry.isIntersecting;
              if (isVisible) startLoop();
              else stopLoop();
            },
            { threshold: 0.05 }
          )
        : null;
    observer?.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer || reducedMotion) return;
      const r = container.getBoundingClientRect();
      const nx = (e.clientX - r.left) / Math.max(r.width, 1) - 0.5;
      const ny = (e.clientY - r.top) / Math.max(r.height, 1) - 0.5;
      targetTiltY = nx * 0.28;
      targetTiltX = ny * 0.28;
    };

    const onPointerLeave = () => {
      targetTiltX = 0;
      targetTiltY = 0;
    };

    const onResize = () => {
      if (!renderer || !container || disposed) return;
      const w = Math.max(container.clientWidth || 180, 120);
      const h = Math.max(container.clientHeight || 180, 120);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      disposed = true;
      stopLoop();
      observer?.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) m?.dispose();
        }
      });
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, [modelUrl, accentColor]);

  return <div ref={containerRef} data-deck-emblem-3d="true" className="h-full w-full" />;
};

export default DeckEmblem3D;
