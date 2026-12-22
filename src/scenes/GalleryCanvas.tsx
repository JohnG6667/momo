import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { viewPose, opticalState, smooth } from '../engine/timeline';
import { tourStore } from '../engine/scroll';
import { catalog } from '../data/catalog';
import { Mural, UpperGallery } from './Expansion';
import { PhotographicWing } from './PhotographicWing';

type V3 = [number, number, number];

function Block({
  at,
  size,
  color = '#e7dcc8',
  ...rest
}: {
  at: V3;
  size: V3;
  color?: string;
  rotation?: V3;
}) {
  return (
    <mesh position={at} receiveShadow castShadow {...rest}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.86} />
    </mesh>
  );
}

function Arch({ z, radius = 1.8 }: { z: number; radius?: number }) {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-radius - 0.22, 0);
    s.lineTo(-radius - 0.22, 2.9);
    s.absarc(0, 2.9, radius + 0.22, Math.PI, 0, true);
    s.lineTo(radius + 0.22, 0);
    s.lineTo(radius, 0);
    s.lineTo(radius, 2.9);
    s.absarc(0, 2.9, radius, 0, Math.PI, false);
    s.lineTo(-radius, 0);
    s.closePath();
    return s;
  }, [radius]);
  return (
    <mesh position={[0, 0, z]} castShadow receiveShadow>
      <extrudeGeometry
        args={[
          shape,
          {
            depth: 0.28,
            bevelEnabled: true,
            bevelSize: 0.035,
            bevelThickness: 0.025,
            bevelSegments: 2,
            steps: 1,
          },
        ]}
      />
      <meshStandardMaterial color="#cfc1a6" roughness={0.8} />
    </mesh>
  );
}

function DoorLeaf({
  side,
  groupRef,
}: {
  side: -1 | 1;
  groupRef: React.RefObject<THREE.Group | null>;
}) {
  return (
    <group ref={groupRef} position={[side * 1.8, 0, 0.85]}>
      <group position={[-side * 0.9, 0, 0]}>
        <Block at={[0, 1.45, 0]} size={[1.79, 2.9, 0.13]} color="#182d27" />
        {[0.5, 1.6, 2.55].map((y, i) => (
          <group key={y}>
            <Block at={[0, y, 0.08]} size={[1.48, i === 1 ? 1.5 : 0.45, 0.06]} color="#233e33" />
            <Block at={[0, y, 0.115]} size={[1.36, i === 1 ? 1.38 : 0.33, 0.018]} color="#182d27" />
          </group>
        ))}
        <mesh position={[side * 0.59, 1.35, 0.18]}>
          <cylinderGeometry args={[0.023, 0.023, 0.35, 12]} />
          <meshStandardMaterial color="#b69555" metalness={0.75} roughness={0.3} />
        </mesh>
        <BotanicalRelief />
      </group>
    </group>
  );
}

function BotanicalRelief() {
  const stem = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.12, 0.9, 0.14),
        new THREE.Vector3(0.1, 1.45, 0.14),
        new THREE.Vector3(-0.07, 2.18, 0.14),
      ]),
    [],
  );
  return (
    <group>
      <mesh>
        <tubeGeometry args={[stem, 24, 0.009, 6, false]} />
        <meshStandardMaterial color="#b69555" metalness={0.6} roughness={0.45} />
      </mesh>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh
          key={i}
          position={[i % 2 ? 0.11 : -0.12, 1 + i * 0.16, 0.14]}
          rotation={[0, 0, i % 2 ? -0.65 : 0.65]}
          scale={[0.075, 0.19, 0.012]}
        >
          <sphereGeometry args={[1, 12, 8]} />
          <meshStandardMaterial color="#a88c54" metalness={0.5} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function Painting({ assetId, x }: { assetId: string; x: number }) {
  const map = useTexture(`/assets/artwork/${assetId}/texture.webp`);
  map.colorSpace = THREE.SRGBColorSpace;
  const source = map.image as HTMLImageElement;
  const ratio = source.width / source.height;
  const h = 2.1;
  const w = h * ratio;
  return (
    <group position={[x, 2, -8.75]}>
      <Block at={[0, 0, -0.07]} size={[w + 0.22, h + 0.22, 0.1]} color="#4c3826" />
      <Block at={[0, 0, -0.005]} size={[w + 0.12, h + 0.12, 0.035]} color="#b69555" />
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
      <Block at={[w / 2 - 0.12, -h / 2 - 0.25, 0]} size={[0.24, 0.08, 0.02]} color="#eee7d9" />
      <Block at={[0, 1.4, 0.15]} size={[0.48, 0.035, 0.18]} color="#675332" />
    </group>
  );
}

function Floor() {
  const texture = useMemo(() => {
    const size = 128;
    const bytes = new Uint8Array(size * size * 4);
    for (let i = 0; i < size * size; i++) {
      const noise = Math.sin(i * 73.23) * 43758.5453;
      const n = (noise - Math.floor(noise)) * 10;
      bytes[i * 4] = 183 + n;
      bytes[i * 4 + 1] = 165 + n;
      bytes[i * 4 + 2] = 139 + n;
      bytes[i * 4 + 3] = 255;
    }
    const t = new THREE.DataTexture(bytes, size, size);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(25, 25);
    t.needsUpdate = true;
    return t;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -1]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial map={texture} roughness={0.8} />
      </mesh>
      {Array.from({ length: 17 }, (_, i) => (
        <Block key={i} at={[0, 0, -13 + i * 1.5]} size={[30, 0.002, 0.012]} color="#b6a68e" />
      ))}
      {Array.from({ length: 17 }, (_, i) => (
        <Block key={i} at={[-12 + i * 1.5, 0, -1]} size={[0.012, 0.002, 30]} color="#b6a68e" />
      ))}
    </group>
  );
}

function World({
  onReady,
  onLost,
  onPhotosReady,
}: {
  onReady: () => void;
  onLost: () => void;
  onPhotosReady: () => void;
}) {
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const lowerFloors = useRef<THREE.Group>(null);
  const ambient = useRef<THREE.AmbientLight>(null);
  const hemisphere = useRef<THREE.HemisphereLight>(null);
  const { camera, invalidate, gl, size } = useThree();
  const lastOpening = useRef(-1);
  useEffect(() => {
    // Lighting is static. Only the moving door leaves invalidate the shadow atlas.
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    const apply = () => {
      const state = tourStore.get();
      const upper =
        ['mirada', 'taller', 'contacto'].includes(state.id) ||
        (state.id === 'objetivo' && opticalState(state.p).nextFloor);
      if (ambient.current) ambient.current.intensity = upper ? 0.45 : 1.1;
      if (hemisphere.current) hemisphere.current.intensity = upper ? 0.65 : 1.1;
      if (lowerFloors.current)
        lowerFloors.current.visible =
          !['mirada', 'taller', 'contacto'].includes(state.id) &&
          !(state.id === 'objetivo' && opticalState(state.p).nextFloor);
      const pose = viewPose(state.id, state.p, size.width < 700);
      camera.position.set(...pose.position);
      camera.lookAt(...pose.target);
      const perspective = camera as THREE.PerspectiveCamera;
      perspective.fov = pose.fov;
      perspective.updateProjectionMatrix();
      const opening = state.id === 'entrada' ? smooth(0.62, 0.84, state.p) : 1;
      if (opening !== lastOpening.current) {
        gl.shadowMap.needsUpdate = true;
        lastOpening.current = opening;
      }
      if (left.current) left.current.rotation.y = -opening * Math.PI * 0.53;
      if (right.current) right.current.rotation.y = opening * Math.PI * 0.53;
      gl.domElement.dataset.scene = state.id;
      gl.domElement.dataset.progress = state.p.toFixed(4);
      invalidate();
    };
    apply();
    onReady();
    const unsub = tourStore.subscribe(apply);
    const lost = (event: Event) => {
      event.preventDefault();
      onLost();
    };
    gl.domElement.addEventListener('webglcontextlost', lost);
    return () => {
      unsub();
      gl.domElement.removeEventListener('webglcontextlost', lost);
    };
  }, [camera, gl, invalidate, size.width, onReady, onLost]);

  return (
    <>
      <color attach="background" args={['#ede3d0']} />
      <ambientLight ref={ambient} intensity={1.1} color="#fff3df" />
      <hemisphereLight ref={hemisphere} args={['#fff9ed', '#8b7760', 1.1]} />
      <PhotographicWing onReady={onPhotosReady} />
      <group ref={lowerFloors}>
        <directionalLight
          position={[-4, 9, 6]}
          intensity={2.5}
          color="#fff1d6"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-12}
          shadow-camera-right={12}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0004}
        />
        <pointLight position={[0, 4, -5]} intensity={28} distance={15} color="#ffead0" />
        <Floor />
        <Block at={[-7, 3.5, 0.6]} size={[10.4, 7, 0.5]} />
        <Block at={[7, 3.5, 0.6]} size={[10.4, 7, 0.5]} />
        <Block at={[0, 6, 0.6]} size={[3.6, 2.6, 0.5]} />
        <Arch z={0.85} />
        <mesh position={[0, 2.9, 0.79]}>
          <circleGeometry args={[1.8, 48, 0, Math.PI]} />
          <meshStandardMaterial color="#182d27" roughness={0.75} />
        </mesh>
        <mesh position={[0, 2.9, 0.86]}>
          <torusGeometry args={[1.45, 0.012, 8, 48, Math.PI]} />
          <meshStandardMaterial color="#b69555" metalness={0.5} roughness={0.5} />
        </mesh>
        <DoorLeaf side={-1} groupRef={left} />
        <DoorLeaf side={1} groupRef={right} />
        <Block at={[0, 2.7, -9]} size={[13, 5.4, 0.3]} />
        <Block at={[-6.5, 2.7, -4.5]} size={[0.3, 5.4, 9]} />
        <Block at={[6.5, 2.7, -5.55]} size={[0.3, 5.4, 6.9]} />
        <Suspense fallback={null}>
          <Mural />
        </Suspense>
        <UpperGallery />
        <Block at={[0, 5.3, -4.5]} size={[13, 0.2, 9]} />
        <Block at={[0, 0.12, -8.8]} size={[13, 0.24, 0.08]} color="#c6b89e" />
        {[-5.6].map((x) => (
          <group key={x}>
            <Block at={[x, 2.65, -3]} size={[0.35, 5.3, 0.35]} color="#cec0a7" />
            <Block at={[x, 0.13, -3]} size={[0.5, 0.26, 0.5]} color="#b9a98f" />
          </group>
        ))}
        {catalog.works.slice(0, 3).map((work, i) => (
          <Painting key={work.id} assetId={work.assetId} x={-3 + i * 3} />
        ))}
        <group position={[-4.6, 0, -1.8]}>
          <Block at={[0, 0.95, 0]} size={[0.75, 1.9, 0.75]} color="#c8b89a" />
          <mesh position={[0, 2.23, 0]} castShadow>
            <torusGeometry args={[0.27, 0.11, 16, 40]} />
            <meshStandardMaterial color="#ad6247" roughness={0.85} />
          </mesh>
        </group>
        <group position={[-2.3, 0, -2.2]}>
          <Block at={[0, 0.52, 0]} size={[1.8, 0.12, 0.55]} color="#513d2b" />
          {[-0.7, 0.7].map((x) => (
            <Block key={x} at={[x, 0.25, 0]} size={[0.1, 0.5, 0.4]} color="#342c23" />
          ))}
        </group>
      </group>
    </>
  );
}

export default function GalleryCanvas({
  onReady,
  onLost,
  onPhotosReady,
}: {
  onReady: () => void;
  onLost: () => void;
  onPhotosReady: () => void;
}) {
  return (
    <div className="gallery-canvas" aria-hidden="true">
      <Canvas
        shadows={{ type: THREE.PCFShadowMap }}
        frameloop="demand"
        dpr={[1, 1.5]}
        camera={{ position: [0, 2, 9], fov: 44, near: 0.03 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        fallback={null}
      >
        <Suspense fallback={null}>
          <World onReady={onReady} onLost={onLost} onPhotosReady={onPhotosReady} />
        </Suspense>
      </Canvas>
      <div className="optical-curtain" />
    </div>
  );
}
