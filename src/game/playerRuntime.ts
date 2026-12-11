/**
 * Mutable per-frame player state shared between the player and the track systems.
 * Lives outside React/zustand so 60fps updates never trigger re-renders.
 */
export const playerRuntime = {
  /** Actual (lerped) world X of the player */
  x: 0,
  /** Height of the player's feet above the ground */
  y: 0,
  sliding: false,
  /** Seconds of invulnerability left (after shield hit or revive) */
  immunity: 0,
  /** Hits the current shield can still absorb */
  shieldHits: 0,
  /** Seconds since the last crash, used for the crash camera shake */
  crashShake: 0,
};

export const resetPlayerRuntime = () => {
  playerRuntime.x = 0;
  playerRuntime.y = 0;
  playerRuntime.sliding = false;
  playerRuntime.immunity = 0;
  playerRuntime.shieldHits = 0;
  playerRuntime.crashShake = 0;
};
