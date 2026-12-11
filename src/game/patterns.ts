/**
 * Obstacle pattern library. Every pattern fills one 30m chunk and is guaranteed to leave
 * at least one way through (switch lane, jump or slide).
 */
import { LaneIndex, LANE_X_POSITIONS } from '../utils/constants';
import type { PowerUpType } from '../store/useGameStore';

export type ObstacleType = 'HAYSTACK' | 'CART' | 'COW' | 'BUFFALO' | 'GATE' | 'BAMBOO';

export interface ObstacleItem {
  id: string;
  type: ObstacleType;
  lane: LaneIndex;
  offsetZ: number;
  /** Buffalo walking direction across the lanes */
  dir?: 1 | -1;
}

export interface CoinItem {
  id: string;
  lane: LaneIndex;
  offsetZ: number;
  offsetY: number;
}

export interface PowerUpItem {
  id: string;
  type: Exclude<PowerUpType, 'NONE'>;
  lane: LaneIndex;
  offsetZ: number;
}

export interface ChunkContent {
  key: string;
  obstacles: ObstacleItem[];
  coins: CoinItem[];
  powerUps: PowerUpItem[];
}

/** Collision boxes: width, bottom, height, depth. GATE spans the whole road. */
export const OBSTACLE_BOX: Record<ObstacleType, { w: number; bottom: number; h: number; d: number }> = {
  HAYSTACK: { w: 1.3, bottom: 0, h: 1.05, d: 1.1 },
  CART: { w: 1.4, bottom: 0, h: 1.0, d: 2.3 },
  COW: { w: 1.1, bottom: 0, h: 1.9, d: 1.7 },
  BUFFALO: { w: 1.2, bottom: 0, h: 1.9, d: 1.9 },
  GATE: { w: 8.4, bottom: 0.95, h: 3.2, d: 0.5 },
  BAMBOO: { w: 2.2, bottom: 0.95, h: 3.0, d: 0.5 },
};

const LANES: LaneIndex[] = [0, 1, 2];
const JUMPABLE: ObstacleType[] = ['HAYSTACK', 'CART'];

type Rng = () => number;

class ChunkBuilder {
  obstacles: ObstacleItem[] = [];
  coins: CoinItem[] = [];
  powerUps: PowerUpItem[] = [];
  private n = 0;
  constructor(private prefix: string) {}

  private id(kind: string) {
    return `${this.prefix}_${kind}${this.n++}`;
  }

  obs(type: ObstacleType, lane: LaneIndex, offsetZ: number, dir?: 1 | -1) {
    this.obstacles.push({ id: this.id('o'), type, lane, offsetZ, dir });
  }

  coinLine(lane: LaneIndex, fromZ: number, count: number, spacing = 3, y = 0.8) {
    for (let i = 0; i < count; i++) {
      this.coins.push({ id: this.id('c'), lane, offsetZ: fromZ + i * spacing, offsetY: y });
    }
  }

  /** Coins following the jump arc over an obstacle at centerZ */
  coinArc(lane: LaneIndex, centerZ: number, count = 5, span = 8) {
    for (let i = 0; i < count; i++) {
      const p = i / (count - 1);
      this.coins.push({
        id: this.id('c'),
        lane,
        offsetZ: centerZ - span / 2 + p * span,
        offsetY: 0.8 + Math.sin(p * Math.PI) * 1.9,
      });
    }
  }

  power(type: PowerUpItem['type'], lane: LaneIndex, offsetZ: number) {
    this.powerUps.push({ id: this.id('p'), type, lane, offsetZ });
  }
}

const pick = <T,>(rng: Rng, arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];
const shuffle = <T,>(rng: Rng, arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const otherLanes = (lane: LaneIndex) => LANES.filter((l) => l !== lane);

interface Pattern {
  name: string;
  minDifficulty: number;
  weight: (d: number) => number;
  build: (b: ChunkBuilder, rng: Rng, d: number) => void;
}

const PATTERNS: Pattern[] = [
  {
    name: 'single',
    minDifficulty: 0,
    weight: (d) => 3 - d * 2,
    build: (b, rng) => {
      const lane = pick(rng, LANES);
      const type = pick(rng, ['HAYSTACK', 'COW', 'CART'] as ObstacleType[]);
      b.obs(type, lane, 15);
      if (JUMPABLE.includes(type) && rng() < 0.5) b.coinArc(lane, 15);
      else b.coinLine(pick(rng, otherLanes(lane)), 4, 7);
    },
  },
  {
    name: 'breather',
    minDifficulty: 0,
    weight: (d) => 1.6 - d,
    build: (b, rng) => {
      const [a, c] = shuffle(rng, LANES);
      b.coinLine(a, 3, 5);
      b.coinLine(c, 17, 5);
    },
  },
  {
    name: 'twoCows',
    minDifficulty: 0.08,
    weight: () => 2,
    build: (b, rng) => {
      const [free, x, y] = shuffle(rng, LANES);
      b.obs('COW', x, 15);
      b.obs(rng() < 0.5 ? 'COW' : 'HAYSTACK', y, 15);
      b.coinLine(free, 6, 6);
    },
  },
  {
    name: 'gate',
    minDifficulty: 0.08,
    weight: () => 1.4,
    build: (b, rng) => {
      b.obs('GATE', 1, 16);
      b.coinLine(pick(rng, LANES), 10, 5, 3, 0.45);
    },
  },
  {
    name: 'jumpWall',
    minDifficulty: 0.15,
    weight: () => 1.4,
    build: (b, rng) => {
      LANES.forEach((l) => b.obs(rng() < 0.5 ? 'HAYSTACK' : 'CART', l, 15));
      b.coinArc(pick(rng, LANES), 15, 6, 9);
    },
  },
  {
    name: 'buffalo',
    minDifficulty: 0.2,
    weight: () => 1.3,
    build: (b, rng) => {
      const start: LaneIndex = rng() < 0.5 ? 0 : 2;
      b.obs('BUFFALO', start, 18, start === 0 ? -1 : 1);
      b.coinLine(pick(rng, LANES), 4, 4);
    },
  },
  {
    name: 'zigzag',
    minDifficulty: 0.3,
    weight: () => 1.6,
    build: (b, rng) => {
      const order = shuffle(rng, LANES);
      [5, 15, 25].forEach((z, i) => {
        b.obs(rng() < 0.6 ? 'COW' : 'HAYSTACK', order[i], z);
        b.coinLine(order[(i + 1) % 3], z - 3, 3, 2.5);
      });
    },
  },
  {
    name: 'cartTrain',
    minDifficulty: 0.3,
    weight: () => 1.2,
    build: (b, rng) => {
      const [a, c] = shuffle(rng, LANES);
      b.obs('CART', a, 6);
      b.obs('CART', a, 21);
      b.coinArc(a, 6, 4, 6);
      b.coinArc(a, 21, 4, 6);
      b.obs('COW', c, 14);
    },
  },
  {
    name: 'bambooRow',
    minDifficulty: 0.35,
    weight: () => 1.2,
    build: (b, rng) => {
      const [cowLane, x, y] = shuffle(rng, LANES);
      b.obs('BAMBOO', x, 15);
      b.obs('BAMBOO', y, 15);
      b.obs('COW', cowLane, 15);
      b.coinLine(x, 10, 4, 3, 0.45);
    },
  },
  {
    name: 'mixedRow',
    minDifficulty: 0.45,
    weight: () => 1.4,
    build: (b, rng) => {
      const types = shuffle(rng, ['HAYSTACK', 'COW', 'BAMBOO'] as ObstacleType[]);
      LANES.forEach((l, i) => b.obs(types[i], l, 15));
      const jumpLane = LANES[types.indexOf('HAYSTACK')];
      b.coinArc(jumpLane, 15);
    },
  },
  {
    name: 'gateCow',
    minDifficulty: 0.5,
    weight: () => 1.1,
    build: (b, rng) => {
      b.obs('GATE', 1, 7);
      const lane = pick(rng, LANES);
      b.obs('COW', lane, 22);
      b.coinLine(pick(rng, otherLanes(lane)), 14, 5);
    },
  },
  {
    name: 'doubleBlock',
    minDifficulty: 0.55,
    weight: () => 1.3,
    build: (b, rng) => {
      const [f1, a1, a2] = shuffle(rng, LANES);
      b.obs('COW', a1, 6);
      b.obs('COW', a2, 6);
      const f2 = pick(rng, otherLanes(f1));
      otherLanes(f2).forEach((l) => b.obs(rng() < 0.5 ? 'COW' : 'HAYSTACK', l, 23));
      b.coinLine(f1, 0, 3, 2.5);
      b.coinLine(f2, 16, 3, 2.5);
    },
  },
  {
    name: 'slideThenJump',
    minDifficulty: 0.6,
    weight: () => 1.1,
    build: (b, rng) => {
      LANES.forEach((l) => b.obs('BAMBOO', l, 7));
      LANES.forEach((l) => b.obs('HAYSTACK', l, 23));
      b.coinArc(pick(rng, LANES), 23);
    },
  },
  {
    name: 'buffaloPair',
    minDifficulty: 0.7,
    weight: () => 0.9,
    build: (b, rng) => {
      b.obs('BUFFALO', 0, 10, -1);
      b.obs('BUFFALO', 2, 24, 1);
      b.coinLine(pick(rng, LANES), 2, 3);
    },
  },
];

const POWER_TYPES: PowerUpItem['type'][] = ['SHIELD', 'MAGNET', 'NITRO'];

/** Builds one chunk. `difficulty` is 0..1. */
export const generateChunk = (prefix: string, difficulty: number, rng: Rng = Math.random): ChunkContent => {
  const b = new ChunkBuilder(prefix);
  const pool = PATTERNS.filter((p) => p.minDifficulty <= difficulty);
  const weights = pool.map((p) => Math.max(0.1, p.weight(difficulty)));
  let r = rng() * weights.reduce((a, w) => a + w, 0);
  let chosen = pool[0];
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) {
      chosen = pool[i];
      break;
    }
  }
  chosen.build(b, rng, difficulty);

  // Occasional power-up at the end of the chunk, in a lane clear of obstacles nearby
  if (rng() < 0.14) {
    const clear = LANES.filter(
      (l) => !b.obstacles.some((o) => Math.abs(o.offsetZ - 28) < 5 && (o.lane === l || o.type === 'GATE' || o.type === 'BUFFALO'))
    );
    if (clear.length) b.power(pick(rng, POWER_TYPES), pick(rng, clear), 28);
  }

  // Drop coins that would sit inside an obstacle
  b.coins = b.coins.filter(
    (c) =>
      !b.obstacles.some((o) => {
        const box = OBSTACLE_BOX[o.type];
        const sameLane = o.type === 'GATE' || o.lane === c.lane;
        return sameLane && Math.abs(o.offsetZ - c.offsetZ) < box.d / 2 + 0.5 && c.offsetY > box.bottom - 0.3 && c.offsetY < box.bottom + box.h;
      })
  );

  return { key: prefix, obstacles: b.obstacles, coins: b.coins, powerUps: b.powerUps };
};

export const emptyChunk = (prefix: string): ChunkContent => ({ key: prefix, obstacles: [], coins: [], powerUps: [] });

export const welcomeChunk = (prefix: string): ChunkContent => {
  const b = new ChunkBuilder(prefix);
  b.coinLine(1, 6, 8);
  return { key: prefix, obstacles: [], coins: b.coins, powerUps: [] };
};

export const laneX = (lane: LaneIndex) => LANE_X_POSITIONS[lane];
