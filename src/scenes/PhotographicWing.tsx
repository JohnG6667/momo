import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { tourStore } from '../engine/scroll';
import { opticalState } from '../engine/timeline';

const PhotographyRoom = lazy(() => import('./PhotographyRoom'));

/** Original unbranded camera. Its eight iris blades depend only on scroll progress. */
function CameraObject() {
  const { invalidate } = useThree();
  const blades = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(33);
        for (let j = 0; j <= 8; j++) {
          const angle = ((i + j / 8) * Math.PI) / 4;
          positions[(j + 1) * 3] = Math.cos(angle) * 0.232;
          positions[(j + 1) * 3 + 1] = Math.sin(angle) * 0.232;
        }
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setIndex(Array.from({ length: 9 }, (_, j) => [0, j + 1, j + 2]).flat());
        // Every blade remains planar; fixed normals also cover vertices collapsed at closure.
        geometry.setAttribute(
          'normal',
          new THREE.BufferAttribute(
            Float32Array.from({ length: 33 }, (_, n) => (n % 3 === 2 ? 1 : 0)),
            3,
          ),
        );
        geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0.24);
        return geometry;
      }),
    [],
  );
  useEffect(() => {
    let previousClosure = -1;
    const apply = () => {
      const { id, p } = tourStore.get();
      const closure = id === 'objetivo' ? opticalState(p).closure : id === 'mirada' ? 1 : 0;
      if (closure === previousClosure) return;
      previousClosure = closure;
      blades.forEach((geometry, i) => {
        const radius = 0.15 * (1 - closure);
        const positions = geometry.getAttribute('position') as THREE.BufferAttribute;
        for (const [index, angle] of [
          [0, (i * Math.PI) / 4 - 0.2],
          [10, ((i + 1) * Math.PI) / 4 - 0.2],
        ]) {
          positions.setXYZ(index, Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
        }
        positions.needsUpdate = true;
      });
      invalidate();
    };
    apply();
    return tourStore.subscribe(apply);
  }, [invalidate, blades]);
  useEffect(() => () => blades.forEach((geometry) => geometry.dispose()), [blades]);
  return (
    <group position={[21.5, 5.3, 0]} rotation={[0, Math.PI, 0]}>
      <mesh position={[0, -0.99, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.05, 1.42, 0.7]} />
        <meshStandardMaterial color="#a38765" roughness={0.85} />
      </mesh>
      <mesh castShadow>
        <boxGeometry args={[0.85, 0.55, 0.3]} />
        <meshStandardMaterial color="#38443c" roughness={0.73} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[0.85, 0.08, 0.32]} />
        <meshStandardMaterial color="#857f6c" metalness={0.7} roughness={0.38} />
      </mesh>
      <mesh position={[-0.28, 0, 0.17]}>
        <boxGeometry args={[0.16, 0.44, 0.07]} />
        <meshStandardMaterial color="#121916" roughness={0.95} />
      </mesh>
      <mesh position={[0.05, 0.31, 0]}>
        <boxGeometry args={[0.24, 0.13, 0.24]} />
        <meshStandardMaterial color="#383e37" metalness={0.4} roughness={0.5} />
      </mesh>
      {[-0.29, 0.3].map((x) => (
        <mesh key={x} position={[x, 0.32, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.07, 24]} />
          <meshStandardMaterial color="#686a5c" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0.03, 0, 0.3]}>
        <cylinderGeometry args={[0.25, 0.25, 0.36, 64, 1, true]} />
        <meshStandardMaterial
          color="#242b28"
          metalness={0.55}
          roughness={0.36}
          side={THREE.DoubleSide}
        />
      </mesh>
      {[0.2, 0.24, 0.28, 0.32, 0.36, 0.4, 0.45, 0.49].map((z, i) => (
        <mesh key={z} position={[0.03, 0, z]}>
          <torusGeometry args={[0.245, i === 7 ? 0.022 : 0.008, 8, 64]} />
          <meshStandardMaterial
            color={i === 7 ? '#a99c7d' : '#424a42'}
            metalness={0.7}
            roughness={0.35}
          />
        </mesh>
      ))}
      <mesh position={[0.03, 0, 0.43]}>
        <circleGeometry args={[0.24, 64]} />
        <meshBasicMaterial color="#080d0b" toneMapped={false} />
      </mesh>
      <group position={[0.03, 0, 0.47]}>
        {blades.map((geometry, i) => (
          <mesh geometry={geometry} key={i}>
            <meshStandardMaterial
              color={i % 2 ? '#41483e' : '#515747'}
              metalness={0.65}
              roughness={0.42}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>
      <mesh position={[0.03, 0, 0.5]}>
        <circleGeometry args={[0.222, 64]} />
        <meshStandardMaterial
          color="#749689"
          transparent
          opacity={0.08}
          depthWrite={false}
          metalness={0.5}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

export function PhotographicWing({ onReady }: { onReady: () => void }) {
  const cameraStage = useRef<THREE.Group>(null);
  const cameraLight = useRef<THREE.PointLight>(null);
  useEffect(() => {
    const apply = () => {
      const { id, p } = tourStore.get();
      if (cameraStage.current)
        cameraStage.current.visible =
          !['mirada', 'taller', 'contacto'].includes(id) &&
          !(id === 'objetivo' && opticalState(p).nextFloor);
      if (cameraLight.current) cameraLight.current.visible = id === 'materia' || id === 'objetivo';
    };
    apply();
    return tourStore.subscribe(apply);
  }, []);
  const [loadRoom, setLoadRoom] = useState(() =>
    ['materia', 'objetivo', 'mirada', 'taller', 'contacto'].includes(tourStore.get().id),
  );
  useEffect(() => {
    if (loadRoom) return;
    return tourStore.subscribe(() => {
      if (['materia', 'objetivo', 'mirada', 'taller', 'contacto'].includes(tourStore.get().id))
        setLoadRoom(true);
    });
  }, [loadRoom]);
  return (
    <>
      <group ref={cameraStage}>
        <CameraObject />
        <pointLight
          ref={cameraLight}
          position={[20.5, 6.5, -2]}
          intensity={5}
          distance={4}
          color="#e3ece5"
        />
      </group>
      {loadRoom && (
        <Suspense fallback={null}>
          <PhotographyRoom onReady={onReady} />
        </Suspense>
      )}
    </>
  );
}
