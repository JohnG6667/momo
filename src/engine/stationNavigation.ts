/** Let the browser animate station clicks; the existing scroll pipeline owns the camera. */
export function navigateToStation(id: string, progress: number) {
  const section = document.getElementById(id);
  if (!section || !Number.isFinite(progress)) return;
  window.scrollTo({
    top: section.offsetTop + section.offsetHeight * Math.max(0, Math.min(1, progress)),
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
}
