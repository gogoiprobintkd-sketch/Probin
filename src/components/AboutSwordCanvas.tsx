import { useEffect, useRef, useState } from 'react';
import type { MutableRefObject } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface AboutSwordCanvasProps {
  scrollProgressRef: MutableRefObject<number>;
  active: boolean;
}

export default function AboutSwordCanvas({
  scrollProgressRef,
  active,
}: AboutSwordCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = Math.max(1, container.clientWidth);
    let height = Math.max(1, container.clientHeight);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.05, 50);
    const updateCameraDistance = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      // Keep full samurai + water slash cleanly framed on both narrow and wide containers
      const dist = aspect < 0.9 ? 2.15 : 1.88;
      camera.aspect = aspect;
      camera.position.set(0, 0.54, dist);
      camera.updateProjectionMatrix();
    };
    updateCameraDistance(width, height);

    // Balanced studio + warm ember rim lighting (matte, never overly shiny)
    scene.add(new THREE.AmbientLight(0xfff4ea, 0.95));

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.0);
    keyLight.position.set(-2.0, 2.4, 2.8);
    scene.add(keyLight);

    const rimOrange = new THREE.DirectionalLight(0xff6b12, 2.2);
    rimOrange.position.set(2.2, 1.5, -2.2);
    scene.add(rimOrange);

    const fillCool = new THREE.DirectionalLight(0xdce8ff, 0.7);
    fillCool.position.set(1.8, 1.0, 2.0);
    scene.add(fillCool);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.50, 0);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = 0.72;
    controls.minPolarAngle = Math.PI * 0.34;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.update();

    const pivot = new THREE.Group();
    scene.add(pivot);

    let disposed = false;
    let isDragging = false;
    const onControlStart = () => {
      isDragging = true;
    };
    const onControlEnd = () => {
      isDragging = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      '/models/sword-about.glb',
      (gltf) => {
        if (disposed) return;
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const center = box.getCenter(new THREE.Vector3());
        root.position.x -= center.x;
        root.position.z -= center.z;
        root.position.y -= box.min.y;

        // Enforce matte finish (no plastic shine)
        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mat = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
            if (mat && 'roughness' in mat) {
              mat.roughness = 0.96;
              mat.metalness = 0.0;
            }
          }
        });

        pivot.add(root);
        setLoaded(true);
        renderer.render(scene, camera);
      },
      undefined,
      () => {
        // Silent fallback: leave fallback WebP visible if WebGL/GLB fails
      }
    );

    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 1 || rect.height < 1) return;
      width = rect.width;
      height = rect.height;
      renderer.setSize(width, height, false);
      updateCameraDistance(width, height);
    });
    ro.observe(container);

    let rafId = 0;
    const startTime = performance.now();
    let currentScrollYaw = 0;

    const animate = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      if (document.hidden || !active) return;

      const t = (now - startTime) * 0.001;
      if (!prefersReduced) {
        // Gentle scroll-linked rotation (±18°) + subtle breathing float
        const p = scrollProgressRef.current;
        const targetYaw = (p - 0.5) * 0.62;
        currentScrollYaw += (targetYaw - currentScrollYaw) * 0.06;
        if (!isDragging) {
          pivot.rotation.y = currentScrollYaw;
        }
        pivot.position.y = Math.sin(t * 1.35) * 0.011;
      }

      controls.update();
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) {
            if (!m) continue;
            const std = m as THREE.MeshStandardMaterial;
            std.map?.dispose();
            m.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [active, scrollProgressRef]);

  return (
    <div
      ref={containerRef}
      className={`h-full w-full cursor-grab transition-opacity duration-700 active:cursor-grabbing ${
        loaded ? 'opacity-100' : 'opacity-0'
      }`}
      aria-label="Interactive 3D samurai model — drag to rotate"
    />
  );
}
