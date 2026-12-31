import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { RoundedBox, useTexture } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { tourStore } from '../engine/scroll';
import { smooth } from '../engine/timeline';
import { ArchitecturalMaterial } from './ArchitecturalMaterials';
import { DisplayCase } from './DisplayCase';

type V3 = [number, number, number];
function Solid({
  at,
  size,
  color = '#d6c0a1',
  finish = 'plaster',
  rounded = false,
}: {
  at: V3;
  size: V3;
  color?: string;
  finish?: 'plaster' | 'wood' | 'stone';
  rounded?: boolean;
}) {
  if (rounded)
    return (
      <RoundedBox position={at} args={size} radius={0.018} smoothness={2} castShadow receiveShadow>
        <ArchitecturalMaterial color={color} finish={finish} />
      </RoundedBox>
    );
  return (
    <mesh position={at} receiveShadow castShadow>
      <boxGeometry args={size} />
      <ArchitecturalMaterial color={color} finish={finish} />
    </mesh>
  );
}

export function Mural() {
  const texture = useTexture(`${import.meta.env.BASE_URL}assets/artwork/mural-01/texture.webp`);
  texture.colorSpace = THREE.SRGBColorSpace;
  const mask = useRef<THREE.Mesh>(null);
  const { invalidate } = useThree();
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -1.45);
    for (let i = 0; i <= 48; i++) {
      const y = -1.45 + (i * 2.9) / 48;
      shape.lineTo(Math.sin(i * 1.7) * 0.045 + Math.sin(i * 0.37) * 0.08, y);
    }
    shape.lineTo(6.5, 1.45);
    shape.lineTo(6.5, -1.45);
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, []);
  useEffect(() => {
    let previousReveal = -1;
    const apply = () => {
      const state = tourStore.get();
      const revealed =
        state.id === 'murales'
          ? smooth(0.25, 0.66, state.p)
          : ['ascenso', 'materia', 'objetivo', 'mirada'].includes(state.id)
            ? 1
            : 0;
      if (revealed === previousReveal) return;
      previousReveal = revealed;
      if (mask.current) {
        mask.current.position.x = -3.1 + revealed * 6.4;
        mask.current.visible = revealed < 1;
      }
      invalidate();
    };
    apply();
    return tourStore.subscribe(apply);
  }, [invalidate]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <group position={[6.345, 2.4, -4.8]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh>
        <planeGeometry args={[5.8, 2.9]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <mesh ref={mask} geometry={geometry} position={[-3.1, 0, 0.008]}>
        <ArchitecturalMaterial color="#e7dcc8" finish="plaster" />
      </mesh>
    </group>
  );
}

export function Ceramic({ kind }: { kind: number }) {
  const profile = useMemo(
    () =>
      (kind === 2
        ? [
            [0, 0],
            [0.19, 0.02],
            [0.3, 0.09],
            [0.42, 0.22],
            [0.48, 0.34],
            [0.44, 0.36],
            [0.39, 0.24],
            [0.25, 0.12],
            [0, 0.09],
          ]
        : [
            [0, 0],
            [0.24, 0],
            [0.3, 0.12],
            [0.37, 0.45],
            [0.29, 0.75],
            [0.16, 0.94],
            [0.17, 1.06],
            [0.12, 1.06],
            [0.11, 0.94],
            [0.23, 0.71],
            [0.3, 0.44],
            [0.2, 0.1],
            [0, 0.08],
          ]
      ).map(([r, y]) => new THREE.Vector2(r, y)),
    [kind],
  );
  if (kind === 1)
    return (
      <group>
        <mesh position={[0, 0.42, 0]} scale={[0.36, 0.43, 0.3]} castShadow>
          <sphereGeometry args={[1, 32, 24]} />
          <meshStandardMaterial color="#c48565" roughness={0.83} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh
              position={[s * 0.2, 0.87, 0]}
              rotation={[0, 0, -s * 0.4]}
              scale={[0.1, 0.28, 0.055]}
              castShadow
            >
              <sphereGeometry args={[1, 20, 12]} />
              <meshStandardMaterial color="#71806a" roughness={0.8} />
            </mesh>
            <mesh position={[s * 0.12, 0.47, 0.275]}>
              <sphereGeometry args={[0.024, 12, 8]} />
              <meshStandardMaterial color="#352b24" />
            </mesh>
            <mesh position={[s * 0.2, 0.075, 0.07]} scale={[0.14, 0.08, 0.17]} castShadow>
              <sphereGeometry args={[1, 16, 12]} />
              <meshStandardMaterial color="#a96e50" roughness={0.85} />
            </mesh>
          </group>
        ))}
      </group>
    );
  return (
    <mesh castShadow>
      <latheGeometry
        args={[
          new THREE.SplineCurve(profile)
            .getPoints(96)
            .map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)),
          64,
        ]}
      />
      <meshStandardMaterial
        color={kind === 2 ? '#e6d4ac' : '#a45e45'}
        roughness={kind === 2 ? 0.38 : 0.8}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function StairFlight() {
  const steps = useRef<THREE.InstancedMesh>(null);
  const treads = useRef<THREE.InstancedMesh>(null);
  const supports = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const transform = new THREE.Object3D();
    for (let i = 0; i < 20; i++) {
      transform.position.set(7 + (i + 0.5) * 0.32, (i + 1) * 0.09, -1);
      transform.scale.set(0.32, (i + 1) * 0.18, 2);
      transform.updateMatrix();
      steps.current!.setMatrixAt(i, transform.matrix);
      transform.position.set(7 + (i + 0.5) * 0.32, (i + 1) * 0.18 + 0.012, -1);
      transform.scale.set(0.34, 0.024, 2.04);
      transform.updateMatrix();
      treads.current!.setMatrixAt(i, transform.matrix);
      [-2.05, 0.05].forEach((z, side) => {
        transform.position.set(7 + (i + 0.5) * 0.32, (i + 1) * 0.18 + 0.5, z);
        transform.scale.set(0.025, 1, 0.025);
        transform.updateMatrix();
        supports.current!.setMatrixAt(i * 2 + side, transform.matrix);
      });
    }
    for (const mesh of [steps.current!, supports.current!, treads.current!]) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, []);
  return (
    <>
      <instancedMesh ref={steps} args={[undefined, undefined, 20]} castShadow receiveShadow>
        <boxGeometry />
        <ArchitecturalMaterial color="#d6c0a1" finish="stone" />
      </instancedMesh>
      <instancedMesh ref={treads} args={[undefined, undefined, 20]} castShadow receiveShadow>
        <boxGeometry />
        <ArchitecturalMaterial color="#92724e" finish="wood" />
      </instancedMesh>
      <instancedMesh ref={supports} args={[undefined, undefined, 40]} castShadow receiveShadow>
        <boxGeometry />
        <meshStandardMaterial color="#75664c" metalness={0.35} roughness={0.6} />
      </instancedMesh>
    </>
  );
}

export function UpperGallery() {
  const lights = useRef<THREE.Group>(null);
  const { invalidate, gl } = useThree();
  const lightTarget = useMemo(() => {
    const target = new THREE.Object3D();
    target.position.set(20, 4.8, -4.7);
    return target;
  }, []);
  useEffect(() => {
    let previousStrength = -1;
    const apply = () => {
      const { id, p } = tourStore.get();
      const strength =
        id === 'murales'
          ? smooth(0.66, 0.86, p)
          : ['ascenso', 'materia', 'objetivo'].includes(id)
            ? 1
            : 0;
      if (strength === previousStrength) return;
      previousStrength = strength;
      if (lights.current) {
        if (lights.current.visible !== strength > 0) gl.shadowMap.needsUpdate = true;
        lights.current.visible = strength > 0;
        lights.current.children.forEach((light, i) => {
          (light as THREE.Light).intensity = strength * (i === 0 ? 95 : 24);
        });
        invalidate();
      }
    };
    apply();
    return tourStore.subscribe(apply);
  }, [invalidate, gl]);
  return (
    <group>
      {/* 20 risers of 18 cm, 32 cm tread: 3.6 m rise with an eye-level path. */}
      <StairFlight />
      {[-2.05, 0.05].map((z) => (
        <mesh
          key={z}
          position={[10.2, 2.85, z]}
          rotation={[0, 0, Math.atan2(3.6, 6.4) - Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.036, 0.036, 7.35, 12]} />
          <ArchitecturalMaterial color="#604a32" finish="wood" />
        </mesh>
      ))}
      <Solid at={[18.7, 3.45, -3]} size={[10.6, 0.3, 7]} color="#b79972" finish="wood" />
      <Solid at={[18.7, 6.1, -6.6]} size={[10.6, 5, 0.2]} />
      <Solid at={[24, 6.1, -3]} size={[0.2, 5, 7]} />
      <Solid at={[18.7, 6.1, 0.6]} size={[10.6, 5, 0.2]} color="#e7dcc8" />
      <Solid at={[18.7, 8.6, -3]} size={[10.6, 0.12, 7]} color="#e6d7bd" />
      <Solid at={[18.7, 3.72, -6.46]} size={[10.6, 0.24, 0.08]} color="#b5a184" finish="stone" />
      <Solid at={[20, 7.8, -2.9]} size={[6.5, 0.045, 0.07]} color="#645740" />
      {[17.5, 22.5].map((x) => (
        <Solid key={x} at={[x, 8.17, -2.9]} size={[0.012, 0.7, 0.012]} color="#645740" />
      ))}
      <mesh position={[20, 7.72, -2.9]}>
        <cylinderGeometry args={[0.09, 0.12, 0.12, 20]} />
        <meshStandardMaterial color="#645740" roughness={0.6} />
      </mesh>
      <primitive object={lightTarget} />
      <group ref={lights}>
        <spotLight
          position={[20, 7.7, -2.9]}
          target={lightTarget}
          intensity={95}
          angle={1.05}
          penumbra={0.65}
          distance={12}
          color="#fff4df"
          castShadow
          shadow-mapSize={[512, 512]}
          shadow-camera-near={0.5}
          shadow-camera-far={12}
          shadow-bias={-0.0002}
          shadow-normalBias={0.008}
        />
        <pointLight position={[10.5, 5.4, -1]} intensity={24} distance={10} color="#ffe6c4" />
      </group>
      {[17, 20, 23].map((x, i) => (
        <group key={x} position={[x, 3.6, -4.7]}>
          <Solid at={[0, 0.07, 0]} size={[1.04, 0.14, 1.04]} color="#4e4335" finish="wood" />
          <Solid
            at={[0, 0.66, 0]}
            size={[1.1, 1.08, 1.1]}
            color={i === 1 ? '#ad8867' : '#dac8a8'}
            finish={i === 1 ? 'wood' : 'stone'}
            rounded
          />
          <Solid at={[0, 1.17, 0]} size={[1.3, 0.06, 1.3]} color="#8f7353" finish="wood" rounded />
          <group position={[0, 1.2, 0]}>
            <Ceramic kind={i} />
          </group>
          {i !== 1 && <DisplayCase />}
        </group>
      ))}
    </group>
  );
}
