/**
 * Đồng Bò Rush - Global Game Constants
 */

// 3 Lane X coordinates: Left (2.5), Center (0.0), Right (-2.5) for behind-camera projection
export const LANE_X_POSITIONS = [2.5, 0.0, -2.5] as const;
export type LaneIndex = 0 | 1 | 2; // 0: Left, 1: Center, 2: Right

// Speed & Movement
export const BASE_SPEED = 15; // m/s
export const MAX_SPEED = 45; // m/s
export const LANE_SWITCH_SPEED = 18; // Lerp multiplier

// Physics & Motion
export const JUMP_DURATION = 0.7; // seconds
export const JUMP_HEIGHT = 2.8; // meters
export const SLIDE_DURATION = 0.8; // seconds

// Track Chunks
export const CHUNK_LENGTH = 30; // meters per chunk
export const TOTAL_VISIBLE_CHUNKS = 8; // one chunk sits behind the player, under the camera
export const TRACK_TOTAL_LENGTH = CHUNK_LENGTH * TOTAL_VISIBLE_CHUNKS; // 240m

// Power-ups
export const POWERUP_MAGNET_DURATION = 8; // seconds
export const POWERUP_SHIELD_DURATION = 10; // seconds
export const POWERUP_NITRO_DURATION = 5; // seconds
