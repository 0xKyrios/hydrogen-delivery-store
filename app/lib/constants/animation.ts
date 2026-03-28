export const animation = {
  duration: {
    quick: 250, // Micro-interactions (hover states)
    warm: 250, // Standard transitions (brand default)
    gentle: 350, // Larger elements, important content
  },

  stagger: {
    tight: 75, // Quick, responsive animations
    cascade: 100, // Progressive flow, builds momentum
    organic: 125, // Natural card flow (brand default)
    relaxed: 175, // Slow, deliberate pacing
  },
} as const;

export type AnimationTokens = typeof animation;
