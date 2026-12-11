/**
 * Đồng Bò Rush - Global Game Constants
 */

// 3 Lane X coordinates: Left (2.5), Center (0.0), Right (-2.5).
// The camera sits behind the player looking toward +Z, so +X is screen-left.
export const LANE_X_POSITIONS = [2.5, 0.0, -2.5] as const;
export type LaneIndex = 0 | 1 | 2; // 0: Left, 1: Center, 2: Right

// Speed & Movement
export const BASE_SPEED = 15; // m/s
export const MAX_SPEED = 45; // m/s
export const NITRO_MIN_SPEED = 32; // m/s while the coffee boost is active
export const LANE_SWITCH_SPEED = 14; // Lerp multiplier

// Physics & Motion
export const JUMP_DURATION = 0.7; // seconds
export const JUMP_HEIGHT = 2.6; // meters
export const SLIDE_DURATION = 0.75; // seconds

// Player collision box
export const PLAYER_WIDTH = 0.7;
export const PLAYER_HEIGHT = 1.5;
export const PLAYER_SLIDE_HEIGHT = 0.6;

// Track Chunks
export const CHUNK_LENGTH = 30; // meters per chunk
export const TOTAL_VISIBLE_CHUNKS = 8; // one chunk sits behind the player, under the camera
export const TRACK_TOTAL_LENGTH = CHUNK_LENGTH * TOTAL_VISIBLE_CHUNKS; // 240m
export const SAFE_START_DISTANCE = 55; // first metres of a run contain no obstacles

// Difficulty reaches its maximum at this distance (m)
export const DIFFICULTY_MAX_DISTANCE = 3000;

// Scenery stages (sáng → hoàng hôn → đêm), each lasts this many metres
export const BIOME_LENGTH = 700;

// Scoring
export const COIN_SCORE = 50;
export const COINS_PER_MULTIPLIER = 20;

// Power-ups: base durations (seconds) and per-upgrade-level bonus
export const POWERUP_BASE_DURATION = { SHIELD: 10, MAGNET: 8, NITRO: 5 } as const;
export const POWERUP_LEVEL_BONUS = { SHIELD: 2, MAGNET: 1.5, NITRO: 1 } as const;
export const POWERUP_MAX_LEVEL = 5;
export const POWERUP_UPGRADE_COSTS = [150, 300, 600, 1000, 1600] as const;

// Revive
export const REVIVE_BASE_COST = 100; // doubles after each revive in the same run
export const REVIVE_IMMUNITY = 2.0; // seconds
export const HIT_IMMUNITY = 1.2; // seconds after a shield absorbs a hit
