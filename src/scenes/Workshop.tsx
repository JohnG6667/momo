import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { RoundedBox, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { ArchitecturalMaterial } from './ArchitecturalMaterials';
import { tourStore } from '../engine/scroll';
import { smooth } from '../engine/timeline';

const taskIntensity = [28, 75];
const windowIntensity = [65, 450];

function Box({
  at,
  size,
  color = '#d6c7ac',
  finish = 'plaster',
  rounded = false,
}: {
  at: [number, number, number];
  size: [number, number, number];
  color?: string;
  finish?: 'plaster' | 'wood' | 'stone';
  rounded?: boolean;
}) {
  if (rounded)
    return (
      <RoundedBox position={at} args={size} radius={0.025} smoothness={2} castShadow receiveShadow>
        <ArchitecturalMaterial relief color={color} finish={finish} />
      </RoundedBox>
    );
  return (
    <mesh position={at} castShadow receiveShadow>
      <boxGeometry args={size} />
      <ArchitecturalMaterial relief color={color} finish={finish} />
    </mesh>
  );
}
export function Passage({ x }: { x: number }) {
  return (
    <group>
      <Box at={[x, 10, -33]} size={[0.25, 5.6, 6]} color="#c8b99d" />
      <Box at={[x, 10, -25.9]} size={[0.25, 5.6, 1.8]} color="#c8b99d" />
      <Box at={[x, 11.7, -28.2]} size={[0.25, 2, 2.8]} color="#c8b99d" />
      {[-29.65, -26.75].map((z) => (
        <Box key={z} at={[x, 8.95, z]} size={[0.35, 3.5, 0.1]} color="#806c50" />
      ))}
    </group>
  );
}
function ContextPrint({ id, x }: { id: string; x: number }) {
  const texture = useTexture(`${import.meta.env.BASE_URL}assets/context/${id}/texture.webp`);
  texture.colorSpace = THREE.SRGBColorSpace;
  const source = texture.image as HTMLImageElement;
  const h = (3 * source.height) / source.width;
  return (
    <group position={[x, 9.7, -35.7]}>
      <Box at={[0, 0, -0.03]} size={[3.12, h + 0.12, 0.06]} color="#76654c" />
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={[3, h]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}
export function Workshop() {
  const taskLights = useRef<THREE.Group>(null);
  const windowLights = useRef<THREE.Group>(null);
  const { gl, invalidate } = useThree();
  useEffect(() => {
    const apply = () => {
      const { id, p } = tourStore.get();
      const taskBlend =
        id === 'mirada'
          ? smooth(0.74, 1, p)
          : id === 'taller'
            ? 1
            : id === 'contacto'
              ? 1 - smooth(0.03, 0.4, p)
              : 0;
      const windowBlend = id === 'contacto' ? 1 : id === 'taller' ? smooth(0.72, 1, p) : 0;
      for (const [group, blend, intensities] of [
        [taskLights.current, taskBlend, taskIntensity],
        [windowLights.current, windowBlend, windowIntensity],
      ] as const) {
        if (!group) continue;
        const visible = blend > 0;
        if (group.visible !== visible) {
          group.visible = visible;
          gl.shadowMap.needsUpdate = true;
          invalidate();
        }
        group.children.forEach((child, index) => {
          const light = child as THREE.Light;
          const intensity = intensities[index] * blend;
          if (light.intensity === intensity) return;
          light.intensity = intensity;
          invalidate();
        });
      }
    };
    apply();
    return tourStore.subscribe(apply);
  }, [gl, invalidate]);
  const windowWall = useMemo(() => {
    const wall = new THREE.Shape();
    wall.moveTo(23, 7.2);
    wall.lineTo(34, 7.2);
    wall.lineTo(34, 12.8);
    wall.lineTo(23, 12.8);
    wall.closePath();
    const opening = new THREE.Path();
    opening.moveTo(26.8, 8.2);
    opening.lineTo(26.8, 11.6);
    opening.lineTo(31, 11.6);
    opening.lineTo(31, 8.2);
    opening.closePath();
    wall.holes.push(opening);
    return wall;
  }, []);
  const tableTarget = useMemo(() => {
    const target = new THREE.Object3D();
    target.position.set(17.2, 8, -33.4);
    return target;
  }, []);
  const sunlightTarget = useMemo(() => {
    const target = new THREE.Object3D();
    target.position.set(24, 7.2, -27);
    return target;
  }, []);
  return (
    <>
      <group>
        <Box at={[22.5, 7.05, -30.5]} size={[23, 0.3, 11]} color="#c7b596" finish="stone" />
        <Box at={[17, 10, -36]} size={[12, 5.6, 0.25]} />
        <Box at={[22.5, 12.8, -30.5]} size={[23, 0.15, 11]} color="#e9dfca" />
        <Passage x={23} />
        <Box at={[34, 10, -30.5]} size={[0.25, 5.6, 11]} />
        <Box at={[22.5, 10, -25]} size={[23, 5.6, 0.25]} />
        <Suspense fallback={null}>
          <ContextPrint id="studio-01" x={16.3} />
          <ContextPrint id="studio-02" x={20.7} />
        </Suspense>
        <Box at={[17.2, 8, -33.4]} size={[4.8, 0.14, 1.2]} color="#57402d" finish="wood" rounded />
        {[15.2, 19.2].map((x) => (
          <Box key={x} at={[x, 7.6, -33.4]} size={[0.12, 0.8, 1]} color="#433629" finish="wood" />
        ))}
        {[15.8, 16.5, 18.6].map((x, i) => (
          <group key={x} position={[x, 8.08, -33.4]}>
            <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.13, 0.1, 0.32, 32, 1, true]} />
              <meshStandardMaterial color={i === 1 ? '#9d6047' : '#d1c3a3'} />
            </mesh>
            <mesh position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.123, 0.009, 8, 32]} />
              <meshStandardMaterial color={i === 1 ? '#ad745b' : '#ded0b1'} roughness={0.75} />
            </mesh>
            <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.11, 32]} />
              <meshStandardMaterial color="#493c2e" />
            </mesh>
            {[0, 1, 2].map((j) => (
              <group
                key={j}
                position={[(j - 1) * 0.055, 0.43, 0]}
                rotation={[0, 0, (j - 1) * 0.15]}
              >
                <mesh castShadow>
                  <cylinderGeometry args={[0.009, 0.013, 0.4, 8]} />
                  <meshStandardMaterial color="#5e4830" />
                </mesh>
                <mesh position={[0, 0.22, 0]}>
                  <cylinderGeometry args={[0.012, 0.012, 0.045, 8]} />
                  <meshStandardMaterial color="#a99b7f" metalness={0.65} roughness={0.4} />
                </mesh>
                <mesh position={[0, 0.27, 0]} scale={[1, 1, 0.5]}>
                  <cylinderGeometry args={[0.009, 0.012, 0.055, 8]} />
                  <meshStandardMaterial color="#382e24" roughness={0.95} />
                </mesh>
              </group>
            ))}
          </group>
        ))}
        <Box at={[17.5, 8.09, -33.3]} size={[0.75, 0.03, 0.55]} color="#eee2ca" />
        <Box at={[17.2, 11.65, -32.5]} size={[0.025, 2.3, 0.025]} color="#514634" />
        <mesh position={[17.2, 10.55, -32.5]}>
          <cylinderGeometry args={[0.09, 0.3, 0.16, 32]} />
          <meshStandardMaterial color="#776345" metalness={0.55} roughness={0.45} />
        </mesh>
        <primitive object={tableTarget} />
        <group ref={taskLights}>
          <pointLight
            position={[17, 11, -32]}
            intensity={taskIntensity[0]}
            distance={10}
            color="#fff1d6"
          />
          <spotLight
            position={[17.2, 10.42, -32.5]}
            target={tableTarget}
            intensity={taskIntensity[1]}
            angle={0.95}
            penumbra={0.65}
            distance={8}
            color="#fff0d9"
            castShadow
            shadow-mapSize={[512, 512]}
            shadow-bias={-0.0002}
            shadow-normalBias={0.005}
          />
        </group>
        <Box at={[17, 7.32, -35.8]} size={[12, 0.24, 0.08]} color="#aa987b" finish="stone" />
        <Box at={[17, 12.4, -35.75]} size={[12, 0.09, 0.16]} color="#b6a286" />
        {/* Solid wall surrounds a recessed window; the opening is never crossed by the camera. */}
        <mesh position={[0, 0, -36.15]} castShadow receiveShadow>
          <extrudeGeometry args={[windowWall, { depth: 0.3, bevelEnabled: false }]} />
          <ArchitecturalMaterial relief color="#d6c7ac" finish="plaster" />
        </mesh>
        <mesh position={[28.9, 9.9, -36.2]}>
          <planeGeometry args={[4.2, 3.5]} />
          <meshBasicMaterial color="#f6edcf" toneMapped={false} />
        </mesh>
        {[26.8, 28.9, 31].map((x) => (
          <Box
            key={x}
            at={[x, 9.9, -35.85]}
            size={[0.08, 3.6, 0.18]}
            color="#66563e"
            finish="wood"
          />
        ))}
        <Box at={[28.9, 9.9, -35.84]} size={[4.2, 0.06, 0.18]} color="#8b7a58" />
        <Box
          at={[28.9, 8.15, -35.8]}
          size={[4.4, 0.12, 0.65]}
          color="#ddd0b5"
          finish="stone"
          rounded
        />
        <Box at={[29, 7.65, -34]} size={[3.2, 0.12, 0.65]} color="#806244" finish="wood" rounded />
        {[27.7, 30.3].map((x) => (
          <Box key={x} at={[x, 7.4, -34]} size={[0.12, 0.5, 0.55]} color="#736143" />
        ))}
        <primitive object={sunlightTarget} />
        {/* Cached window shadow: mullions project real geometry onto the floor. */}
        <group ref={windowLights}>
          <pointLight
            position={[29, 10.5, -34.5]}
            intensity={windowIntensity[0]}
            distance={12}
            color="#fff5da"
          />
          <spotLight
            position={[31, 12, -40]}
            target={sunlightTarget}
            intensity={windowIntensity[1]}
            angle={0.65}
            penumbra={0.15}
            decay={2}
            distance={30}
            color="#fff0cf"
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.0002}
            shadow-normalBias={0.006}
          />
        </group>
      </group>
    </>
  );
}
