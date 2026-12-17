import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

interface LiveBustCanvasProps {
  variant?: 'hero' | 'finale';
  active: boolean;
  opacity: number;
}

interface ProjectedRing {
  xPct: number;
  yPct: number;
  diameterPx: number;
}

interface BustMeshProps {
  variant: 'hero' | 'finale';
  isMobile: boolean;
  isTouch: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

function getFraming(variant: 'hero' | 'finale', isMobile: boolean) {
  if (variant === 'finale') {
    if (isMobile) {
      // Mobile finale: full head + hair in top ~48%, contact block cleanly below
      return { baseX: 0, baseY: 0, baseYaw: 0, camY: 0.34, camZ: 2.55, lookY: 0.34 };
    }
    // Desktop finale: ~6% space above hair (y=0.98), chin (y=0.36) at ~52% screen height
    return { baseX: 0, baseY: 0, baseYaw: 0, camY: 0.39, camZ: 2.35, lookY: 0.39 };
  }
  if (isMobile) {
    // Mobile hero: full face + hair in top ~52%, headline + CTAs cleanly in bottom ~45%
    return { baseX: 0, baseY: 0, baseYaw: 0, camY: 0.34, camZ: 2.55, lookY: 0.34 };
  }
  // Desktop hero: right ~45%, matches Film 1 end frame pixel-for-pixel
  return { baseX: 0.36, baseY: 0, baseYaw: -0.18, camY: 0.57, camZ: 1.62, lookY: 0.54 };
}

function BustModel({ variant, isMobile, isTouch, pointerRef }: BustMeshProps) {
  const gltf = useLoader(GLTFLoader, '/models/probin-web.glb', (loader) => {
    loader.setMeshoptDecoder(MeshoptDecoder);
  });

  const groupRef = useRef<THREE.Group>(null);
  const elapsedRef = useRef(0);
  const { baseX, baseY, baseYaw } = getFraming(variant, isMobile);

  const clonedScene = useMemo(() => {
    const root = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(root);
    const center = box.getCenter(new THREE.Vector3());
    root.position.x -= center.x;
    root.position.z -= center.z;
    root.position.y -= box.min.y;
    return root;
  }, [gltf.scene]);

  useFrame((_state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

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

    const damp = 1 - Math.exp(-5.5 * dt);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetYaw, damp);
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetPitch, damp);
  });

  return (
    <group ref={groupRef} position={[baseX, baseY, 0]} rotation={[0, baseYaw, 0]}>
      <primitive object={clonedScene} />
    </group>
  );
}

function CameraAndRingProjector({
  variant,
  isMobile,
  onProject,
}: {
  variant: 'hero' | 'finale';
  isMobile: boolean;
  onProject: (ring: ProjectedRing) => void;
}) {
  const { camera, size } = useThree();

  useEffect(() => {
    const { baseX, baseY, camY, camZ, lookY } = getFraming(variant, isMobile);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.aspect = size.width / Math.max(1, size.height);
    }
    camera.position.set(0, camY, camZ);
    camera.lookAt(0, lookY, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);

    // Project real 3D head center and rim offset to screen coordinates
    const headX = baseX + (isMobile ? 0.036 : 0);
    const headCenter = new THREE.Vector3(headX, baseY + 0.64, 0);
    const headEdge = new THREE.Vector3(headX, baseY + 0.64 + 0.35, 0);

    headCenter.project(camera);
    headEdge.project(camera);

    const xPct = (headCenter.x * 0.5 + 0.5) * 100;
    const yPct = (-headCenter.y * 0.5 + 0.5) * 100;
    const edgeYPct = (-headEdge.y * 0.5 + 0.5) * 100;
    const radiusPx = Math.abs(yPct - edgeYPct) * 0.01 * size.height;
    const maxW = isMobile ? size.width * 0.80 : size.width * 0.85;
    const diameterPx = Math.max(180, Math.min(maxW, Math.round(radiusPx * 2)));

    onProject({ xPct, yPct, diameterPx });
  }, [camera, size.width, size.height, variant, isMobile, onProject]);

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
  const [ring, setRing] = useState<ProjectedRing>({
    xPct: variant === 'hero' ? 68 : 50,
    yPct: 40,
    diameterPx: 360,
  });

  const handleProject = useCallback((next: ProjectedRing) => {
    setRing((prev) =>
      Math.abs(prev.xPct - next.xPct) < 0.05 &&
      Math.abs(prev.yPct - next.yPct) < 0.05 &&
      Math.abs(prev.diameterPx - next.diameterPx) < 1
        ? prev
        : next
    );
  }, []);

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

  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-200"
      style={{ opacity }}
    >
      {/* Matching fiery sunset glow centered on the projected head position */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at ${ring.xPct}% ${ring.yPct}%, rgba(255, 198, 41, 0.34) 0%, rgba(255, 107, 18, 0.22) 24%, rgba(120, 28, 10, 0.26) 46%, rgba(10, 9, 8, 0.98) 76%)`,
          backgroundColor: '#0A0908',
        }}
      />

      {/* Thin glowing fire-gradient ring projected onto the exact 3D head center */}
      <div
        aria-hidden="true"
        className="fire-ring-spin absolute rounded-full"
        style={{
          left: `${ring.xPct}%`,
          top: `${ring.yPct}%`,
          width: `${ring.diameterPx}px`,
          height: `${ring.diameterPx}px`,
          padding: '2.5px',
          background: 'conic-gradient(from 0deg, #E8262B, #FF6B12, #FFC629, #FF6B12, #E8262B)',
          WebkitMask:
            'radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 1.5px))',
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
        <CameraAndRingProjector
          variant={variant}
          isMobile={isMobile}
          onProject={handleProject}
        />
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

      {/* Bottom fade guard so the cut base is never visible */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20"
        style={{
          height: variant === 'finale' || isMobile ? '44%' : '18%',
          background:
            variant === 'finale' || isMobile
              ? 'linear-gradient(to top, #0A0908 0%, #0A0908 42%, rgba(10, 9, 8, 0.85) 68%, rgba(10, 9, 8, 0) 100%)'
              : 'linear-gradient(to top, #0A0908 0%, rgba(10, 9, 8, 0.72) 48%, rgba(10, 9, 8, 0) 100%)',
        }}
      />
    </div>
  );
}
