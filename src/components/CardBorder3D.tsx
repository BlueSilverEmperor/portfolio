import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface CardBorder3DProps {
  modelUrl: string;
  accentColor: string;
}

export const CardBorder3D: React.FC<CardBorder3DProps> = ({ modelUrl, accentColor }) => {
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

    const w0 = Math.max(container.clientWidth || 180, 120);
    const h0 = Math.max(container.clientHeight || 240, 160);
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
    camera.position.set(0, 0, 4.45);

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
    let isLoaded = false;
    let isVisible = true;
    let rafId = 0;

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;

    const loader = new GLTFLoader();
    loader.load(
      modelUrl,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        // Convert Blender Z-up XY-plane build to WebGL Y-up facing camera
        model.rotation.x = Math.PI / 2;
        model.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(model);
        const sizeVec = new THREE.Vector3();
        box.getSize(sizeVec);
        const center = new THREE.Vector3();
        box.getCenter(center);

        const scaleY = 1.90 / Math.max(sizeVec.y, 0.001);
        const scaleX = 1.40 / Math.max(sizeVec.x, 0.001);
        const normScale = Math.min(scaleX, scaleY);
        model.scale.setScalar(normScale);
        model.position.set(
          -center.x * normScale,
          -center.y * normScale,
          -center.z * normScale
        );

        root.add(model);
        isLoaded = true;
        if (renderer) {
          renderer.render(scene, camera);
        }
      },
      undefined,
      () => {}
    );

    const renderFrame = () => {
      if (disposed || !renderer) return;
      if (!isVisible || !isLoaded) {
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
      if (!rafId && isVisible && isLoaded && !disposed) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const cardEl = container.closest('[data-gateway-card]') as HTMLElement | null;
    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion || !finePointer || !cardEl) return;
      const r = cardEl.getBoundingClientRect();
      const nx = (e.clientX - r.left) / Math.max(r.width, 1) - 0.5;
      const ny = (e.clientY - r.top) / Math.max(r.height, 1) - 0.5;
      targetRotY = nx * 0.14;
      targetRotX = -ny * 0.12;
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
            const w = Math.max(Math.round(entry.contentRect.width), 120);
            const h = Math.max(Math.round(entry.contentRect.height), 160);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
            if (isLoaded) renderer.render(scene, camera);
          })
        : null;
    resizeObserver?.observe(container);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = entry.isIntersecting;
              if (isVisible && isLoaded && renderer) {
                renderer.render(scene, camera);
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
  }, [modelUrl, accentColor]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-10"
      aria-hidden="true"
    />
  );
};

export default CardBorder3D;
