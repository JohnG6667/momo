export const scenes = [
  { id: 'entrada', label: 'El umbral', height: 240, station: 0.08 },
  { id: 'vestibulo', label: 'El universo de MOMO', height: 190, station: 0.5 },
  { id: 'trazo', label: 'Trazo y pigmento', height: 360, station: 0.28 },
] as const;

export type SceneId = (typeof scenes)[number]['id'];
export type Pose = {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
};
type Key = Pose & { p: number };
export const clamp = (n: number) => Math.max(0, Math.min(1, n));
export const smooth = (a: number, b: number, n: number) => {
  const t = clamp((n - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const keys: Record<SceneId, Key[]> = {
  entrada: [
    { p: 0, position: [0, 2, 10.5], target: [-2.5, 2.1, 0], fov: 44 },
    { p: 0.45, position: [0, 2, 10.5], target: [-2.5, 2.1, 0], fov: 44 },
    { p: 0.75, position: [0, 1.7, 5], target: [0, 1.7, -5], fov: 46 },
    { p: 1, position: [0, 1.7, -1], target: [0, 1.8, -8.8], fov: 48 },
  ],
  vestibulo: [
    { p: 0, position: [0, 1.7, -1], target: [0, 1.8, -8.8], fov: 48 },
    { p: 0.3, position: [-1.4, 1.7, -3], target: [-0.6, 1.9, -8.8], fov: 48 },
    { p: 0.75, position: [-1.4, 1.7, -3], target: [-0.6, 1.9, -8.8], fov: 48 },
    { p: 1, position: [-3.7, 1.7, -4.4], target: [-3.8, 1.9, -8.8], fov: 48 },
  ],
  trazo: [
    { p: 0, position: [-3.7, 1.7, -4.4], target: [-3.8, 1.9, -8.8], fov: 48 },
    { p: 0.18, position: [-3.7, 1.7, -4.7], target: [-4.3, 1.9, -8.8], fov: 48 },
    { p: 0.37, position: [-3.7, 1.7, -4.7], target: [-4.3, 1.9, -8.8], fov: 48 },
    { p: 0.45, position: [-0.7, 1.7, -4.7], target: [-1.3, 1.9, -8.8], fov: 48 },
    { p: 0.64, position: [-0.7, 1.7, -4.7], target: [-1.3, 1.9, -8.8], fov: 48 },
    { p: 0.72, position: [2.3, 1.7, -4.7], target: [1.7, 1.9, -8.8], fov: 48 },
    { p: 1, position: [2.3, 1.7, -4.7], target: [1.7, 1.9, -8.8], fov: 48 },
  ],
};

// Pure evaluation makes reverse scrolling and direct station links identical.
export function cameraPose(id: SceneId, progress: number): Pose {
  const list = keys[id];
  const p = clamp(progress);
  const end = list.findIndex((key) => key.p >= p);
  const a = list[Math.max(0, end - 1)];
  const b = list[end < 0 ? list.length - 1 : end];
  const t = a === b ? 0 : smooth(a.p, b.p, p);
  return {
    position: a.position.map((v, i) => v + (b.position[i] - v) * t) as Pose['position'],
    target: a.target.map((v, i) => v + (b.target[i] - v) * t) as Pose['target'],
    fov: a.fov + (b.fov - a.fov) * t,
  };
}

export const featuredIndex = (p: number) => (p < 0.41 ? 0 : p < 0.68 ? 1 : 2);
