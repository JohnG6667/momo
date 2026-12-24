import gsap from 'gsap';

/** Interpolate visual progress only. The browser owns the actual scroll position. */
export function createWheelProgress(publish: (y: number) => void) {
  let current = window.scrollY;
  let target = current;
  let wheelUntil = 0;
  let running = false;
  let lastTick = 0;

  const stop = () => {
    gsap.ticker.remove(tick);
    running = false;
  };
  const snap = () => {
    stop();
    current = target = window.scrollY;
    publish(current);
  };
  const tick = () => {
    const now = performance.now();
    const elapsed = now - lastTick;
    lastTick = now;
    const alpha = 1 - Math.exp(-Math.min(elapsed, 64) / 50);
    current += (target - current) * alpha;
    if (Math.abs(target - current) < 0.25 || document.hidden) {
      current = target;
      stop();
    }
    publish(current);
  };
  const wheel = (event: WheelEvent) => {
    if (!event.ctrlKey && event.deltaY !== 0) wheelUntil = performance.now() + 200;
  };
  // Capture before ScrollTrigger's wheel/scroll observers publish native progress.
  window.addEventListener('wheel', wheel, { passive: true, capture: true });
  return {
    update() {
      target = window.scrollY;
      // Navigation, scrollbar jumps and touch retain direct positioning. Only
      // nearby wheel input needs in-between samples, on GSAP's existing ticker.
      if (performance.now() > wheelUntil || Math.abs(target - current) > innerHeight) {
        snap();
      } else if (!running && target !== current) {
        running = true;
        // GSAP may wake after a long idle interval. Start our elapsed time here
        // so that the first wheel step does not consume that idle time at once.
        lastTick = performance.now();
        gsap.ticker.add(tick);
      }
    },
    refresh: snap,
    dispose() {
      stop();
      window.removeEventListener('wheel', wheel, true);
    },
  };
}
