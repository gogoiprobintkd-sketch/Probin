import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

interface LiveBustCanvasProps {
  variant?: 'hero' | 'finale';
  active: boolean;
  opacity: number;
}

interface BustMeshProps {
  variant: 'hero' | 'finale';
  isMobile: boolean;
  isTouch: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

function BustModel({ variant, isMobile, isTouch, pointerRef }: BustMeshProps) {
  const gltf = useLoader(GLTFLoader, '/models/probin-web.glb', (loader) => {
    loader.setMeshoptDecoder(MeshoptDecoder);
  });

  const groupRef = useRef<THREE.Group>(null);
  const baseYaw = variant === 'hero' && !isMobile ? -0.18 : 0;
  const baseX = variant === 'hero' && !isMobile ? 0.36 : 0;
  const baseY = isMobile ? -0.06 : 0;

  const clonedScene = useMemo(() => {
    const root = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(root);
    const center = box.getCenter(new THREE.Vector3());
    root.position.x -= center.x;
    root.position.z -= center.z;
    root.position.y -= box.min.y;
    return root;
  }, [gltf.scene]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const t = state.clock.getElapsedTime();

    // Slow breathing float
    group.position.y = baseY + Math.sin(t * 1.45) * 0.008;

    // Target head rotation: max ±15° yaw (~0.26 rad), ±6° pitch (~0.105 rad)
    let targetYaw = baseYaw;
    let targetPitch = 0;

    if (isTouch) {
      targetYaw = baseYaw + Math.sin(t * 0.7) * 0.14;
      targetPitch = Math.sin(t * 0.5) * 0.04;
    } else {
      targetYaw = baseYaw + pointerRef.current.x * 0.26;
      targetPitch = -pointerRef.current.y * 0.105;
    }

    const damp = 1 - Math.exp(-5.5 * Math.min(delta, 0.05));
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetYaw, damp);
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetPitch, damp);
  });

  return (
    <group ref={groupRef} position={[baseX, baseY, 0]} rotation={[0, baseYaw, 0]}>
      <primitive object={clonedScene} />
    </group>
  );
}

function CameraRig({ variant, isMobile }: { variant: 'hero' | 'finale'; isMobile: boolean }) {
  const { camera } = useThree();
  useEffect(() => {
    const z = isMobile ? 2.18 : variant === 'hero' ? 1.62 : 1.66;
    const y = isMobile ? 0.50 : 0.57;
    camera.position.set(0, y, z);
    camera.lookAt(0, isMobile ? 0.48 : 0.54, 0);
    camera.updateProjectionMatrix();
  }, [camera, variant, isMobile]);
  return null;
}

export default function LiveBustCanvas({
  variant = 'hero',
  active,
  opacity,
}: LiveBustCanvasProps) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [isTouch, setIsTouch] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    const onVis = () => setTabHidden(document.hidden);
    setIsTouch(window.matchMedia('(pointer: coarse)').matches);

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const shouldAnimate = active && !tabHidden && opacity > 0.02;

  // Ring position matches head center
  const ringLeft = variant === 'hero' && !isMobile ? '68%' : '50%';
  const ringTop = isMobile ? '44%' : '42%';

  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-200"
      style={{ opacity }}
    >
      {/* Matching fiery sunset glow backdrop behind the live 3D bust */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            variant === 'hero'
              ? 'radial-gradient(circle at 70% 50%, rgba(255, 198, 41, 0.34) 0%, rgba(255, 107, 18, 0.24) 24%, rgba(140, 35, 11, 0.28) 46%, rgba(10, 9, 8, 0.96) 76%)'
              : 'radial-gradient(circle at 50% 42%, rgba(255, 198, 41, 0.38) 0%, rgba(255, 107, 18, 0.22) 28%, rgba(90, 22, 9, 0.32) 52%, rgba(10, 9, 8, 0.98) 80%)',
          backgroundColor: '#0A0908',
        }}
      />

      {/* Thin glowing fire-gradient ring behind the head (slow spin) */}
      <div
        aria-hidden="true"
        className="fire-ring-spin absolute rounded-full"
        style={{
          left: ringLeft,
          top: ringTop,
          width: isMobile ? '280px' : '420px',
          height: isMobile ? '280px' : '420px',
          padding: '2.5px',
          background: 'conic-gradient(from 0deg, #E8262B, #FF6B12, #FFC629, #FF6B12, #E8262B)',
          WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 1.5px))',
          mask: 'radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 1.5px))',
          filter: 'drop-shadow(0 0 18px rgba(255, 107, 18, 0.55))',
          opacity: 0.78,
        }}
      />

      <Canvas
        frameloop={shouldAnimate ? 'always' : 'demand'}
        dpr={[1, 2]}
        camera={{ fov: 32, near: 0.05, far: 50, position: [0, 0.57, 1.62] }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.NoToneMapping,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        className="relative z-10 h-full w-full"
      >
        <CameraRig variant={variant} isMobile={isMobile} />
        <ambientLight color="#ffe6cc" intensity={0.85} />
        <directionalLight color="#fff0db" intensity={3.2} position={[-2.2, 1.9, 2.6]} />
        <directionalLight color="#ff6b12" intensity={6.0} position={[2.1, 1.5, -1.8]} />
        <directionalLight color="#e8262b" intensity={5.0} position={[-2.1, 1.2, -1.9]} />
        <directionalLight color="#ffcfa8" intensity={1.1} position={[1.5, 0.8, 2.4]} />
        <Suspense fallback={null}>
          <BustModel
            variant={variant}
            isMobile={isMobile}
            isTouch={isTouch}
            pointerRef={pointerRef}
          />
        </Suspense>
      </Canvas>

      {/* Second guard: soft black gradient fading bottom 15% so cut base is never seen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[16%]"
        style={{
          background: 'linear-gradient(to top, #0A0908 0%, rgba(10, 9, 8, 0.72) 48%, rgba(10, 9, 8, 0) 100%)',
        }}
      />
    </div>
  );
}
