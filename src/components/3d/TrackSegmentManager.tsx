import React, { useCallback, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore, getEffectiveSpeed } from '../../store/useGameStore';
import {
  CHUNK_LENGTH,
  TOTAL_VISIBLE_CHUNKS,
  TRACK_TOTAL_LENGTH,
  SAFE_START_DISTANCE,
  DIFFICULTY_MAX_DISTANCE,
  PLAYER_WIDTH,
  PLAYER_HEIGHT,
  PLAYER_SLIDE_HEIGHT,
  HIT_IMMUNITY,
} from '../../utils/constants';
import { createAABB, checkAABBCollision } from '../../utils/collisionUtils';
import { playerRuntime } from '../../game/playerRuntime';
import { ChunkContent, generateChunk, emptyChunk, welcomeChunk, laneX, OBSTACLE_BOX } from '../../game/patterns';
import { HaystackMesh, CartMesh, CowMesh, BuffaloMesh, BambooMesh, GateMesh } from './obstacles/ObstacleMeshes';
import { CoinMesh } from './CoinMesh';
import { BanhChungMesh } from './BanhChungMesh';
import { NonLaPowerUpMesh } from './NonLaPowerUpMesh';
import { CaPhePowerUpMesh } from './CaPhePowerUpMesh';
import { ChunkGround, ChunkScenery, SceneryItem, generateScenery } from './scenery/ChunkScenery';

// Items behind the player (World Z = 0) by more than this are hidden so they never sweep through the camera (Z = -7)
const HIDE_BEHIND_Z = -2.5;
const BUFFALO_WALK_SPEED = 2.6;
const BUFFALO_TRIGGER_Z = 45;
const MAGNET_RADIUS = 9;
const PICKUP_RADIUS = 1.25;

interface ChunkState {
  content: ChunkContent;
  scenery: SceneryItem[];
}

const COW_COLORS = [
  { color: '#c98a4b', spot: '#f5e6cf' },
  { color: '#8b5a2b', spot: '#e8d3b0' },
  { color: '#f1e4cf', spot: '#3f3f46' },
];

type RegisterRef = (id: string, el: THREE.Group | null) => void;

/** Renders one chunk's items. Memoised: only re-renders when its content is regenerated. */
const ChunkItems: React.FC<{ content: ChunkContent; register: RegisterRef }> = React.memo(({ content, register }) => (
  <group>
    {content.obstacles.map((o, i) => {
      const x = o.type === 'GATE' ? 0 : laneX(o.lane);
      return (
        <group key={o.id} ref={(el) => register(o.id, el)} position={[x, 0, o.offsetZ]}>
          {o.type === 'HAYSTACK' && <HaystackMesh />}
          {o.type === 'CART' && <CartMesh />}
          {o.type === 'COW' && <CowMesh {...COW_COLORS[i % COW_COLORS.length]} />}
          {o.type === 'BUFFALO' && (
            <group rotation={[0, o.dir === -1 ? 1.1 : -1.1, 0]}>
              <BuffaloMesh />
            </group>
          )}
          {o.type === 'BAMBOO' && <BambooMesh side={o.lane === 0 ? 1 : -1} />}
          {o.type === 'GATE' && <GateMesh />}
        </group>
      );
    })}
    {content.coins.map((c) => (
      <group key={c.id} ref={(el) => register(c.id, el)} position={[laneX(c.lane), c.offsetY, c.offsetZ]}>
        <CoinMesh position={[0, 0, 0]} />
      </group>
    ))}
    {content.powerUps.map((p) => (
      <group key={p.id} ref={(el) => register(p.id, el)} position={[laneX(p.lane), 0.8, p.offsetZ]}>
        {p.type === 'SHIELD' && <BanhChungMesh position={[0, 0, 0]} />}
        {p.type === 'MAGNET' && <NonLaPowerUpMesh position={[0, 0, 0]} />}
        {p.type === 'NITRO' && <CaPhePowerUpMesh position={[0, 0, 0]} />}
      </group>
    ))}
  </group>
));

const initialChunks = (): ChunkState[] =>
  Array.from({ length: TOTAL_VISIBLE_CHUNKS }).map((_, idx) => {
    const z = (idx - 1) * CHUNK_LENGTH;
    const key = `${idx}_0`;
    let content: ChunkContent;
    if (z < CHUNK_LENGTH) content = emptyChunk(key);
    else if (z < SAFE_START_DISTANCE) content = welcomeChunk(key);
    else content = generateChunk(key, 0);
    return { content, scenery: generateScenery() };
  });

export const TrackSegmentManager: React.FC = () => {
  const [chunks, setChunks] = useState<ChunkState[]>(initialChunks);
  const liveChunks = useRef<ChunkState[]>(chunks);
  const zs = useRef<number[]>(chunks.map((_, idx) => (idx - 1) * CHUNK_LENGTH));
  const groupRefs = useRef<(THREE.Group | null)[]>([]);
  const itemRefs = useRef(new Map<string, THREE.Group>());
  /** Items that are gone: collected coins/power-ups, knocked-away or cleared obstacles */
  const removed = useRef(new Set<string>());
  /** Chunk-local positions of coins pulled by the magnet */
  const coinPos = useRef(new Map<string, THREE.Vector3>());
  const buffaloX = useRef(new Map<string, number>());
  const generation = useRef(0);
  const lastReviveToken = useRef(useGameStore.getState().reviveToken);
  const playerBox = useRef(createAABB(0, 0, 0, 0, 0, 0));
  const obsBox = useRef(createAABB(0, 0, 0, 0, 0, 0));

  const register = useCallback<RegisterRef>((id, el) => {
    if (el) itemRefs.current.set(id, el);
    else itemRefs.current.delete(id);
  }, []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const s = useGameStore.getState();
    const playing = s.gameState === 'PLAYING';
    let regenerated = false;

    if (playing) {
      s.updatePowerUpTimer(delta);
      const move = getEffectiveSpeed(s) * delta;
      s.advance(move);
      for (let i = 0; i < zs.current.length; i++) zs.current[i] -= move;
    }

    // Revive: clear everything dangerous right in front of the player
    if (s.reviveToken !== lastReviveToken.current) {
      lastReviveToken.current = s.reviveToken;
      liveChunks.current.forEach((chunk, idx) => {
        chunk.content.obstacles.forEach((o) => {
          const wz = zs.current[idx] + o.offsetZ;
          if (wz > -5 && wz < 55) removed.current.add(o.id);
        });
      });
    }

    const st = useGameStore.getState();
    const px = playerRuntime.x;
    const py = playerRuntime.y;
    const height = playerRuntime.sliding ? PLAYER_SLIDE_HEIGHT : PLAYER_HEIGHT;
    const pBox = playerBox.current;
    pBox.minX = px - PLAYER_WIDTH / 2;
    pBox.maxX = px + PLAYER_WIDTH / 2;
    pBox.minY = py;
    pBox.maxY = py + height;
    pBox.minZ = -0.35;
    pBox.maxZ = 0.35;
    const pullCoins = st.activePowerUp === 'MAGNET' || st.activePowerUp === 'NITRO';

    for (let idx = 0; idx < liveChunks.current.length; idx++) {
      // Recycle chunks that are fully behind the camera
      if (zs.current[idx] < -2 * CHUNK_LENGTH) {
        zs.current[idx] += TRACK_TOTAL_LENGTH;
        const old = liveChunks.current[idx].content;
        [...old.obstacles, ...old.coins, ...old.powerUps].forEach((it) => {
          removed.current.delete(it.id);
          coinPos.current.delete(it.id);
          buffaloX.current.delete(it.id);
        });
        const difficulty = Math.min(1, st.distance / DIFFICULTY_MAX_DISTANCE);
        liveChunks.current[idx] = {
          content: generateChunk(`${idx}_${++generation.current}`, difficulty),
          scenery: generateScenery(),
        };
        regenerated = true;
      }

      const chunkZ = zs.current[idx];
      const group = groupRefs.current[idx];
      if (group) group.position.z = chunkZ;

      const { content } = liveChunks.current[idx];

      // ---- Power-ups
      for (const pw of content.powerUps) {
        const el = itemRefs.current.get(pw.id);
        const wz = chunkZ + pw.offsetZ;
        const gone = removed.current.has(pw.id);
        if (el) el.visible = !gone && wz > HIDE_BEHIND_Z;
        if (!playing || gone) continue;
        const dx = px - laneX(pw.lane);
        const dy = py + 0.8 - 0.8;
        if (Math.abs(wz) < 1.3 && Math.hypot(dx, dy, wz) < 1.4) {
          removed.current.add(pw.id);
          st.activatePowerUp(pw.type);
        }
      }

      // ---- Coins (+ magnet)
      for (const coin of content.coins) {
        const el = itemRefs.current.get(coin.id);
        const gone = removed.current.has(coin.id);
        let pos = coinPos.current.get(coin.id);
        const cx = pos ? pos.x : laneX(coin.lane);
        const cy = pos ? pos.y : coin.offsetY;
        const cz = pos ? pos.z : coin.offsetZ;
        const wz = chunkZ + cz;
        if (el) el.visible = !gone && wz > HIDE_BEHIND_Z;
        if (!playing || gone) continue;

        const dx = px - cx;
        const dy = py + 0.8 - cy;
        if (pullCoins && wz > -1 && wz < MAGNET_RADIUS * 2 && Math.abs(dx) < MAGNET_RADIUS) {
          if (!pos) {
            pos = new THREE.Vector3(cx, cy, cz);
            coinPos.current.set(coin.id, pos);
          }
          const k = Math.min(1, delta * 10);
          pos.x += dx * k;
          pos.y += dy * k;
          pos.z += (-chunkZ - pos.z) * k; // toward world z = 0
          if (el) el.position.copy(pos);
        }

        const wzNow = chunkZ + (pos ? pos.z : cz);
        if (Math.hypot(px - (pos ? pos.x : cx), py + 0.8 - (pos ? pos.y : cy), wzNow) < PICKUP_RADIUS) {
          removed.current.add(coin.id);
          if (el) el.visible = false;
          st.addCoin(1);
        }
      }

      // ---- Obstacles
      for (const obs of content.obstacles) {
        const el = itemRefs.current.get(obs.id);
        const wz = chunkZ + obs.offsetZ;
        const gone = removed.current.has(obs.id);
        if (el) el.visible = !gone && wz > HIDE_BEHIND_Z;
        if (!playing || gone || wz < HIDE_BEHIND_Z) continue;

        let ox: number = obs.type === 'GATE' ? 0 : laneX(obs.lane);
        if (obs.type === 'BUFFALO') {
          ox = buffaloX.current.get(obs.id) ?? ox;
          if (wz < BUFFALO_TRIGGER_Z && obs.dir) {
            ox = THREE.MathUtils.clamp(ox + obs.dir * BUFFALO_WALK_SPEED * delta, -2.6, 2.6);
            buffaloX.current.set(obs.id, ox);
            if (el) el.position.x = ox;
          }
        }

        if (Math.abs(wz) > 3) continue; // cheap reject
        const box = OBSTACLE_BOX[obs.type];
        const ob = obsBox.current;
        ob.minX = ox - box.w / 2;
        ob.maxX = ox + box.w / 2;
        ob.minY = box.bottom;
        ob.maxY = box.bottom + box.h;
        ob.minZ = wz - box.d / 2;
        ob.maxZ = wz + box.d / 2;

        if (!checkAABBCollision(pBox, ob)) continue;

        const now = useGameStore.getState();
        if (now.activePowerUp === 'NITRO') {
          // Coffee rush: knock it out of the way
          removed.current.add(obs.id);
          playerRuntime.crashShake = 0.15;
        } else if (playerRuntime.immunity > 0) {
          // Still blinking from a previous hit / revive
        } else if (now.activePowerUp === 'SHIELD' && playerRuntime.shieldHits > 0) {
          removed.current.add(obs.id);
          playerRuntime.immunity = HIT_IMMUNITY;
          now.consumeShieldHit();
        } else {
          now.gameOver();
          return;
        }
      }
    }

    if (regenerated) setChunks([...liveChunks.current]);
  });

  return (
    <group>
      {chunks.map((chunk, idx) => (
        <group key={idx} ref={(el) => (groupRefs.current[idx] = el)} position={[0, 0, zs.current[idx]]}>
          <ChunkGround />
          <ChunkScenery items={chunk.scenery} />
          <ChunkItems key={chunk.content.key} content={chunk.content} register={register} />
        </group>
      ))}
    </group>
  );
};
