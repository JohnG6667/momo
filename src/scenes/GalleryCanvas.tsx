import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { RoundedBox, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { viewPose, opticalState, smooth } from '../engine/timeline';
import { tourStore } from '../engine/scroll';
import { catalog } from '../data/catalog';
import { Mural, UpperGallery } from './Expansion';
import { PhotographicWing } from './PhotographicWing';
import { DoorOrnament } from './DoorOrnament';
import { initialPixelRatio, RenderBudget } from './RenderBudget';
import { ArchitecturalMaterials, ArchitecturalMaterial } from './ArchitecturalMaterials';

type V3 = [number, number, number];

function Block({
  at,
  size,
  color = '#e7dcc8',
  finish = 'plaster',
  rounded = false,
  ...rest
}: {
  at: V3;
  size: V3;
  color?: string;
  finish?: 'plaster' | 'wood' | 'stone';
  rounded?: boolean;
  name?: string;
  rotation?: V3;
}) {
  if (rounded)
    return (
      <RoundedBox
        position={at}
        args={size}
        radius={0.012}
        smoothness={2}
        receiveShadow
        castShadow
        {...rest}
      >
        <ArchitecturalMaterial color={color} finish={finish} />
      </RoundedBox>
    );
  return (
    <mesh position={at} receiveShadow castShadow {...rest}>
      <boxGeometry args={size} />
      <ArchitecturalMaterial color={color} finish={finish} />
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
      <ArchitecturalMaterial color="#cfc1a6" finish="stone" />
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
  const { invalidate } = useThree();
  useEffect(() => {
    const surfaces: {
      material: THREE.MeshStandardMaterial;
      target: THREE.Color;
      start: THREE.Color;
    }[] = [];
    const finishes: Record<string, string> = {
      'door-base': '#182d27',
      'door-edge': '#2b4438',
      'door-handle': '#b69555',
    };
    groupRef.current?.traverse((object) => {
      if (object instanceof THREE.Mesh && finishes[object.name])
        surfaces.push({
          material: object.material as THREE.MeshStandardMaterial,
          target: new THREE.Color(finishes[object.name]),
          start: new THREE.Color(object.name === 'door-handle' ? '#211f1d' : '#e7dcc8'),
        });
    });
    let previous = -1;
    const apply = () => {
      const { id, p } = tourStore.get();
      const amount = id === 'entrada' ? smooth(0.36, 0.6, p) : 1;
      if (amount === previous) return;
      previous = amount;
      surfaces.forEach(({ material, start, target }) =>
        material.color.copy(start).lerp(target, amount),
      );
      invalidate();
    };
    apply();
    return tourStore.subscribe(apply);
  }, [groupRef, invalidate]);
  return (
    <group ref={groupRef} position={[side * 1.8, 0, 0.85]}>
      <group position={[-side * 0.9, 0, 0]}>
        <Block
          name="door-base"
          at={[0, 1.45, 0]}
          size={[1.79, 2.9, 0.13]}
          color="#182d27"
          finish="wood"
          rounded
        />
        {[0.5, 1.6, 2.55].map((y, i) => (
          <group key={y}>
            <Block
              name="door-edge"
              at={[0, y, 0.08]}
              size={[1.48, i === 1 ? 1.5 : 0.45, 0.06]}
              color="#2b4438"
              finish="wood"
              rounded
            />
            <Block
              name="door-base"
              at={[0, y, 0.115]}
              size={[1.36, i === 1 ? 1.38 : 0.33, 0.018]}
              color="#182d27"
              finish="wood"
            />
          </group>
        ))}
        <mesh name="door-handle" position={[side * 0.59, 1.35, 0.18]}>
          <cylinderGeometry args={[0.023, 0.023, 0.35, 12]} />
          <meshStandardMaterial color="#b69555" metalness={0.75} roughness={0.3} />
        </mesh>
        <DoorOrnament />
      </group>
    </group>
  );
}

function Painting({ assetId, x }: { assetId: string; x: number }) {
  const map = useTexture(`${import.meta.env.BASE_URL}assets/artwork/${assetId}/texture.webp`);
  map.colorSpace = THREE.SRGBColorSpace;
  const source = map.image as HTMLImageElement;
  const ratio = source.width / source.height;
  const h = 2.1;
  const w = h * ratio;
  return (
    <group position={[x, 2, -8.75]}>
      <Block
        at={[0, 0, -0.07]}
        size={[w + 0.25, h + 0.25, 0.1]}
        color="#4c3826"
        finish="wood"
        rounded
      />
      <Block at={[0, 0, -0.005]} size={[w + 0.19, h + 0.19, 0.035]} color="#a88c54" />
      <Block at={[0, 0, 0.01]} size={[w + 0.16, h + 0.16, 0.018]} color="#e8deca" />
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
      <Block at={[w / 2 - 0.12, -h / 2 - 0.25, 0]} size={[0.24, 0.08, 0.02]} color="#eee7d9" />
      <Block at={[0, 1.4, 0.15]} size={[0.48, 0.035, 0.18]} color="#675332" />
      <Block at={[0, 1.32, 0.23]} size={[0.58, 0.055, 0.07]} color="#8c7750" rounded />
    </group>
  );
}

function Floor() {
  const joints = useRef<THREE.InstancedMesh>(null);
  const { invalidate } = useThree();
  useEffect(() => {
    if (!joints.current) return;
    const transform = new THREE.Object3D();
    // All stone joints share geometry and material: one draw call instead of 34.
    for (let i = 0; i < 34; i++) {
      const cross = i >= 17;
      transform.position.set(cross ? -12 + (i - 17) * 1.5 : 0, 0, cross ? -1 : -13 + i * 1.5);
      transform.scale.set(cross ? 0.008 : 30, 0.002, cross ? 30 : 0.008);
      transform.updateMatrix();
      joints.current.setMatrixAt(i, transform.matrix);
    }
    joints.current.instanceMatrix.needsUpdate = true;
    joints.current.computeBoundingSphere();
    invalidate();
  }, [invalidate]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -1]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <ArchitecturalMaterial color="#c8b89e" finish="stone" />
      </mesh>
      <instancedMesh ref={joints} args={[undefined, undefined, 34]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#b5a58c" roughness={1} />
      </instancedMesh>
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
  const wallLight = useRef<THREE.SpotLight>(null);
  const firstFloorFill = useRef<THREE.PointLight>(null);
  const archPaint = useRef<THREE.MeshStandardMaterial>(null);
  const archTrim = useRef<THREE.MeshStandardMaterial>(null);
  const doorPalette = useMemo(
    () => ({
      paper: new THREE.Color('#e7dcc8'),
      forest: new THREE.Color('#182d27'),
      ink: new THREE.Color('#211f1d'),
      brass: new THREE.Color('#b69555'),
    }),
    [],
  );
  const wallTarget = useMemo(() => {
    const target = new THREE.Object3D();
    target.position.set(0, 2, -8.8);
    return target;
  }, []);
  const { camera, invalidate, gl, size } = useThree();
  const lastOpening = useRef(-1);
  useEffect(() => {
    // Lighting is static. Only the moving door leaves invalidate the shadow atlas.
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    let lastVisualState = '';
    const apply = () => {
      const state = tourStore.get();
      const upper =
        ['mirada', 'taller', 'contacto'].includes(state.id) ||
        (state.id === 'objetivo' && opticalState(state.p).nextFloor);
      const firstFloor = ['entrada', 'vestibulo', 'trazo', 'murales'].includes(state.id);
      const galleryBlend = firstFloor
        ? state.id === 'murales'
          ? 1 - smooth(0.86, 1, state.p)
          : 1
        : 0;
      const pose = viewPose(state.id, state.p, size.width < 700);
      if (size.width <= 600) {
        // A fixed drawing buffer is cropped by CSS. Match the former virtual viewport
        // with projection alone, avoiding resize/layout work on every scroll event.
        const reveal = state.id === 'entrada' ? smooth(0.45, 0.98, state.p) : 1;
        const viewHeight = innerHeight * 0.47 * (1 - reveal) + (innerHeight - 350) * reveal;
        pose.fov = THREE.MathUtils.radToDeg(
          2 *
            Math.atan(
              (Math.tan(THREE.MathUtils.degToRad(pose.fov) / 2) * size.height) / viewHeight,
            ),
        );
      }
      const opening = state.id === 'entrada' ? smooth(0.62, 0.84, state.p) : 1;
      const doorBlend = state.id === 'entrada' ? smooth(0.36, 0.6, state.p) : 1;
      // DOM progress continues during a reading pause; the unchanged 3D view can sleep.
      gl.domElement.dataset.scene = state.id;
      gl.domElement.dataset.progress = state.p.toFixed(4);
      const visualState = [
        state.id,
        ...pose.position,
        ...pose.target,
        pose.fov,
        opening,
        doorBlend,
        upper,
        galleryBlend,
      ].join('|');
      if (visualState === lastVisualState) return;
      lastVisualState = visualState;
      archPaint.current?.color.copy(doorPalette.paper).lerp(doorPalette.forest, doorBlend);
      archTrim.current?.color.copy(doorPalette.ink).lerp(doorPalette.brass, doorBlend);
      if (ambient.current) ambient.current.intensity = upper ? 0.45 : 1.1 - galleryBlend * 0.3;
      if (hemisphere.current)
        hemisphere.current.intensity = upper ? 0.65 : 1.1 - galleryBlend * 0.2;
      if (wallLight.current) wallLight.current.visible = firstFloor;
      if (firstFloorFill.current)
        firstFloorFill.current.visible = firstFloor || state.id === 'ascenso';
      if (lowerFloors.current)
        lowerFloors.current.visible =
          !['mirada', 'taller', 'contacto'].includes(state.id) &&
          !(state.id === 'objetivo' && opticalState(state.p).nextFloor);
      camera.position.set(...pose.position);
      camera.lookAt(...pose.target);
      const perspective = camera as THREE.PerspectiveCamera;
      perspective.fov = pose.fov;
      perspective.updateProjectionMatrix();
      if (opening !== lastOpening.current) {
        gl.shadowMap.needsUpdate = true;
        lastOpening.current = opening;
      }
      if (left.current) left.current.rotation.y = -opening * Math.PI * 0.53;
      if (right.current) right.current.rotation.y = opening * Math.PI * 0.53;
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
  }, [camera, gl, invalidate, size.width, size.height, onReady, onLost, doorPalette]);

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
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-12}
          shadow-camera-right={12}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
          shadow-camera-near={0.5}
          shadow-camera-far={45}
          shadow-bias={-0.0004}
          shadow-normalBias={0.02}
        />
        <pointLight
          ref={firstFloorFill}
          position={[0, 4, -5]}
          intensity={28}
          distance={15}
          color="#ffead0"
        />
        <primitive object={wallTarget} />
        <spotLight
          ref={wallLight}
          position={[0, 4.8, -6.3]}
          target={wallTarget}
          intensity={55}
          angle={1.15}
          penumbra={0.75}
          distance={9}
          color="#fff5e7"
        />
        <Floor />
        <Block at={[-7, 3.5, 0.6]} size={[10.4, 7, 0.5]} />
        <Block at={[7, 3.5, 0.6]} size={[10.4, 7, 0.5]} />
        <Block at={[0, 6, 0.6]} size={[3.6, 2.6, 0.5]} />
        <Arch z={0.85} />
        <mesh position={[0, 2.9, 0.79]}>
          <circleGeometry args={[1.8, 48, 0, Math.PI]} />
          <meshStandardMaterial ref={archPaint} color="#182d27" roughness={0.75} />
        </mesh>
        <mesh position={[0, 2.9, 0.86]}>
          <torusGeometry args={[1.45, 0.012, 8, 48, Math.PI]} />
          <meshStandardMaterial ref={archTrim} color="#b69555" metalness={0.5} roughness={0.5} />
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
        <Block at={[0, 4.8, -8.79]} size={[13, 0.075, 0.12]} color="#c6b89e" finish="stone" />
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
          <Block at={[0, 0.52, 0]} size={[1.8, 0.12, 0.55]} color="#513d2b" finish="wood" rounded />
          {[-0.7, 0.7].map((x) => (
            <Block key={x} at={[x, 0.25, 0]} size={[0.1, 0.5, 0.4]} color="#342c23" finish="wood" />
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
  const [pixelRatio, setPixelRatio] = useState(initialPixelRatio);
  const reduceResolution = useCallback(() => {
    // Keep the chosen budget through reading pauses to avoid resolution oscillation.
    setPixelRatio((current) => Math.min(current, Math.max(0.6, current * 0.8)));
  }, []);
  useEffect(() => {
    const resize = () => setPixelRatio(initialPixelRatio());
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  return (
    <div className="gallery-canvas" aria-hidden="true">
      <Canvas
        resize={{ offsetSize: true }}
        shadows={{ type: THREE.PCFShadowMap }}
        frameloop="demand"
        dpr={pixelRatio}
        camera={{ position: [0, 2, 9], fov: 44, near: 0.03 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        fallback={null}
      >
        <RenderBudget onSlow={reduceResolution} />
        <Suspense fallback={null}>
          <ArchitecturalMaterials>
            <World onReady={onReady} onLost={onLost} onPhotosReady={onPhotosReady} />
          </ArchitecturalMaterials>
        </Suspense>
      </Canvas>
      <div className="optical-curtain" />
    </div>
  );
}
