export const scenes = [
  { id: 'entrada', label: 'El umbral', height: 240, station: 0.08 },
  { id: 'vestibulo', label: 'El universo de MOMO', height: 190, station: 0.5 },
  { id: 'trazo', label: 'Trazo y pigmento', height: 360, station: 0.28 },
  { id: 'murales', label: 'Muros vivos', height: 240, station: 0.77 },
  { id: 'ascenso', label: 'De la imagen a la materia', height: 170, station: 0.5 },
  { id: 'materia', label: 'Materia y criaturas', height: 340, station: 0.28 },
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
  murales: [
    { p: 0, position: [2.3, 1.7, -4.7], target: [1.7, 1.9, -8.8], fov: 48 },
    { p: 0.25, position: [-0.8, 2, -4.8], target: [6.3, 2.3, -6], fov: 50 },
    { p: 0.86, position: [-0.8, 2, -4.8], target: [6.3, 2.3, -6], fov: 50 },
    { p: 1, position: [4.8, 1.7, -1], target: [9, 2.4, -1], fov: 50 },
  ],
  ascenso: [
    { p: 0, position: [4.8, 1.7, -1], target: [9, 2.4, -1], fov: 50 },
    { p: 0.25, position: [6.8, 1.7, -1], target: [11, 4.1, -1], fov: 50 },
    { p: 0.8, position: [13.4, 5.3, -1], target: [18, 5.5, -3], fov: 50 },
    { p: 1, position: [14.5, 5.3, -1.2], target: [17, 5.3, -4.7], fov: 50 },
  ],
  materia: [
    { p: 0, position: [14.5, 5.3, -1.2], target: [17, 5.3, -4.7], fov: 50 },
    { p: 0.18, position: [16.3, 5.3, -1.2], target: [15.9, 5.1, -4.7], fov: 48 },
    { p: 0.38, position: [16.3, 5.3, -1.2], target: [15.9, 5.1, -4.7], fov: 48 },
    { p: 0.46, position: [19.3, 5.3, -1.2], target: [18.9, 5.1, -4.7], fov: 48 },
    { p: 0.64, position: [19.3, 5.3, -1.2], target: [18.9, 5.1, -4.7], fov: 48 },
    { p: 0.72, position: [22.3, 5.3, -1.2], target: [21.9, 5.1, -4.7], fov: 48 },
    { p: 1, position: [22.3, 5.3, -1.2], target: [21.9, 5.1, -4.7], fov: 48 },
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

/** Responsive framing preserves the exact pose at every chapter boundary. */
export function viewPose(id: SceneId, p: number, mobile: boolean): Pose {
  const pose = cameraPose(id, p);
  if (!mobile) return pose;
  pose.fov = 48;
  if (id === 'ascenso' || id === 'materia') {
    if (id === 'materia') pose.target[0] += 1.1 * smooth(0, 0.18, p);
    return pose;
  }
  const entry = id === 'entrada' ? smooth(0.45, 1, p) : 1;
  const exit = id === 'murales' ? smooth(0.86, 1, p) : 0;
  pose.position[0] += 0.7 * entry * (1 - exit);
  pose.position[1] += 0.4 * (1 - entry);
  pose.position[2] += -2.5 * (1 - entry) + 0.1 * entry * (1 - exit);
  pose.target = [
    (pose.target[0] + 1.3 * (1 - exit)) * entry,
    (2.1 - 0.1 * entry) * (1 - exit) + pose.target[1] * exit,
    pose.target[2] * entry,
  ];
  if (id === 'murales') {
    const t = smooth(0, 0.25, p) * (1 - exit);
    pose.position = pose.position.map(
      (v, i) => v + ([-2.8, 2.4, -4.8][i] - v) * t,
    ) as Pose['position'];
    pose.target = pose.target.map((v, i) => v + ([6.3, 2.4, -4.8][i] - v) * t) as Pose['target'];
  }
  return pose;
}
