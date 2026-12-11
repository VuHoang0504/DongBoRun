import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CharacterDef } from '../../../data/characters';
import { getToonGradient, getCheckerTexture } from '../../../utils/toon';

export type FarmerPose = 'idle' | 'wave' | 'run' | 'jump' | 'slide' | 'fall';

interface ChibiFarmerProps {
  character: CharacterDef;
  /** Static pose (menus) */
  pose?: FarmerPose;
  /** Per-frame pose source (gameplay) – takes priority over `pose` */
  getPose?: () => FarmerPose;
  /** Per-frame speed source, drives the run cadence */
  getSpeed?: () => number;
}

const Toon: React.FC<{ color: string; map?: THREE.Texture; side?: THREE.Side }> = ({ color, map, side }) => (
  <meshToonMaterial color={color} gradientMap={getToonGradient()} map={map} side={side} />
);

/** Chibi proportions: huge head, small body. Faces +Z (away from the gameplay camera). */
export const ChibiFarmer: React.FC<ChibiFarmerProps> = ({ character: c, pose = 'idle', getPose, getSpeed }) => {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const phase = useRef(0);
  const time = useRef(Math.random() * 10);

  const has = (a: CharacterDef['accessories'][number]) => c.accessories.includes(a);
  const carriesPole = has('donGanh');
  const scarfTex = useMemo(() => getCheckerTexture('#111111', '#f5f5f4', 6), []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const mode = getPose ? getPose() : pose;
    const speed = getSpeed ? getSpeed() : 15;
    time.current += delta;
    const t = time.current;
    const k = 1 - Math.exp(-delta * 14);
    const lerp = (obj: THREE.Object3D | null, axis: 'x' | 'y' | 'z', target: number, kk = k) => {
      if (obj) obj.rotation[axis] = THREE.MathUtils.lerp(obj.rotation[axis], target, kk);
    };

    let bob = 0;
    let bodyPitch = 0;
    let headPitch = 0;
    let headRoll = 0;
    let lx = 0, rx = 0, lz = 0, rz = 0; // arms
    let llx = 0, rlx = 0; // legs

    if (mode === 'run') {
      phase.current += delta * (9 + speed * 0.22);
      const s = Math.sin(phase.current);
      bob = Math.abs(Math.cos(phase.current)) * 0.07;
      bodyPitch = 0.16;
      headPitch = -0.08;
      llx = s * 1.0;
      rlx = -s * 1.0;
      lx = -s * 0.9;
      rx = s * 0.9;
      lz = 0.15;
      rz = -0.15;
    } else if (mode === 'jump') {
      bodyPitch = 0.05;
      llx = -0.9;
      rlx = 0.5;
      lx = -2.4;
      rx = -2.4;
      lz = 0.35;
      rz = -0.35;
      headPitch = -0.15;
    } else if (mode === 'slide') {
      bodyPitch = -1.05;
      headPitch = 0.75;
      llx = -1.35;
      rlx = -1.2;
      lx = 0.9;
      rx = 0.9;
      lz = 0.5;
      rz = -0.5;
    } else if (mode === 'fall') {
      bodyPitch = 1.35;
      headPitch = -0.4;
      llx = 0.3;
      rlx = -0.2;
      lx = -2.8;
      rx = -2.6;
      lz = 0.6;
      rz = -0.6;
    } else {
      // idle / wave: gentle breathing and look-around
      bob = Math.sin(t * 2.2) * 0.012;
      headRoll = Math.sin(t * 0.9) * 0.06;
      headPitch = Math.sin(t * 0.6) * 0.04;
      lx = Math.sin(t * 2.2) * 0.05;
      rx = -lx;
      lz = 0.12;
      rz = -0.12;
      if (mode === 'wave') {
        rz = -2.5 + Math.sin(t * 9) * 0.35;
        rx = 0;
        headRoll = 0.12;
      }
    }

    // Shoulder pole carriers keep the right hand on the pole
    if (carriesPole && mode !== 'fall' && mode !== 'wave') {
      rx = -2.9;
      rz = 0.25;
    }

    if (root.current) root.current.position.y = THREE.MathUtils.lerp(root.current.position.y, bob, k);
    lerp(body.current, 'x', bodyPitch);
    lerp(head.current, 'x', headPitch);
    lerp(head.current, 'z', headRoll);
    lerp(armL.current, 'x', lx);
    lerp(armR.current, 'x', rx);
    lerp(armL.current, 'z', lz);
    lerp(armR.current, 'z', rz);
    lerp(legL.current, 'x', llx, mode === 'run' ? 0.6 : k);
    lerp(legR.current, 'x', rlx, mode === 'run' ? 0.6 : k);
  });

  const leg = (side: 1 | -1, legRef: React.RefObject<THREE.Group>) => (
    <group ref={legRef} position={[side * 0.11, 0.4, 0]}>
      <mesh position={[0, -0.15, 0]} castShadow>
        <cylinderGeometry args={[0.085, 0.075, 0.3, 10]} />
        <Toon color={c.pants} />
      </mesh>
      {/* Bare ankle */}
      <mesh position={[0, -0.31, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.04, 8]} />
        <Toon color={c.skin} />
      </mesh>
      {/* Sandal */}
      <mesh position={[0, -0.35, 0.04]} castShadow>
        <boxGeometry args={[0.15, 0.07, 0.25]} />
        <Toon color={c.shoes} />
      </mesh>
    </group>
  );

  const arm = (side: 1 | -1, armRef: React.RefObject<THREE.Group>, children?: React.ReactNode) => (
    <group ref={armRef} position={[side * 0.25, 0.8, 0]}>
      <mesh position={[side * 0.02, -0.13, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.085, 0.27, 10]} />
        <Toon color={c.shirt} />
      </mesh>
      <mesh position={[side * 0.02, -0.31, 0]} castShadow>
        <sphereGeometry args={[0.07, 12, 10]} />
        <Toon color={c.skin} />
      </mesh>
      {children}
    </group>
  );

  return (
    <group scale={c.scale}>
      <group ref={root}>
        <group ref={body}>
          {/* Legs */}
          {leg(1, legL)}
          {leg(-1, legR)}

          {/* Hips */}
          <mesh position={[0, 0.43, 0]} castShadow>
            <sphereGeometry args={[0.2, 14, 10]} />
            <Toon color={c.pants} />
          </mesh>

          {/* Áo bà ba torso: flared at the hem */}
          <mesh position={[0, 0.64, 0]} castShadow>
            <cylinderGeometry args={[0.19, 0.25, 0.44, 14]} />
            <Toon color={c.shirt} />
          </mesh>
          {/* Front placket + buttons */}
          <mesh position={[0, 0.62, 0.215]} rotation={[-0.12, 0, 0]}>
            <boxGeometry args={[0.04, 0.4, 0.02]} />
            <Toon color={c.shirtTrim} />
          </mesh>
          {[0.75, 0.64, 0.53].map((y) => (
            <mesh key={y} position={[0.055, y, 0.215 + (0.75 - y) * 0.11]}>
              <sphereGeometry args={[0.018, 6, 6]} />
              <Toon color={c.shirtTrim} />
            </mesh>
          ))}
          {/* Side pockets */}
          <mesh position={[0.13, 0.5, 0.2]} rotation={[-0.2, 0.35, 0]}>
            <boxGeometry args={[0.1, 0.08, 0.02]} />
            <Toon color={c.shirtTrim} />
          </mesh>
          <mesh position={[-0.13, 0.5, 0.2]} rotation={[-0.2, -0.35, 0]}>
            <boxGeometry args={[0.1, 0.08, 0.02]} />
            <Toon color={c.shirtTrim} />
          </mesh>

          {/* Arms */}
          {arm(1, armL)}
          {arm(
            -1,
            armR,
            has('roiTre') && (
              <group position={[-0.02, -0.33, 0.02]} rotation={[1.2, 0, 0.3]}>
                <mesh position={[0, 0.3, 0]} castShadow>
                  <cylinderGeometry args={[0.015, 0.022, 0.7, 6]} />
                  <Toon color="#9aa64b" />
                </mesh>
                {[0.1, 0.32, 0.54].map((y) => (
                  <mesh key={y} position={[0, y, 0]}>
                    <cylinderGeometry args={[0.026, 0.026, 0.02, 6]} />
                    <Toon color="#6b7a2a" />
                  </mesh>
                ))}
              </group>
            )
          )}

          {/* Neck accessories */}
          {has('khanRan') && (
            <group position={[0, 0.86, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <torusGeometry args={[0.15, 0.055, 8, 18]} />
                <Toon color="#ffffff" map={scarfTex} />
              </mesh>
              <mesh position={[0.09, -0.12, 0.13]} rotation={[0.25, 0, 0.25]} castShadow>
                <boxGeometry args={[0.09, 0.22, 0.03]} />
                <Toon color="#ffffff" map={scarfTex} />
              </mesh>
            </group>
          )}
          {has('khanDo') && (
            <group position={[0, 0.86, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.14, 0.035, 8, 18]} />
                <Toon color={c.hatStrap} />
              </mesh>
              <mesh position={[0, -0.08, 0.15]} rotation={[0.3, 0, Math.PI / 4]}>
                <boxGeometry args={[0.1, 0.1, 0.02]} />
                <Toon color={c.hatStrap} />
              </mesh>
            </group>
          )}

          {/* Đòn gánh: shoulder pole with two baskets, front and back */}
          {carriesPole && (
            <group position={[-0.24, 0.98, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.025, 0.025, 1.5, 8]} />
                <Toon color="#c8a25a" />
              </mesh>
              {[0.68, -0.68].map((z) => (
                <group key={z} position={[0, 0, z]}>
                  {/* ropes */}
                  {[-0.09, 0.09].map((dx) => (
                    <mesh key={dx} position={[dx, -0.22, 0]}>
                      <cylinderGeometry args={[0.006, 0.006, 0.44, 4]} />
                      <Toon color="#7c5a2e" />
                    </mesh>
                  ))}
                  <mesh position={[0, -0.5, 0]} castShadow>
                    <cylinderGeometry args={[0.17, 0.12, 0.16, 12]} />
                    <Toon color="#a16207" />
                  </mesh>
                  {/* produce */}
                  <mesh position={[0.04, -0.4, 0.02]}>
                    <sphereGeometry args={[0.08, 8, 8]} />
                    <Toon color={z > 0 ? '#65a30d' : '#f97316'} />
                  </mesh>
                  <mesh position={[-0.06, -0.41, -0.03]}>
                    <sphereGeometry args={[0.07, 8, 8]} />
                    <Toon color={z > 0 ? '#84cc16' : '#facc15'} />
                  </mesh>
                </group>
              ))}
            </group>
          )}

          {/* Head */}
          <group ref={head} position={[0, 0.88, 0]}>
            {/* Neck */}
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.07, 0.08, 0.08, 8]} />
              <Toon color={c.skin} />
            </mesh>
            <mesh position={[0, 0.34, 0]} castShadow>
              <sphereGeometry args={[0.36, 24, 18]} />
              <Toon color={c.skin} />
            </mesh>
            {/* Ears */}
            {[1, -1].map((s) => (
              <mesh key={s} position={[s * 0.35, 0.32, 0]} scale={[0.5, 1, 0.8]}>
                <sphereGeometry args={[0.08, 10, 8]} />
                <Toon color={c.skin} />
              </mesh>
            ))}

            {/* Eyes (big & shiny) */}
            {[1, -1].map((s) => (
              <group key={s} position={[s * 0.13, 0.34, 0.31]}>
                <mesh scale={[1, 1.35, 0.6]}>
                  <sphereGeometry args={[0.055, 12, 10]} />
                  <meshBasicMaterial color="#1c1410" />
                </mesh>
                <mesh position={[s * -0.015, 0.025, 0.03]}>
                  <sphereGeometry args={[0.018, 8, 6]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              </group>
            ))}
            {/* Eyebrows */}
            {[1, -1].map((s) => (
              <mesh key={s} position={[s * 0.13, 0.45, 0.31]} rotation={[0, 0, s * 0.12]}>
                <boxGeometry args={[0.09, 0.018, 0.02]} />
                <meshBasicMaterial color={c.hairStyle === 'grayBun' ? '#6b7280' : '#1c1410'} />
              </mesh>
            ))}
            {/* Blush */}
            {[1, -1].map((s) => (
              <mesh key={s} position={[s * 0.22, 0.25, 0.27]} rotation={[0, s * 0.6, 0]}>
                <circleGeometry args={[0.045, 12]} />
                <meshBasicMaterial color="#f9a8a8" transparent opacity={0.75} />
              </mesh>
            ))}
            {/* Smile */}
            <mesh position={[0, 0.23, 0.335]} rotation={[0.2, 0, Math.PI]}>
              <torusGeometry args={[0.05, 0.012, 6, 12, Math.PI]} />
              <meshBasicMaterial color="#7f1d1d" />
            </mesh>

            {/* Hair */}
            <mesh position={[0, 0.36, -0.02]} rotation={[-0.45, 0, 0]}>
              <sphereGeometry args={[0.375, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
              <Toon color={c.hair} side={THREE.DoubleSide} />
            </mesh>
            {/* Fringe */}
            <mesh position={[0, 0.55, 0.22]} rotation={[0.9, 0, 0]} scale={[1.2, 0.5, 0.6]}>
              <sphereGeometry args={[0.16, 12, 8]} />
              <Toon color={c.hair} />
            </mesh>
            {(c.hairStyle === 'bun' || c.hairStyle === 'grayBun') && (
              <mesh position={[0, 0.48, -0.33]} castShadow>
                <sphereGeometry args={[0.12, 12, 10]} />
                <Toon color={c.hair} />
              </mesh>
            )}
            {c.hairStyle === 'braid' &&
              [0, 1, 2, 3].map((i) => (
                <mesh key={i} position={[0, 0.2 - i * 0.11, -0.33 - i * 0.015]}>
                  <sphereGeometry args={[0.065 - i * 0.006, 8, 8]} />
                  <Toon color={c.hair} />
                </mesh>
              ))}

            {/* Nón lá conical hat with chin strap */}
            {has('nonLa') && (
              <group position={[0, 0.62, -0.02]} rotation={[-0.12, 0, 0]}>
                <mesh castShadow>
                  <coneGeometry args={[0.6, 0.34, 28, 1, true]} />
                  <Toon color={c.hatColor} side={THREE.DoubleSide} />
                </mesh>
                {[0.36, 0.2].map((r, i) => (
                  <mesh key={r} position={[0, -0.17 + (0.34 * (1 - r / 0.6)), 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[r, 0.006, 4, 28]} />
                    <Toon color={i === 0 ? '#c9a54f' : '#d6b45e'} />
                  </mesh>
                ))}
                {/* strap */}
                <mesh position={[0, -0.3, 0.06]} rotation={[0.1, 0, Math.PI]}>
                  <torusGeometry args={[0.36, 0.012, 6, 24, Math.PI]} />
                  <Toon color={c.hatStrap} />
                </mesh>
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};
