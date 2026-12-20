import type { SceneId } from './timeline';

export type TourState = { id: SceneId; p: number; total: number };
let state: TourState = { id: 'entrada', p: 0, total: 0 };
const listeners = new Set<(state: TourState) => void>();
export const tourStore = {
  get: () => state,
  set: (next: TourState) => {
    state = next;
    listeners.forEach((listener) => listener(next));
  },
  subscribe: (listener: (state: TourState) => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
