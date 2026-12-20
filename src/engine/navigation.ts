// In-memory history belongs to a browser tab; it never stores personal data.
export const navigationPositions = new Map<
  string,
  { url: string; y: number; focus: string | null }
>();
