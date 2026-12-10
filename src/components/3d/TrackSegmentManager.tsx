import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore, PowerUpType } from '../../store/useGameStore';
import { LANE_X_POSITIONS, CHUNK_LENGTH, TOTAL_VISIBLE_CHUNKS, TRACK_TOTAL_LENGTH, LaneIndex, POWERUP_SHIELD_DURATION, POWERUP_MAGNET_DURATION, POWERUP_NITRO_DURATION } from '../../utils/constants';
import { createAABB, checkAABBCollision, checkSphereDistance } from '../../utils/collisionUtils';
import { HaystackMesh } from './HaystackMesh';
import { CowMesh } from './CowMesh';
import { GateMesh } from './GateMesh';
import { CoinMesh } from './CoinMesh';
import { BanhChungMesh } from './BanhChungMesh';
import { NonLaPowerUpMesh } from './NonLaPowerUpMesh';
import { CaPhePowerUpMesh } from './CaPhePowerUpMesh';

// Items behind the player (World Z = 0) by more than this are hidden so they never sweep through the camera (Z = -7)
const HIDE_BEHIND_Z = -2.5;

export type ObstacleType = 'HAYSTACK' | 'COW' | 'GATE';

interface ObstacleItem {
  id: string;
  type: ObstacleType;
  lane: LaneIndex;
  offsetZ: number;
}

interface CoinItem {
  id: string;
  lane: LaneIndex;
  offsetZ: number;
  offsetY: number;
  // Dynamic world position override when attracted by magnet
  worldX?: number;
  worldY?: number;
  worldZ?: number;
  collected?: boolean;
}

interface PowerUpItem {
  id: string;
  type: PowerUpType;
  lane: LaneIndex;
  offsetZ: number;
  collected?: boolean;
}

interface ChunkInstance {
  id: string;
  initialZ: number;
  obstacles: ObstacleItem[];
  coins: CoinItem[];
  powerUps: PowerUpItem[];
}

export const TrackSegmentManager: React.FC = () => {
  const {
    gameState,
    speed,
    currentLane,
    isJumping,
    isSliding,
    addCoin,
    activatePowerUp,
    activePowerUp,
    updatePowerUpTimer,
    gameOver,
  } = useGameStore();

  const immunityTimerRef = useRef(0);

  // Create persistent chunk structures (-30m to 210m)
  const initialChunks = useMemo<ChunkInstance[]>(() => {
    return Array.from({ length: TOTAL_VISIBLE_CHUNKS }).map((_, chunkIdx) => {
      // World start Z of this chunk: first chunk sits behind the player so the camera always sees ground
      const z = (chunkIdx - 1) * CHUNK_LENGTH;
      const obstacles: ObstacleItem[] = [];
      const coins: CoinItem[] = [];
      const powerUps: PowerUpItem[] = [];

      if (z >= 60) {
        const rand = (chunkIdx * 17) % 100 / 100;
        const lane = (chunkIdx % 3) as LaneIndex;

        // Obstacles
        if (rand < 0.4) {
          obstacles.push({ id: `obs_${chunkIdx}`, type: 'HAYSTACK', lane, offsetZ: 15 });
        } else if (rand < 0.7) {
          obstacles.push({ id: `obs_${chunkIdx}`, type: 'COW', lane, offsetZ: 15 });
        } else {
          obstacles.push({ id: `obs_${chunkIdx}`, type: 'GATE', lane: 1, offsetZ: 15 });
        }

        // Coins
        const coinLane = ((lane + 1) % 3) as LaneIndex;
        for (let i = 0; i < 5; i++) {
          coins.push({
            id: `coin_${chunkIdx}_${i}`,
            lane: coinLane,
            offsetZ: 5 + i * 4,
            offsetY: 0.8,
            collected: false,
          });
        }

        // Power-Up Item
        if (chunkIdx % 2 === 0) {
          const pTypes: PowerUpType[] = ['SHIELD', 'MAGNET', 'NITRO'];
          const pType = pTypes[chunkIdx % 3];
          powerUps.push({
            id: `pw_${chunkIdx}`,
            type: pType,
            lane: ((lane + 2) % 3) as LaneIndex,
            offsetZ: 24,
            collected: false,
          });
        }
      }

      return {
        id: `chunk_${chunkIdx}`,
        initialZ: z,
        obstacles,
        coins,
        powerUps,
      };
    });
  }, []);

  // Persistent Group references for 100% stable zero-flicker Z translations
  const chunkGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const chunkDataRef = useRef<ChunkInstance[]>(initialChunks);
  // Per-item group refs (obstacles, coins, power-ups) for visibility culling behind the player
  const itemRefs = useRef<Record<string, THREE.Group | null>>({});
  const setItemVisible = (id: string, worldZ: number) => {
    const el = itemRefs.current[id];
    if (el) el.visible = worldZ > HIDE_BEHIND_Z;
  };

  useFrame((_, delta) => {
    if (gameState !== 'PLAYING') return;

    // Update active power-up timer
    updatePowerUpTimer(delta);
    if (immunityTimerRef.current > 0) {
      immunityTimerRef.current -= delta;
    }

    const currentSpeed = activePowerUp === 'NITRO' ? Math.max(speed, 32) : speed;
    const moveDistance = currentSpeed * delta;

    // Player position & 3D box (World Z = 0)
    const playerX = LANE_X_POSITIONS[currentLane];
    const playerY = isJumping ? 1.8 : isSliding ? 0.35 : 0.7;
    const playerHeight = isSliding ? 0.5 : 1.4;
    const playerBox = createAABB(playerX, isSliding ? 0 : playerY - 0.7, 0, 0.6, playerHeight, 0.6);

    // Update chunk positions directly in Three.js transform graph (No React state re-renders!)
    chunkDataRef.current.forEach((chunk, idx) => {
      const group = chunkGroupRefs.current[idx];
      if (!group) return;

      // Translate chunk towards -Z
      group.position.z -= moveDistance;

      // When chunk is fully behind the camera (Z < -2 * CHUNK_LENGTH), recycle back to front seamlessly
      if (group.position.z < -2 * CHUNK_LENGTH) {
        group.position.z += TRACK_TOTAL_LENGTH;

        // Reset collected flags for recycled items
        chunk.coins.forEach((c) => {
          c.collected = false;
          delete c.worldX;
          delete c.worldY;
          delete c.worldZ;
        });
        chunk.powerUps.forEach((p) => {
          p.collected = false;
        });
      }

      const worldChunkZ = group.position.z;

      // 1. Process Power-up Items Collision
      chunk.powerUps.forEach((pw) => {
        if (pw.collected) return;
        const pwX = LANE_X_POSITIONS[pw.lane];
        const pwWorldZ = worldChunkZ + pw.offsetZ;
        setItemVisible(pw.id, pwWorldZ);
        const dist = checkSphereDistance(playerX, playerY, 0, pwX, 0.8, pwWorldZ);

        if (dist < 1.3) {
          pw.collected = true;
          if (pw.type === 'SHIELD') activatePowerUp('SHIELD', POWERUP_SHIELD_DURATION);
          if (pw.type === 'MAGNET') activatePowerUp('MAGNET', POWERUP_MAGNET_DURATION);
          if (pw.type === 'NITRO') activatePowerUp('NITRO', POWERUP_NITRO_DURATION);
        }
      });

      // 2. Process Coins Collection & Magnet Attraction
      chunk.coins.forEach((coin) => {
        if (coin.collected) return;
        const baseCoinX = LANE_X_POSITIONS[coin.lane];
        let cWorldX = coin.worldX ?? baseCoinX;
        let cWorldY = coin.worldY ?? coin.offsetY;
        let cWorldZ = coin.worldZ ?? worldChunkZ + coin.offsetZ;
        setItemVisible(coin.id, worldChunkZ + coin.offsetZ);

        // Magnet attraction
        if (activePowerUp === 'MAGNET') {
          const distToPlayer = checkSphereDistance(playerX, playerY, 0, cWorldX, cWorldY, cWorldZ);
          if (distToPlayer < 8.5) {
            cWorldX += (playerX - cWorldX) * delta * 14;
            cWorldY += (playerY - cWorldY) * delta * 14;
            cWorldZ += (0 - cWorldZ) * delta * 14;
            coin.worldX = cWorldX;
            coin.worldY = cWorldY;
            coin.worldZ = cWorldZ;
          }
        }

        // Pickup check
        const pickupDist = checkSphereDistance(playerX, playerY, 0, cWorldX, cWorldY, cWorldZ);
        if (pickupDist < 1.3) {
          coin.collected = true;
          addCoin(1);
        }
      });

      // 3. Process Obstacles Collisions
      chunk.obstacles.forEach((obs) => {
        const obsX = LANE_X_POSITIONS[obs.lane];
        const obsWorldZ = worldChunkZ + obs.offsetZ;
        setItemVisible(obs.id, obsWorldZ);
        if (obsWorldZ < HIDE_BEHIND_Z) return;

        let obsBox;
        if (obs.type === 'HAYSTACK') {
          obsBox = createAABB(obsX, 0, obsWorldZ, 1.4, 1.3, 1.2);
        } else if (obs.type === 'COW') {
          obsBox = createAABB(obsX, 0, obsWorldZ, 1.0, 1.2, 1.4);
        } else {
          // GATE (Sliding required)
          obsBox = createAABB(0, 1.2, obsWorldZ, 2.6, 0.45, 0.4);
        }

        if (checkAABBCollision(playerBox, obsBox)) {
          if (activePowerUp === 'NITRO') {
            // Invulnerable Nitro surge
            return;
          } else if (activePowerUp === 'SHIELD') {
            // Shield absorbs hit
            activatePowerUp('NONE', 0);
            immunityTimerRef.current = 1.2;
          } else if (immunityTimerRef.current <= 0) {
            // Game Over
            gameOver();
          }
        }
      });
    });
  });

  return (
    <group>
      {initialChunks.map((chunk, idx) => (
        <group
          key={chunk.id}
          ref={(el) => (chunkGroupRefs.current[idx] = el)}
          position={[0, 0, chunk.initialZ]}
        >
          {/* Ground Dirt Track */}
          <mesh receiveShadow position={[0, -0.01, CHUNK_LENGTH / 2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[9, CHUNK_LENGTH]} />
            <meshStandardMaterial color="#854d0e" roughness={0.9} />
          </mesh>

          {/* Lane Markers */}
          {LANE_X_POSITIONS.map((xPos, laneIdx) => (
            <mesh key={laneIdx} position={[xPos, 0.001, CHUNK_LENGTH / 2]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.08, CHUNK_LENGTH]} />
              <meshBasicMaterial color="#fde047" opacity={0.35} transparent />
            </mesh>
          ))}

          {/* Left Paddy Field */}
          <mesh receiveShadow position={[64.5, -0.05, CHUNK_LENGTH / 2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[120, CHUNK_LENGTH]} />
            <meshStandardMaterial color="#15803d" roughness={0.8} />
          </mesh>

          {/* Right Paddy Field */}
          <mesh receiveShadow position={[-64.5, -0.05, CHUNK_LENGTH / 2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[120, CHUNK_LENGTH]} />
            <meshStandardMaterial color="#166534" roughness={0.8} />
          </mesh>

          {/* Roadside Bamboo Posts */}
          {Array.from({ length: 4 }).map((_, i) => {
            const zPos = i * (CHUNK_LENGTH / 4);
            return (
              <group key={i}>
                <mesh position={[4.2, 0.6, zPos]} castShadow>
                  <cylinderGeometry args={[0.08, 0.08, 1.2, 8]} />
                  <meshStandardMaterial color="#4ade80" roughness={0.5} />
                </mesh>
                <mesh position={[-4.2, 0.6, zPos]} castShadow>
                  <cylinderGeometry args={[0.08, 0.08, 1.2, 8]} />
                  <meshStandardMaterial color="#4ade80" roughness={0.5} />
                </mesh>
              </group>
            );
          })}

          {/* Render Obstacles */}
          {chunk.obstacles.map((obs) => {
            const posX = LANE_X_POSITIONS[obs.lane];
            const posZ = obs.offsetZ;
            return (
              <group key={obs.id} ref={(el) => (itemRefs.current[obs.id] = el)}>
                {obs.type === 'HAYSTACK' && <HaystackMesh position={[posX, 0, posZ]} />}
                {obs.type === 'COW' && <CowMesh position={[posX, 0, posZ]} />}
                {obs.type === 'GATE' && <GateMesh position={[0, 0, posZ]} />}
              </group>
            );
          })}

          {/* Render Coins */}
          {chunk.coins.map((coin) => {
            if (coin.collected) return null;
            const posX = LANE_X_POSITIONS[coin.lane];
            return (
              <group key={coin.id} ref={(el) => (itemRefs.current[coin.id] = el)}>
                <CoinMesh position={[posX, coin.offsetY, coin.offsetZ]} />
              </group>
            );
          })}

          {/* Render Power-up Items */}
          {chunk.powerUps.map((pw) => {
            if (pw.collected) return null;
            const posX = LANE_X_POSITIONS[pw.lane];
            const posZ = pw.offsetZ;
            return (
              <group key={pw.id} ref={(el) => (itemRefs.current[pw.id] = el)}>
                {pw.type === 'SHIELD' && <BanhChungMesh position={[posX, 0.8, posZ]} />}
                {pw.type === 'MAGNET' && <NonLaPowerUpMesh position={[posX, 0.8, posZ]} />}
                {pw.type === 'NITRO' && <CaPhePowerUpMesh position={[posX, 0.8, posZ]} />}
              </group>
            );
          })}
        </group>
      ))}
    </group>
  );
};
