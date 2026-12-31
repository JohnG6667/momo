import { describe, expect, it } from 'vitest';
import { cameraPose, viewPose, opticalState, scenes } from '../src/engine/timeline';

describe('deterministic camera journey', () => {
  it('passes through the final doorways with clearance and holds the closing view', () => {
    for (const id of ['taller', 'contacto'] as const) {
      for (const mobile of [false, true])
        for (let i = 0; i <= 200; i++) {
          const pose = viewPose(id, i / 200, mobile);
          expect(pose.position[1] - 7.2).toBeCloseTo(1.7);
          for (const wall of [11, 23])
            if (Math.abs(pose.position[0] - wall) < 0.3) {
              expect(pose.position[2]).toBeGreaterThan(-29.5);
              expect(pose.position[2]).toBeLessThan(-26.9);
            }
        }
    }
    expect(cameraPose('contacto', 0.45)).toEqual(cameraPose('contacto', 1));
  });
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
        expect(pose.position[0]).toBeLessThan(33.9);
        if (scene.id === 'ascenso' && pose.position[0] >= 7 && pose.position[0] <= 13.4) {
          const stepHeight = Math.min(3.6, Math.ceil((pose.position[0] - 7) / 0.32) * 0.18);
          expect(pose.position[1] - stepHeight).toBeGreaterThan(1.4);
          expect(pose.position[2]).toBeGreaterThan(-1.9);
          expect(pose.position[2]).toBeLessThan(-0.1);
        }
        if (scene.id === 'materia') expect(pose.position[1]).toBeGreaterThan(5);
        expect(pose.position[2]).toBeGreaterThan(
          ['mirada', 'objetivo', 'taller', 'contacto'].includes(scene.id) ? -35.8 : -8.5,
        );
      }
    }
  });
  it('holds the camera still while reading each painting', () => {
    for (const [a, b] of [
      [0.2, 0.31],
      [0.5, 0.57],
      [0.78, 0.9],
    ])
      expect(cameraPose('trazo', a)).toEqual(cameraPose('trazo', b));
  });
  it('spreads each three-meter exhibit transfer over several wheel steps', () => {
    for (const id of ['trazo', 'materia'] as const) {
      // A native 120px wheel step must not traverse most of the gap in one sample.
      const height = (scenes.find((scene) => scene.id === id)!.height - 100) * 9;
      const step = 120 / height;
      let maximum = 0;
      for (let p = 0.32; p < 0.77; p += 0.001) {
        maximum = Math.max(
          maximum,
          Math.abs(cameraPose(id, p + step).position[0] - cameraPose(id, p).position[0]),
        );
      }
      expect(maximum).toBeLessThan(1.45);
    }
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
