/** Original botanical motif shared by the paper drawing and the door relief. */
export const ornament = {
  stem: [
    [-0.12, 0.9],
    [0.1, 1.2],
    [-0.02, 1.8],
    [-0.07, 2.18],
  ],
  leaves: Array.from({ length: 7 }, (_, i) => ({
    x: i % 2 ? 0.11 : -0.12,
    y: 1 + i * 0.16,
    angle: i % 2 ? -0.65 : 0.65,
    width: 0.055,
    height: 0.155,
  })),
};
