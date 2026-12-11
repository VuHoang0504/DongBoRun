import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore, getEffectiveSpeed } from '../../store/useGameStore';
import { useProgressStore } from '../../store/useProgressStore';
import { getCharacter } from '../../data/characters';
import { LANE_X_POSITIONS, JUMP_DURATION, JUMP_HEIGHT, SLIDE_DURATION, LANE_SWITCH_SPEED } from '../../utils/constants';
import { playerRuntime } from '../../game/playerRuntime';
import { ChibiFarmer, FarmerPose } from './character/ChibiFarmer';

/** Small dust puffs kicked up behind the feet while running. */
const DustTrail: React.FC = () => {
  const COUNT = 10;
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const life = useRef<number[]>(Array.from({ length: COUNT }, (_, i) => i / COUNT));
  const geom = useMemo(() => new THREE.SphereGeometry(0.12, 6, 5), []);
  const mats = useMemo(
    () => Array.from({ length: COUNT }, () => new THREE.MeshBasicMaterial({ color: '#d6b38a', transparent: true, depthWrite: false })),
    []
  );

  useFrame((_, delta) => {
    const s = useGameStore.getState();
    const running = s.gameState === 'PLAYING' && playerRuntime.y < 0.05;
    const speed = getEffectiveSpeed(s);
    refs.current.forEach((m, i) => {
      if (!m) return;
      life.current[i] += delta * 1.8;
      if (life.current[i] >= 1) {
        life.current[i] = 0;
        m.position.set((Math.random() - 0.5) * 0.35, 0.08, -0.15);
      }
      const l = life.current[i];
      m.position.z -= delta * speed * 0.25;
      m.position.y += delta * 0.5;
      m.scale.setScalar(0.4 + l * 1.4);
      mats[i].opacity = running ? (1 - l) * 0.45 : 0;
    });
  });

  return (
    <group>
      {mats.map((mat, i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)} geometry={geom} material={mat} />
      ))}
    </group>
  );
};

const PowerUpAura: React.FC = () => {
  const activePowerUp = useGameStore((s) => s.activePowerUp);
  const spin = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!spin.current) return;
    spin.current.rotation.y += delta * (activePowerUp === 'MAGNET' ? 4 : 2);
    if (activePowerUp === 'NITRO') spin.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 30) * 0.06);
    else spin.current.scale.setScalar(1);
  });

  if (activePowerUp === 'NONE') return null;

  return (
    <group ref={spin} position={[0, 0.85, 0]}>
      {activePowerUp === 'SHIELD' && (
        <>
          <mesh>
            <sphereGeometry args={[1.05, 24, 18]} />
            <meshBasicMaterial color="#4ade80" transparent opacity={0.16} depthWrite={false} />
          </mesh>
          {/* Lá dong leaves orbiting */}
          {Array.from({ length: 6 }).map((_, i) => {
            const a = (i / 6) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 1.05, Math.sin(a * 2) * 0.25, Math.sin(a) * 1.05]} rotation={[0.4, -a, 0.6]}>
                <boxGeometry args={[0.32, 0.03, 0.16]} />
                <meshBasicMaterial color="#16a34a" />
              </mesh>
            );
          })}
        </>
      )}
      {activePowerUp === 'MAGNET' && (
        <>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.0, 0.035, 8, 40]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.8} />
          </mesh>
          <mesh rotation={[Math.PI / 2.4, 0.5, 0]}>
            <torusGeometry args={[1.15, 0.02, 8, 40]} />
            <meshBasicMaterial color="#7dd3fc" transparent opacity={0.6} />
          </mesh>
        </>
      )}
      {activePowerUp === 'NITRO' && (
        <>
          <mesh>
            <sphereGeometry args={[1.0, 18, 14]} />
            <meshBasicMaterial color="#f97316" transparent opacity={0.18} depthWrite={false} />
          </mesh>
          {/* Speed streak behind the runner */}
          <mesh position={[0, -0.2, -1.4]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.55, 2.4, 16, 1, true]} />
            <meshBasicMaterial color="#fb923c" transparent opacity={0.35} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </>
      )}
    </group>
  );
};

export const PlayerCharacter: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const meshGroupRef = useRef<THREE.Group>(null);
  const jumpTime = useRef(0);
  const slideTime = useRef(0);
  const wasJumping = useRef(false);

  const gameState = useGameStore((s) => s.gameState);
  const previewCharacter = useGameStore((s) => s.previewCharacter);
  const selectedCharacter = useProgressStore((s) => s.selectedCharacter);
  const character = getCharacter(gameState === 'CHARACTER_SELECT' ? previewCharacter : selectedCharacter);

  const getPose = (): FarmerPose => {
    const s = useGameStore.getState();
    switch (s.gameState) {
      case 'PLAYING':
        if (s.isSliding) return 'slide';
        if (s.isJumping || playerRuntime.y > 0.15) return 'jump';
        return 'run';
      case 'GAMEOVER':
        return 'fall';
      case 'CHARACTER_SELECT':
        return 'wave';
      default:
        return 'idle';
    }
  };
  const getSpeed = () => getEffectiveSpeed(useGameStore.getState());

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const group = groupRef.current;
    const mesh = meshGroupRef.current;
    if (!group || !mesh) return;
    const s = useGameStore.getState();
    const playing = s.gameState === 'PLAYING';

    // 1. Lane switching (X)
    const targetX = playing || s.gameState === 'PAUSED' || s.gameState === 'GAMEOVER' || s.gameState === 'COUNTDOWN'
      ? LANE_X_POSITIONS[s.currentLane]
      : 0;
    if (s.gameState !== 'GAMEOVER') {
      group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, 1 - Math.exp(-delta * LANE_SWITCH_SPEED));
    }
    const laneDiff = targetX - group.position.x;
    mesh.rotation.z = THREE.MathUtils.lerp(mesh.rotation.z, -laneDiff * 0.12, 1 - Math.exp(-delta * 12));
    // Lean into the turn
    mesh.rotation.y = THREE.MathUtils.lerp(mesh.rotation.y, playing ? laneDiff * 0.25 : 0, 1 - Math.exp(-delta * 10));

    // 2. Jump arc (Y)
    let y = group.position.y;
    if (playing) {
      if (s.isJumping) {
        if (!wasJumping.current) jumpTime.current = 0;
        jumpTime.current += delta;
        const p = Math.min(jumpTime.current / JUMP_DURATION, 1);
        y = Math.sin(p * Math.PI) * JUMP_HEIGHT;
        if (p >= 1) s.setJumping(false);
      } else {
        // Falling back (fast slam when a slide interrupts a jump)
        y = Math.max(0, y - delta * (s.isSliding ? 22 : 12));
      }
      wasJumping.current = s.isJumping;

      // 3. Slide timer
      if (s.isSliding) {
        slideTime.current += delta;
        if (slideTime.current >= SLIDE_DURATION) s.setSliding(false);
      } else {
        slideTime.current = 0;
      }

      if (playerRuntime.immunity > 0) playerRuntime.immunity -= delta;
    } else if (s.gameState !== 'GAMEOVER' && s.gameState !== 'PAUSED') {
      y = THREE.MathUtils.lerp(y, 0, 1 - Math.exp(-delta * 10));
    }
    group.position.y = y;

    playerRuntime.x = group.position.x;
    playerRuntime.y = y;
    playerRuntime.sliding = playing && s.isSliding;

    // Gentle turntable in the character select screen
    if (s.gameState === 'CHARACTER_SELECT') {
      group.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.6;
    } else {
      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, 0, 1 - Math.exp(-delta * 8));
    }

    // Blink while invulnerable
    mesh.visible = !(playing && playerRuntime.immunity > 0 && Math.floor(state.clock.elapsedTime * 12) % 2 === 0);
  });

  return (
    <group ref={groupRef}>
      <group ref={meshGroupRef}>
        <ChibiFarmer key={character.id} character={character} getPose={getPose} getSpeed={getSpeed} />
        <PowerUpAura />
      </group>
      <DustTrail />
    </group>
  );
};
