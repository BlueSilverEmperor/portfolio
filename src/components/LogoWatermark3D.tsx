import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface LogoWatermark3DProps {
  modelUrl: string;
  accentColor: string;
}

const OUTER_PREFIXES = [
  'Outer',
  'Armor_',
  'Rivet_',
  'CardSplit_',
  'Clamp',
  'Tick_',
];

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

export const LogoWatermark3D: React.FC<LogoWatermark3DProps> = ({
  modelUrl,
  accentColor,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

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

    const w0 = container.clientWidth || window.innerWidth;
    const h0 = Math.max(container.clientHeight || window.innerHeight, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w0, h0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w0 / h0, 0.1, 40);
    camera.position.set(0, 0, 4.6);

    scene.add(new THREE.AmbientLight(0xdbeafe, 0.55));

    const keyLight = new THREE.DirectionalLight(0xf0f9ff, 1.45);
    keyLight.position.set(2.5, 4.0, 5.5);
    scene.add(keyLight);

    const accentLight = new THREE.DirectionalLight(new THREE.Color(accentColor), 1.4);
    accentLight.position.set(-3.0, -2.5, 4.0);
    scene.add(accentLight);

    const root = new THREE.Group();
    scene.add(root);

    // Separate concentric layers so components revolve independently on scroll
    const outerLayer = new THREE.Group();
    const innerLayer = new THREE.Group();
    const coreLayer = new THREE.Group();

    let astrolabeOuter: THREE.Object3D | null = null;
    let astrolabeInner: THREE.Object3D | null = null;
    let astrolabeCore: THREE.Object3D | null = null;
    let usesAstrolabeGroups = false;

    let disposed = false;
    let rafId = 0;
    let current = 0;
    let target = 0;

    const computeScrollProgress = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      return Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    };

    const applyScrollRevolve = (progressVal: number) => {
      const eased = 1 - Math.pow(1 - progressVal, 2);
      const outerRad = THREE.MathUtils.degToRad(eased * 72);
      const innerRad = THREE.MathUtils.degToRad(-eased * 54);
      const coreScale = 1 + eased * 0.14;

      if (usesAstrolabeGroups) {
        if (astrolabeOuter) astrolabeOuter.rotation.z = outerRad;
        if (astrolabeInner) astrolabeInner.rotation.z = innerRad;
        if (astrolabeCore) astrolabeCore.scale.setScalar(coreScale);
      } else {
        outerLayer.rotation.z = outerRad;
        innerLayer.rotation.z = innerRad;
        coreLayer.scale.setScalar(coreScale);
      }
    };

    const loader = new GLTFLoader();
    loader.load(
      modelUrl,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;

        const gOuter = model.getObjectByName('OuterBezelGroup');
        const gInner = model.getObjectByName('InnerRingGroup');
        const gStar = model.getObjectByName('StarCoreGroup');

        if (gOuter && gInner && gStar) {
          usesAstrolabeGroups = true;
          astrolabeOuter = gOuter;
          astrolabeInner = gInner;
          astrolabeCore = gStar;
          model.rotation.x = Math.PI / 2;
          root.add(model);
        } else {
          // Partition EmblemRoot children into outer bezel, inner dial, and centerpiece layers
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
        }

        target = computeScrollProgress();
        current = target;
        applyScrollRevolve(current);
        renderer?.render(scene, camera);
      },
      undefined,
      () => {
        // Silent fallback if asset cannot load
      }
    );

    const tick = () => {
      if (disposed || document.hidden || reducedMotion) {
        rafId = 0;
        return;
      }
      const diff = target - current;
      if (Math.abs(diff) < 0.0008) {
        current = target;
        applyScrollRevolve(current);
        renderer?.render(scene, camera);
        rafId = 0;
        return;
      }
      current += diff * 0.14;
      applyScrollRevolve(current);
      renderer?.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = computeScrollProgress();
      if (reducedMotion) {
        current = target;
        applyScrollRevolve(current);
        renderer?.render(scene, camera);
        return;
      }
      if (!document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      if (!renderer || !container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(container.clientHeight || window.innerHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };

    const onVisibilityChange = () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && !reducedMotion) {
        onScroll();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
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

  return (
    <div
      ref={containerRef}
      data-logo-watermark="true"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-[0.08] [mask-image:radial-gradient(circle_at_center,black_38%,transparent_82%)]"
    />
  );
};

export default LogoWatermark3D;
