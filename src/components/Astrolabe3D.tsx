import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface Astrolabe3DProps {
  outerRotateDeg: number;
  innerRotateDeg: number;
  coreScale: number;
  modelUrl?: string;
}

export const Astrolabe3D: React.FC<Astrolabe3DProps> = ({
  outerRotateDeg,
  innerRotateDeg,
  coreScale,
  modelUrl = '/assets/astrolabe_emblem.glb',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollStateRef = useRef({ outerRotateDeg, innerRotateDeg, coreScale });
  scrollStateRef.current = { outerRotateDeg, innerRotateDeg, coreScale };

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
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 380, container.clientHeight || 380);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      (container.clientWidth || 380) / Math.max(container.clientHeight || 380, 1),
      0.1,
      50
    );
    camera.position.set(0, 0, 6.4);

    // 3-point Cyber-Celestial studio lighting
    scene.add(new THREE.AmbientLight(0xe2e8f0, 1.3));

    const keyLight = new THREE.DirectionalLight(0x38bdf8, 2.2);
    keyLight.position.set(3.5, 4.0, 5.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf0f9ff, 1.6);
    fillLight.position.set(-3.0, 2.5, 4.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x818cf8, 1.8);
    rimLight.position.set(0.0, -4.0, 2.5);
    scene.add(rimLight);

    const root = new THREE.Group();
    scene.add(root);

    let outerGroup: THREE.Object3D | null = null;
    let innerGroup: THREE.Object3D | null = null;
    let starGroup: THREE.Object3D | null = null;

    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;

    let disposed = false;
    let rafId = 0;

    const loader = new GLTFLoader();
    loader.load(
      modelUrl,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        // Blender exports Z-up to glTF Y-up, so tilt +90deg on X to face the camera
        model.rotation.x = Math.PI / 2;
        outerGroup = model.getObjectByName('OuterBezelGroup') ?? null;
        innerGroup = model.getObjectByName('InnerRingGroup') ?? null;
        starGroup = model.getObjectByName('StarCoreGroup') ?? null;

        root.scale.setScalar(1.06);
        root.add(model);
        applyTransforms(0);
        renderer?.render(scene, camera);
        if (!reducedMotion && !document.hidden) {
          startLoop();
        }
      },
      undefined,
      () => {
        // Silent fallback if asset cannot load
      }
    );

    const applyTransforms = (elapsedSec: number) => {
      const { outerRotateDeg: oDeg, innerRotateDeg: iDeg, coreScale: cScale } =
        scrollStateRef.current;

      const idleSway = reducedMotion ? 0 : Math.sin(elapsedSec * 0.9) * 0.035;
      currentTiltX += (targetTiltX - currentTiltX) * 0.12;
      currentTiltY += (targetTiltY - currentTiltY) * 0.12;

      root.rotation.x = currentTiltX + idleSway * 0.5;
      root.rotation.y = currentTiltY + idleSway;

      if (outerGroup) {
        outerGroup.rotation.z = THREE.MathUtils.degToRad(oDeg);
      }
      if (innerGroup) {
        innerGroup.rotation.z = THREE.MathUtils.degToRad(iDeg);
      }
      if (starGroup) {
        starGroup.scale.setScalar(cScale);
      }
    };

    const startTime = performance.now();
    const tick = (now: number) => {
      if (disposed || document.hidden || reducedMotion) {
        rafId = 0;
        return;
      }
      applyTransforms((now - startTime) / 1000);
      renderer?.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId || disposed || reducedMotion || document.hidden) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer || reducedMotion) return;
      const r = container.getBoundingClientRect();
      const nx = (e.clientX - r.left) / Math.max(r.width, 1) - 0.5;
      const ny = (e.clientY - r.top) / Math.max(r.height, 1) - 0.5;
      targetTiltY = nx * 0.24;
      targetTiltX = ny * 0.24;
    };

    const onPointerLeave = () => {
      targetTiltX = 0;
      targetTiltY = 0;
    };

    const onResize = () => {
      if (!renderer || !container || disposed) return;
      const w = container.clientWidth || 380;
      const h = Math.max(container.clientHeight || 380, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else if (!reducedMotion) startLoop();
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      disposed = true;
      stopLoop();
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
  }, [modelUrl]);

  return <div ref={containerRef} data-astrolabe-3d="true" className="h-full w-full" />;
};

export default Astrolabe3D;
