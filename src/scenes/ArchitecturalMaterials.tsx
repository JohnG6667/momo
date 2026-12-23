import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import * as THREE from 'three';

type Finish = 'plaster' | 'wood' | 'stone';
const Surfaces = createContext<Record<Finish, THREE.DataTexture> | null>(null);

function noise(x: number, y: number, cells: number) {
  const hash = (a: number, b: number) => {
    const n = Math.sin((a % cells) * 127.1 + (b % cells) * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const ix = Math.floor(x),
    iy = Math.floor(y);
  const fx = x - ix,
    fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx),
    sy = fy * fy * (3 - 2 * fy);
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(hash(ix, iy), hash(ix + 1, iy), sx),
    THREE.MathUtils.lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), sx),
    sy,
  );
}

// Original tileable height fields: architectural materials only, never artwork.
function heightField(finish: Finish) {
  const size = 256;
  const bytes = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      const grain = Math.sin(u * 37 + Math.sin(v * 2) * 2 + Math.sin(u * 3));
      const pore = noise((x / size) * 64, (y / size) * 64, 64) - 0.5;
      const cloud = noise((x / size) * 8, (y / size) * 8, 8) - 0.5;
      const value =
        finish === 'wood'
          ? 232 + grain * 2 + pore * 3 + cloud * 7
          : finish === 'stone'
            ? 244 + cloud * 8 + pore * 5
            : 248 + cloud * 4 + pore * 4;
      const offset = (y * size + x) * 4;
      bytes[offset] = bytes[offset + 1] = bytes[offset + 2] = value;
      bytes[offset + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(bytes, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.repeat.set(finish === 'wood' ? 2 : 4, finish === 'wood' ? 1 : 4);
  texture.needsUpdate = true;
  return texture;
}

export function ArchitecturalMaterials({ children }: { children: ReactNode }) {
  const maps = useMemo(
    () => ({
      plaster: heightField('plaster'),
      wood: heightField('wood'),
      stone: heightField('stone'),
    }),
    [],
  );
  useEffect(() => () => Object.values(maps).forEach((map) => map.dispose()), [maps]);
  return <Surfaces.Provider value={maps}>{children}</Surfaces.Provider>;
}

export function ArchitecturalMaterial({
  color,
  finish,
  relief = false,
}: {
  color: string;
  finish: Finish;
  relief?: boolean;
}) {
  const maps = useContext(Surfaces);
  // Matte mineral surfaces need diffuse light and shadows, not a specular BRDF.
  if (finish !== 'wood')
    return (
      <meshLambertMaterial
        color={color}
        map={maps?.[finish]}
        bumpMap={relief ? maps?.[finish] : undefined}
        bumpScale={0.002}
      />
    );
  return (
    <meshStandardMaterial
      color={color}
      map={maps?.[finish]}
      bumpMap={relief ? maps?.[finish] : undefined}
      bumpScale={finish === 'wood' ? 0.003 : 0.002}
      roughness={finish === 'wood' ? 0.65 : 0.92}
    />
  );
}
