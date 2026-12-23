import { useLayoutEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

/** Slender museum case: twelve structural edges share one draw call. */
export function DisplayCase() {
  const edges = useRef<THREE.InstancedMesh>(null);
  const { invalidate } = useThree();
  useLayoutEffect(() => {
    if (!edges.current) return;
    const transform = new THREE.Object3D();
    let index = 0;
    const place = (position: number[], size: number[]) => {
      transform.position.set(position[0], position[1], position[2]);
      transform.scale.set(size[0], size[1], size[2]);
      transform.updateMatrix();
      edges.current!.setMatrixAt(index++, transform.matrix);
    };
    for (const x of [-0.625, 0.625])
      for (const z of [-0.625, 0.625]) place([x, 0.6, z], [0.012, 1.2, 0.012]);
    for (const y of [0, 1.2]) {
      for (const z of [-0.625, 0.625]) place([0, y, z], [1.25, 0.012, 0.012]);
      for (const x of [-0.625, 0.625]) place([x, y, 0], [0.012, 0.012, 1.25]);
    }
    edges.current.instanceMatrix.needsUpdate = true;
    edges.current.computeBoundingSphere();
    invalidate();
  }, [invalidate]);
  return (
    <group position={[0, 1.2, 0]}>
      <instancedMesh ref={edges} args={[undefined, undefined, 12]}>
        <boxGeometry />
        <meshStandardMaterial color="#817151" metalness={0.4} roughness={0.55} />
      </instancedMesh>
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[1.25, 1.2, 1.25]} />
        <meshStandardMaterial
          color="#e5ede8"
          transparent
          opacity={0.035}
          depthWrite={false}
          roughness={0.22}
          metalness={0.12}
        />
      </mesh>
    </group>
  );
}
