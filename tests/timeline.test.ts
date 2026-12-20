import { describe, expect, it } from 'vitest';
import { cameraPose, viewPose, scenes } from '../src/engine/timeline';

describe('deterministic camera journey', () => {
  it('keeps mobile chapter transitions continuous', () => {
    for (let i = 0; i < scenes.length - 1; i++) {
      expect(viewPose(scenes[i].id, 1, true)).toEqual(viewPose(scenes[i + 1].id, 0, true));
    }
  });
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
        expect(pose.position[0]).toBeGreaterThan(-6.3);
        expect(pose.position[0]).toBeLessThan(23.9);
        if (pose.position[0] >= 7 && pose.position[0] <= 13.4) {
          const stepHeight = Math.min(3.6, Math.ceil((pose.position[0] - 7) / 0.32) * 0.18);
          expect(pose.position[1] - stepHeight).toBeGreaterThan(1.4);
          expect(pose.position[2]).toBeGreaterThan(-1.9);
          expect(pose.position[2]).toBeLessThan(-0.1);
        }
        if (scene.id === 'materia') expect(pose.position[1]).toBeGreaterThan(5);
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
