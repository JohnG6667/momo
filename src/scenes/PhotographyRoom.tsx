import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { catalog } from '../data/catalog';
import { tourStore } from '../engine/scroll';
import { Workshop, Passage } from './Workshop';
import { opticalState } from '../engine/timeline';

function Surface({
  position,
  size,
  color,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
}) {
  return (
    <mesh position={position} receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  );
}

export default function PhotographyRoom({ onReady }: { onReady: () => void }) {
  const room = useRef<THREE.Group>(null);
  const featured = catalog.series.map((series) =>
    catalog.works.find((w) => w.id === series.coverId)!,
  );
  const textures = useTexture(
    featured.map(
      (work) => `${import.meta.env.BASE_URL}assets/artwork/${work.assetId}/texture.webp`,
    ),
  );
  const { gl, invalidate } = useThree();
  useEffect(() => {
    const apply = () => {
      const { id, p } = tourStore.get();
      if (room.current) {
        const visible =
          ['mirada', 'taller', 'contacto'].includes(id) ||
          (id === 'objetivo' && opticalState(p).nextFloor);
        if (visible !== room.current.visible) {
          gl.shadowMap.needsUpdate = true;
          room.current.visible = visible;
          invalidate();
        }
      }
    };
    apply();
    gl.shadowMap.needsUpdate = true;
    const unsubscribe = tourStore.subscribe(apply);
    gl.domElement.dataset.photosReady = 'true';
    invalidate();
    onReady();
    return () => {
      unsubscribe();
      delete gl.domElement.dataset.photosReady;
    };
  }, [gl, invalidate, onReady]);
  return (
    <group ref={room}>
      <Surface position={[3, 7.05, -31]} size={[16, 0.3, 12]} color="#252a25" />
      <Surface position={[3, 10, -36]} size={[16, 5.6, 0.25]} color="#122820" />
      <Surface position={[-5, 10, -31]} size={[0.25, 5.6, 10]} color="#15251f" />
      <Passage x={11} />
      <Workshop />
      <Surface position={[3, 12.75, -31]} size={[16, 0.2, 12]} color="#111a16" />
      <Surface position={[3, 7.3, -35.8]} size={[16, 0.2, 0.08]} color="#6e715d" />
      {textures.map((texture, i) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        const image = texture.image as HTMLImageElement;
        const width = 3.8,
          height = (width * image.height) / image.width;
        return (
          <group key={featured[i].id} position={[0.8 + i * 6, 9.5, -35.8]}>
            <Surface
              position={[0, 0, -0.015]}
              size={[width + 0.16, height + 0.16, 0.12]}
              color="#292d27"
            />
            <Surface
              position={[0, 0, 0.045]}
              size={[width + 0.07, height + 0.07, 0.025]}
              color="#dbd3c2"
            />
            <mesh position={[0, 0, 0.065]}>
              <planeGeometry args={[width, height]} />
              <meshBasicMaterial map={texture} toneMapped={false} />
            </mesh>
            <Surface
              position={[width / 2 - 0.18, -height / 2 - 0.28, 0]}
              size={[0.36, 0.12, 0.025]}
              color="#dbd3c2"
            />
            <Surface position={[0, 2.5, 0.65]} size={[4.3, 0.045, 0.07]} color="#767362" />
            <mesh position={[0, 2.42, 0.6]} rotation={[0.35, 0, 0]}>
              <cylinderGeometry args={[0.09, 0.07, 0.18, 16]} />
              <meshStandardMaterial color="#343c33" />
            </mesh>
            <pointLight position={[0, 1.5, 1.2]} intensity={8} distance={5} color="#fff6e8" />
          </group>
        );
      })}
      <Surface position={[3, 7.65, -32]} size={[2.8, 0.12, 0.65]} color="#453a2a" />
      {[-1, 1].map((x) => (
        <Surface key={x} position={[3 + x, 7.4, -32]} size={[0.08, 0.5, 0.55]} color="#242b25" />
      ))}
    </group>
  );
}
