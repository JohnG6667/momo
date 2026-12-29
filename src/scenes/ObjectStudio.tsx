import { Canvas } from '@react-three/fiber';
import { useParams } from 'react-router-dom';
import { Ceramic } from './Expansion';
import { ClayArch } from './ClayArch';
import { PCFShadowMap } from 'three';

// Development-only capture stage: catalog renders come from the very same geometry.
export function ObjectStudio() {
  const { kind } = useParams();
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000 }}>
      <Canvas
        shadows={{ type: PCFShadowMap }}
        dpr={1}
        camera={{ position: Number(kind) === 3 ? [1.4, 1.1, 2.2] : [1.7, 1.3, 2.6], fov: 32 }}
        onCreated={({ camera, gl }) => {
          camera.lookAt(0, Number(kind) === 3 ? 0.38 : 0.5, 0);
          gl.domElement.dataset.studio = 'ready';
        }}
      >
        <color attach="background" args={['#e7dcc8']} />
        <ambientLight intensity={1.4} />
        <directionalLight
          position={[-3, 5, 4]}
          intensity={2.3}
          castShadow
          shadow-normalBias={0.035}
          shadow-mapSize={[1024, 1024]}
        />
        {Number(kind) === 3 ? <ClayArch /> : <Ceramic kind={Number(kind)} />}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
          <planeGeometry args={[200, 200]} />
          <meshStandardMaterial color="#e7dcc8" roughness={0.85} />
        </mesh>
      </Canvas>
    </div>
  );
}
