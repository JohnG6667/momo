import { describe, expect, it } from 'vitest';
import { cameraPose, viewPose, opticalState, scenes } from '../src/engine/timeline';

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
        expect(pose.position[2]).toBeGreaterThan(
          scene.id === 'mirada' || scene.id === 'objetivo' ? -35.8 : -8.5,
        );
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
  it('changes floors only behind a completely closed optical mask', () => {
    for (const p of [0.74, 0.749, 0.7495, 0.75, 0.76, 0.82]) expect(opticalState(p).cover).toBe(1);
    expect(opticalState(0).cover).toBe(0);
    expect(opticalState(1).cover).toBe(0);
    expect(opticalState(0.74).nextFloor).toBe(false);
    expect(opticalState(0.75).nextFloor).toBe(true);
    for (let i = 0; i <= 100; i++) {
      const state = opticalState(i / 100);
      expect(state.cover).toBeGreaterThanOrEqual(0);
      expect(state.cover).toBeLessThanOrEqual(1);
      if (i) expect(state.closure).toBeGreaterThanOrEqual(opticalState((i - 1) / 100).closure);
    }
  });
  it('holds both photographic stations and keeps a human eye height on the third floor', () => {
    for (const mobile of [false, true]) {
      expect(viewPose('mirada', 0.2, mobile)).toEqual(viewPose('mirada', 0.39, mobile));
      expect(viewPose('mirada', 0.61, mobile)).toEqual(viewPose('mirada', 0.81, mobile));
      for (let i = 0; i <= 100; i++)
        expect(viewPose('mirada', i / 100, mobile).position[1] - 7.2).toBeCloseTo(1.7);
    }
  });
});
