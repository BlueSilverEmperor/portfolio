import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { FlavorMode } from '../data/portfolioData';

interface DeckCard3DProps {
  mode: FlavorMode;
  accentColor: string;
}

export const DeckCard3D: React.FC<DeckCard3DProps> = ({ mode, accentColor }) => {
  const containerRef = useRef<HTMLDivElement>(null);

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

    const w0 = Math.max(container.clientWidth || 200, 140);
    const h0 = Math.max(container.clientHeight || 280, 196);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w0, h0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, w0 / h0, 0.1, 30);
    camera.position.set(0, 0, 4.75);

    scene.add(new THREE.AmbientLight(0xdbeafe, 0.65));

    const keyLight = new THREE.DirectionalLight(0xf0f9ff, 1.9);
    keyLight.position.set(2.2, 3.5, 5.5);
    scene.add(keyLight);

    const accentLight = new THREE.DirectionalLight(new THREE.Color(accentColor), 1.45);
    accentLight.position.set(-2.5, -2.5, 4.0);
    scene.add(accentLight);

    const root = new THREE.Group();
    scene.add(root);

    let disposed = false;
    let loadedCount = 0;
    let isVisible = true;
    let rafId = 0;

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;

    const renderNow = () => {
      if (!disposed && renderer && loadedCount > 0 && isVisible) {
        renderer.render(scene, camera);
      }
    };

    const loader = new GLTFLoader();

    // Load 3D Card Border
    loader.load(
      `/assets/border_${mode}.glb`,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        model.rotation.x = Math.PI / 2;
        model.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(model);
        const sizeVec = new THREE.Vector3();
        box.getSize(sizeVec);
        const center = new THREE.Vector3();
        box.getCenter(center);

        const scaleY = 1.86 / Math.max(sizeVec.y, 0.001);
        const scaleX = 1.38 / Math.max(sizeVec.x, 0.001);
        const normScale = Math.min(scaleX, scaleY);
        model.scale.setScalar(normScale);
        model.position.set(
          -center.x * normScale,
          -center.y * normScale,
          -center.z * normScale
        );

        root.add(model);
        loadedCount += 1;
        renderNow();
      },
      undefined,
      () => {}
    );

    // Load 3D Track Emblem inside the border
    loader.load(
      `/assets/emblem_${mode}.glb`,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        model.rotation.x = Math.PI / 2;
        model.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(model);
        const sizeVec = new THREE.Vector3();
        box.getSize(sizeVec);
        const center = new THREE.Vector3();
        box.getCenter(center);

        const maxDim = Math.max(sizeVec.x, sizeVec.y, sizeVec.z, 0.001);
        const normScale = 0.92 / maxDim;
        model.scale.setScalar(normScale);
        model.position.set(
          -center.x * normScale,
          -center.y * normScale + 0.16,
          -center.z * normScale + 0.05
        );

        root.add(model);
        loadedCount += 1;
        renderNow();
      },
      undefined,
      () => {}
    );

    const renderFrame = () => {
      if (disposed || !renderer) return;
      if (!isVisible || loadedCount === 0) {
        rafId = 0;
        return;
      }

      curRotX += (targetRotX - curRotX) * 0.14;
      curRotY += (targetRotY - curRotY) * 0.14;
      root.rotation.x = curRotX;
      root.rotation.y = curRotY;
      renderer.render(scene, camera);

      if (Math.abs(targetRotX - curRotX) > 0.0005 || Math.abs(targetRotY - curRotY) > 0.0005) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
      }
    };

    const scheduleRender = () => {
      if (!rafId && isVisible && loadedCount > 0 && !disposed) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const cardEl = container.closest('[data-gateway-card]') as HTMLElement | null;
    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion || !finePointer || !cardEl) return;
      const r = cardEl.getBoundingClientRect();
      const nx = (e.clientX - r.left) / Math.max(r.width, 1) - 0.5;
      const ny = (e.clientY - r.top) / Math.max(r.height, 1) - 0.5;
      targetRotY = nx * 0.16;
      targetRotX = -ny * 0.14;
      scheduleRender();
    };
    const onPointerLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
      scheduleRender();
    };

    if (cardEl && finePointer && !reducedMotion) {
      cardEl.addEventListener('pointermove', onPointerMove);
      cardEl.addEventListener('pointerleave', onPointerLeave);
    }

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver((entries) => {
            if (disposed || !renderer) return;
            const entry = entries[0];
            if (!entry) return;
            const w = Math.max(Math.round(entry.contentRect.width), 140);
            const h = Math.max(Math.round(entry.contentRect.height), 196);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
            renderNow();
          })
        : null;
    resizeObserver?.observe(container);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = entry.isIntersecting;
              if (isVisible) {
                renderNow();
              }
            },
            { threshold: 0.05 }
          )
        : null;
    io?.observe(container);

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      io?.disconnect();
      if (cardEl && finePointer && !reducedMotion) {
        cardEl.removeEventListener('pointermove', onPointerMove);
        cardEl.removeEventListener('pointerleave', onPointerLeave);
      }
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }, [mode, accentColor]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-10"
      aria-hidden="true"
    />
  );
};

export default DeckCard3D;
