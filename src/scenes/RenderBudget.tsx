import { useEffect, useRef } from 'react';
import { addAfterEffect, useFrame } from '@react-three/fiber';

// Bound fill rate on large/HiDPI displays; HTML remains at native resolution.
export function initialPixelRatio() {
  return Math.min(devicePixelRatio, 1.25, Math.sqrt(900_000 / (innerWidth * innerHeight)));
}

export function RenderBudget({ onSlow }: { onSlow: () => void }) {
  const sample = useRef({
    start: 0,
    count: 0,
    elapsed: 0,
    cooldown: 0,
    last: 0,
    burstCount: 0,
    burstTime: 0,
  });
  useFrame(() => {
    const s = sample.current;
    const now = performance.now();
    const interval = now - s.last;
    s.last = now;
    s.start = now;
    // A sustained burst also captures asynchronous GPU pressure. Discrete wheel
    // steps/reading pauses break the sample instead of lowering quality.
    if (interval > 80 || now < s.cooldown || document.hidden) {
      s.burstCount = 0;
      s.burstTime = 0;
    } else {
      s.burstTime += interval;
      if (++s.burstCount >= 18) {
        if (s.burstTime / s.burstCount > 28) {
          onSlow();
          s.cooldown = now + 1200;
        }
        s.burstCount = 0;
        s.burstTime = 0;
      }
    }
  });
  useEffect(
    () =>
      addAfterEffect(() => {
        const s = sample.current;
        if (!s.start) return;
        const now = performance.now();
        const duration = now - s.start;
        s.start = 0;
        // Measure render submission/blocking cost, excluding idle time between scroll events.
        // This is not an asynchronous GPU timer; never infer hardware FPS from it.
        if (document.hidden || now < s.cooldown) return;
        s.elapsed += duration;
        if (++s.count < 18) return;
        if (s.elapsed / s.count > 20) {
          onSlow();
          s.cooldown = now + 1200;
        }
        s.count = 0;
        s.elapsed = 0;
      }),
    [onSlow],
  );
  return null;
}
