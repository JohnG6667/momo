import { useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ornament } from '../data/ornament';
import { tourStore } from '../engine/scroll';
import { smooth } from '../engine/timeline';

export function DoorOrnament() {
  const volume = useRef<THREE.Group>(null);
  const { invalidate } = useThree();
  const resources = useMemo(() => {
    const [a, b, c, d] = ornament.stem.map(([x, y]) => new THREE.Vector3(x, y, 0));
    const stem = new THREE.CubicBezierCurve3(a, b, c, d);
    const segments: THREE.Vector3[] = [];
    const addPath = (points: THREE.Vector3[]) => {
      for (let i = 1; i < points.length; i++) segments.push(points[i - 1], points[i]);
    };
    addPath(stem.getPoints(48));
    for (const leaf of ornament.leaves) {
      addPath(
        Array.from({ length: 49 }, (_, i) => {
          const angle = (i * Math.PI) / 24;
          const x = Math.cos(angle) * leaf.width,
            y = Math.sin(angle) * leaf.height;
          return new THREE.Vector3(
            leaf.x + x * Math.cos(leaf.angle) - y * Math.sin(leaf.angle),
            leaf.y + x * Math.sin(leaf.angle) + y * Math.cos(leaf.angle),
            0,
          );
        }),
      );
    }
    return {
      stem,
      lines: new THREE.BufferGeometry().setFromPoints(segments),
      ink: new THREE.LineBasicMaterial({ color: '#211f1d', transparent: true, depthWrite: false }),
      brass: new THREE.MeshStandardMaterial({
        color: '#a88c54',
        metalness: 0.5,
        roughness: 0.5,
        transparent: true,
      }),
    };
  }, []);
  useEffect(() => {
    let previous = '';
    const update = () => {
      const state = tourStore.get();
      const p = state.id === 'entrada' ? state.p : 1;
      const drawn = smooth(0.02, 0.4, p),
        raised = smooth(0.36, 0.6, p);
      const key = `${drawn}|${raised}`;
      if (key === previous) return;
      previous = key;
      const count = resources.lines.attributes.position.count;
      resources.lines.setDrawRange(0, Math.floor((drawn * count) / 2) * 2);
      resources.ink.opacity = 1 - raised;
      resources.brass.opacity = raised;
      if (volume.current) {
        volume.current.visible = raised > 0;
        volume.current.scale.z = Math.max(0.01, raised);
      }
      invalidate();
    };
    update();
    return tourStore.subscribe(update);
  }, [resources, invalidate]);
  useEffect(
    () => () => {
      resources.lines.dispose();
      resources.ink.dispose();
      resources.brass.dispose();
    },
    [resources],
  );
  return (
    <group position={[0, 0, 0.145]}>
      <lineSegments geometry={resources.lines} material={resources.ink} position={[0, 0, 0.016]} />
      <group ref={volume}>
        <mesh material={resources.brass}>
          <tubeGeometry args={[resources.stem, 32, 0.006, 6, false]} />
        </mesh>
        {ornament.leaves.map((leaf, i) => (
          <mesh
            key={i}
            material={resources.brass}
            position={[leaf.x, leaf.y, 0]}
            rotation={[0, 0, leaf.angle]}
            scale={[leaf.width, leaf.height, 0.009]}
          >
            <sphereGeometry args={[1, 12, 8]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
