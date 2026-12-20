import { describe, expect, it } from 'vitest';
import { cameraPose, scenes } from '../src/engine/timeline';

describe('deterministic camera journey', () => {
  it('joins successive chapters without a camera cut', () => {
    for (let i = 0; i < scenes.length - 1; i++)
      expect(cameraPose(scenes[i].id, 1)).toEqual(cameraPose(scenes[i + 1].id, 0));
  });
  it('stays finite, above the floor, and inside the room across forward and reverse samples', () => {
    for (const scene of scenes) {
      const samples = Array.from({ length: 201 }, (_, i) => cameraPose(scene.id, i / 200));
      for (let i = 200; i >= 0; i--) {
        const pose = cameraPose(scene.id, i / 200);
        expect(pose).toEqual(samples[i]);
        expect([...pose.position, ...pose.target, pose.fov].every(Number.isFinite)).toBe(true);
        expect(pose.position[1]).toBeGreaterThan(1.5);
        expect(Math.abs(pose.position[0])).toBeLessThan(6.3);
        expect(pose.position[2]).toBeGreaterThan(-8.5);
      }
    }
  });
  it('holds the camera still while reading each painting', () => {
    for (const [a, b] of [
      [0.2, 0.36],
      [0.46, 0.63],
      [0.74, 0.9],
    ])
      expect(cameraPose('trazo', a)).toEqual(cameraPose('trazo', b));
  });
  it('crosses the doorway only after its leaves have opened', () => {
    for (let p = 0; p <= 0.84; p += 0.01)
      expect(cameraPose('entrada', p).position[2]).toBeGreaterThan(1);
  });
});
