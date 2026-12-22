import { Suspense } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

function Box({
  at,
  size,
  color = '#d6c7ac',
}: {
  at: [number, number, number];
  size: [number, number, number];
  color?: string;
}) {
  return (
    <mesh position={at}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.8} />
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
  const texture = useTexture(`/assets/context/${id}/texture.webp`);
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
  return (
    <group>
      <Box at={[22.5, 7.05, -30.5]} size={[23, 0.3, 11]} color="#c7b596" />
      <Box at={[17, 10, -36]} size={[12, 5.6, 0.25]} />
      <Box at={[22.5, 12.8, -30.5]} size={[23, 0.15, 11]} color="#e9dfca" />
      <Passage x={23} />
      <Box at={[34, 10, -30.5]} size={[0.25, 5.6, 11]} />
      <Box at={[22.5, 10, -25]} size={[23, 5.6, 0.25]} />
      <Suspense fallback={null}>
        <ContextPrint id="studio-01" x={16.3} />
        <ContextPrint id="studio-02" x={20.7} />
      </Suspense>
      <Box at={[17.2, 8, -33.4]} size={[4.8, 0.14, 1.2]} color="#735236" />
      {[15.2, 19.2].map((x) => (
        <Box key={x} at={[x, 7.6, -33.4]} size={[0.12, 0.8, 1]} color="#54432e" />
      ))}
      {[15.8, 16.5, 18.6].map((x, i) => (
        <group key={x} position={[x, 8.08, -33.4]}>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.13, 0.1, 0.32, 24]} />
            <meshStandardMaterial color={i === 1 ? '#9d6047' : '#d1c3a3'} />
          </mesh>
          {[0, 1, 2].map((j) => (
            <mesh key={j} position={[(j - 1) * 0.055, 0.43, 0]} rotation={[0, 0, (j - 1) * 0.15]}>
              <cylinderGeometry args={[0.012, 0.015, 0.5, 8]} />
              <meshStandardMaterial color="#5e4830" />
            </mesh>
          ))}
        </group>
      ))}
      <Box at={[17.5, 8.09, -33.3]} size={[0.75, 0.03, 0.55]} color="#eee2ca" />
      <pointLight position={[17, 11, -32]} intensity={22} distance={10} color="#fff1d6" />
      {/* Solid wall surrounds a recessed window; the opening is never crossed by the camera. */}
      <Box at={[24.9, 10, -36]} size={[3.8, 5.6, 0.3]} />
      <Box at={[32.5, 10, -36]} size={[3, 5.6, 0.3]} />
      <Box at={[28.9, 7.7, -36]} size={[4.2, 1, 0.3]} />
      <Box at={[28.9, 12.2, -36]} size={[4.2, 1.2, 0.3]} />
      <mesh position={[28.9, 9.9, -36.2]}>
        <planeGeometry args={[4.2, 3.5]} />
        <meshBasicMaterial color="#f6edcf" toneMapped={false} />
      </mesh>
      {[26.8, 28.9, 31].map((x) => (
        <Box key={x} at={[x, 9.9, -35.85]} size={[0.08, 3.6, 0.18]} color="#8b7a58" />
      ))}
      <Box at={[28.9, 9.9, -35.84]} size={[4.2, 0.06, 0.18]} color="#8b7a58" />
      <Box at={[29, 7.65, -34]} size={[3.2, 0.12, 0.65]} color="#9a805a" />
      {[27.7, 30.3].map((x) => (
        <Box key={x} at={[x, 7.4, -34]} size={[0.12, 0.5, 0.55]} color="#736143" />
      ))}
      <pointLight position={[29, 10.5, -34.5]} intensity={38} distance={12} color="#fff5da" />
    </group>
  );
}
