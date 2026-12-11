import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ToonMat } from '../ToonMat';

type V3 = [number, number, number];
interface PropProps {
  position: V3;
  rotation?: number;
  scale?: number;
  shadow?: boolean;
}

/* ------------------------------------------------------------ Nhà mái ngói */
export const House: React.FC<PropProps & { wall?: string; roof?: string }> = ({
  position,
  rotation = 0,
  scale = 1,
  shadow = false,
  wall = '#efe3c4',
  roof = '#b9472a',
}) => (
  <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.25, 0]} receiveShadow>
      <boxGeometry args={[5.2, 0.5, 4.2]} />
      <ToonMat color="#9ca3af" />
    </mesh>
    <mesh position={[0, 1.55, 0]} castShadow={shadow} receiveShadow>
      <boxGeometry args={[4.6, 2.1, 3.4]} />
      <ToonMat color={wall} />
    </mesh>
    {/* tiled roof (triangular prism) */}
    {/* hipped tiled roof */}
    <group position={[0, 3.25, 0]} scale={[1.25, 1, 0.95]}>
      <mesh rotation={[0, Math.PI / 4, 0]} castShadow={shadow}>
        <cylinderGeometry args={[0.35, 2.9, 1.6, 4, 1]} />
        <ToonMat color={roof} />
      </mesh>
    </group>
    {/* door & windows facing the road */}
    <mesh position={[0, 1.15, -1.71]}>
      <boxGeometry args={[1.0, 1.5, 0.05]} />
      <ToonMat color="#7c4a1e" />
    </mesh>
    {[1.5, -1.5].map((x) => (
      <mesh key={x} position={[x, 1.6, -1.71]}>
        <boxGeometry args={[0.8, 0.6, 0.05]} />
        <ToonMat color="#4b5563" emissive="#fbbf24" emissiveIntensity={0.25} />
      </mesh>
    ))}
    {/* red lantern */}
    <mesh position={[1.0, 2.35, -1.85]}>
      <sphereGeometry args={[0.2, 10, 8]} />
      <ToonMat color="#ef4444" emissive="#ef4444" emissiveIntensity={0.7} />
    </mesh>
  </group>
);

/* ------------------------------------------------------------ Cây cau */
export const ArecaPalm: React.FC<PropProps> = ({ position, rotation = 0, scale = 1, shadow = false }) => {
  const crown = useRef<THREE.Group>(null);
  const seed = useMemo(() => Math.random() * 10, []);
  useFrame((state) => {
    if (crown.current) crown.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.9 + seed) * 0.05;
  });
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      <mesh position={[0, 3, 0]} castShadow={shadow}>
        <cylinderGeometry args={[0.11, 0.16, 6, 7]} />
        <ToonMat color="#a8a29e" />
      </mesh>
      <group ref={crown} position={[0, 6, 0]}>
        {Array.from({ length: 7 }).map((_, i) => {
          const a = (i / 7) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.7, -0.15, Math.sin(a) * 0.7]} rotation={[Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9]} castShadow={shadow}>
              <coneGeometry args={[0.18, 1.8, 4]} />
              <ToonMat color={i % 2 ? '#3f7d20' : '#4d8f2a'} />
            </mesh>
          );
        })}
        <mesh position={[0.1, -0.35, 0]}>
          <sphereGeometry args={[0.22, 8, 6]} />
          <ToonMat color="#65a30d" />
        </mesh>
      </group>
    </group>
  );
};

/* ------------------------------------------------------------ Bụi tre */
export const BambooGrove: React.FC<PropProps> = ({ position, rotation = 0, scale = 1, shadow = false }) => {
  const stalks = useMemo(
    () =>
      Array.from({ length: 7 }).map((_, i) => ({
        x: Math.cos(i * 2.4) * 0.7 * Math.random(),
        z: Math.sin(i * 2.4) * 0.7 * Math.random(),
        h: 5 + Math.random() * 3,
        lean: (Math.random() - 0.5) * 0.25,
      })),
    []
  );
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      {stalks.map((s, i) => (
        <group key={i} position={[s.x, 0, s.z]} rotation={[s.lean, 0, -s.lean]}>
          <mesh position={[0, s.h / 2, 0]} castShadow={shadow}>
            <cylinderGeometry args={[0.07, 0.09, s.h, 6]} />
            <ToonMat color="#7fae3e" />
          </mesh>
          <mesh position={[0, s.h, 0]} scale={[1, 1.6, 1]} castShadow={shadow}>
            <icosahedronGeometry args={[0.8, 0]} />
            <ToonMat color={i % 2 ? '#3d7a1c' : '#4f8f26'} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------ Cây chuối */
export const BananaTree: React.FC<PropProps> = ({ position, rotation = 0, scale = 1, shadow = false }) => (
  <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 1.1, 0]} castShadow={shadow}>
      <cylinderGeometry args={[0.16, 0.22, 2.2, 8]} />
      <ToonMat color="#86a34a" />
    </mesh>
    {Array.from({ length: 6 }).map((_, i) => {
      const a = (i / 6) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.6, 2.35, Math.sin(a) * 0.6]} rotation={[0, -a, 0.55]} castShadow={shadow}>
          <boxGeometry args={[1.5, 0.03, 0.45]} />
          <ToonMat color="#5f9e2f" />
        </mesh>
      );
    })}
  </group>
);

/* ------------------------------------------------------------ Cây đa (big banyan) */
export const BanyanTree: React.FC<PropProps> = ({ position, rotation = 0, scale = 1, shadow = false }) => (
  <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 1.6, 0]} castShadow={shadow}>
      <cylinderGeometry args={[0.55, 0.9, 3.2, 8]} />
      <ToonMat color="#6b4f35" />
    </mesh>
    {[
      [0, 4.2, 0, 2.6],
      [1.6, 3.8, 0.6, 1.8],
      [-1.5, 3.9, -0.4, 1.9],
      [0.3, 4.0, 1.6, 1.7],
    ].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} castShadow={shadow}>
        <icosahedronGeometry args={[r, 1]} />
        <ToonMat color={i % 2 ? '#2f6b22' : '#3a7d2a'} />
      </mesh>
    ))}
  </group>
);

/* ------------------------------------------------------------ Ao làng with lotus */
export const Pond: React.FC<PropProps> = ({ position, rotation = 0, scale = 1 }) => (
  <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.7, 1]}>
      <circleGeometry args={[4, 20]} />
      <meshStandardMaterial color="#3c8fa3" roughness={0.15} metalness={0.2} />
    </mesh>
    <mesh position={[0, 0.0, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.7, 1]}>
      <ringGeometry args={[3.9, 4.4, 20]} />
      <ToonMat color="#8b6b3d" />
    </mesh>
    {[[1, 0.5], [-1.5, -0.8], [0.4, -1.6], [-2, 1.2], [2.2, -0.6]].map(([x, z], i) => (
      <group key={i} position={[x, 0.04, z]}>
        <mesh rotation={[-Math.PI / 2, 0, i]}>
          <circleGeometry args={[0.35, 10, 0.3, Math.PI * 1.8]} />
          <ToonMat color="#3f8f3a" />
        </mesh>
        {i % 2 === 0 && (
          <mesh position={[0.1, 0.15, 0]}>
            <coneGeometry args={[0.12, 0.25, 6]} />
            <ToonMat color="#f9a8d4" emissive="#f472b6" emissiveIntensity={0.2} />
          </mesh>
        )}
      </group>
    ))}
  </group>
);

/* ------------------------------------------------------------ Bù nhìn (scarecrow) */
export const Scarecrow: React.FC<PropProps> = ({ position, rotation = 0, scale = 1, shadow = false }) => (
  <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 1.0, 0]} castShadow={shadow}>
      <cylinderGeometry args={[0.04, 0.04, 2, 5]} />
      <ToonMat color="#7a5a2a" />
    </mesh>
    <mesh position={[0, 1.4, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.035, 0.035, 1.3, 5]} />
      <ToonMat color="#7a5a2a" />
    </mesh>
    <mesh position={[0, 1.25, 0]} castShadow={shadow}>
      <boxGeometry args={[0.6, 0.6, 0.25]} />
      <ToonMat color="#2563eb" />
    </mesh>
    <mesh position={[0, 1.75, 0]}>
      <sphereGeometry args={[0.2, 8, 8]} />
      <ToonMat color="#e9d5a1" />
    </mesh>
    <mesh position={[0, 1.95, 0]}>
      <coneGeometry args={[0.38, 0.22, 12]} />
      <ToonMat color="#f1d27a" />
    </mesh>
  </group>
);

/* ------------------------------------------------------------ Cột đèn lồng (lantern post, glows at night) */
export const LanternPost: React.FC<PropProps> = ({ position, rotation = 0, scale = 1 }) => (
  <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 1.2, 0]}>
      <cylinderGeometry args={[0.05, 0.06, 2.4, 6]} />
      <ToonMat color="#5c3a1a" />
    </mesh>
    <mesh position={[0, 2.3, -0.3]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 0.6, 5]} />
      <ToonMat color="#5c3a1a" />
    </mesh>
    <mesh position={[0, 2.05, -0.55]} scale={[1, 1.2, 1]}>
      <sphereGeometry args={[0.2, 10, 8]} />
      <meshBasicMaterial color="#fb923c" />
    </mesh>
    <mesh position={[0, 2.05, -0.55]}>
      <sphereGeometry args={[0.42, 10, 8]} />
      <meshBasicMaterial color="#fdba74" transparent opacity={0.18} depthWrite={false} />
    </mesh>
  </group>
);

/* ------------------------------------------------------------ Đống rơm nhỏ */
export const SmallHaystack: React.FC<PropProps> = ({ position, rotation = 0, scale = 1 }) => (
  <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.7, 0]}>
      <cylinderGeometry args={[0.9, 1.1, 1.4, 10]} />
      <ToonMat color="#e2b23a" />
    </mesh>
    <mesh position={[0, 1.75, 0]}>
      <coneGeometry args={[0.95, 0.8, 10]} />
      <ToonMat color="#eec459" />
    </mesh>
  </group>
);

/* ------------------------------------------------------------ Bò gặm cỏ (decor) */
export const GrazingBuffalo: React.FC<PropProps> = ({ position, rotation = 0, scale = 1 }) => (
  <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.9, 0]} scale={[1, 0.85, 1.4]}>
      <sphereGeometry args={[0.6, 10, 8]} />
      <ToonMat color="#4b5563" />
    </mesh>
    <mesh position={[0, 0.55, -0.85]} scale={[1, 0.9, 1.1]}>
      <sphereGeometry args={[0.33, 10, 8]} />
      <ToonMat color="#4b5563" />
    </mesh>
    {[[-0.3, -0.4], [0.3, -0.4], [-0.3, 0.5], [0.3, 0.5]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.3, z]}>
        <cylinderGeometry args={[0.1, 0.09, 0.6, 6]} />
        <ToonMat color="#374151" />
      </mesh>
    ))}
  </group>
);
