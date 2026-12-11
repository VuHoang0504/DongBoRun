import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ToonMat } from '../ToonMat';

type V3 = [number, number, number];

/* ---------------------------------------------------------------- Đống rơm (jump) */
export const HaystackMesh: React.FC<{ position?: V3 }> = ({ position = [0, 0, 0] }) => (
  <group position={position}>
    <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.62, 0.78, 0.84, 14]} />
      <ToonMat color="#e2b23a" />
    </mesh>
    <mesh position={[0, 0.98, 0]} castShadow>
      <coneGeometry args={[0.66, 0.42, 14]} />
      <ToonMat color="#f1c94d" />
    </mesh>
    <mesh position={[0, 1.2, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 0.25, 5]} />
      <ToonMat color="#7c4a1e" />
    </mesh>
    <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.72, 0.035, 6, 20]} />
      <ToonMat color="#8a5a24" />
    </mesh>
    {/* loose straw */}
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh key={i} position={[Math.cos(i * 1.3) * 0.75, 0.05, Math.sin(i * 1.3) * 0.75]} rotation={[0, i, Math.PI / 2]}>
        <cylinderGeometry args={[0.015, 0.015, 0.4, 3]} />
        <ToonMat color="#f5d36b" />
      </mesh>
    ))}
  </group>
);

/* ---------------------------------------------------------------- Xe bò / xe rùa (jump, long) */
export const CartMesh: React.FC<{ position?: V3 }> = ({ position = [0, 0, 0] }) => (
  <group position={position}>
    {/* bed */}
    <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.35, 0.14, 2.2]} />
      <ToonMat color="#9a6332" />
    </mesh>
    {/* side rails */}
    {[0.64, -0.64].map((x) => (
      <mesh key={x} position={[x, 0.82, 0]} castShadow>
        <boxGeometry args={[0.07, 0.3, 2.2]} />
        <ToonMat color="#7a4a22" />
      </mesh>
    ))}
    {/* load of coconuts / straw */}
    <mesh position={[0, 0.85, -0.2]} castShadow>
      <boxGeometry args={[1.1, 0.3, 1.4]} />
      <ToonMat color="#e2b23a" />
    </mesh>
    {[[-0.3, 0.3], [0.25, 0.45], [0, 0.6]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.98, z]} castShadow>
        <sphereGeometry args={[0.17, 8, 8]} />
        <ToonMat color="#5b7a1f" />
      </mesh>
    ))}
    {/* wooden wheels */}
    {[0.74, -0.74].map((x) => (
      <group key={x} position={[x, 0.42, 0.15]} rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.1, 14]} />
          <ToonMat color="#5c3a1a" />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.12, 0.12, 0.14, 8]} />
          <ToonMat color="#3d2510" />
        </mesh>
      </group>
    ))}
    {/* shafts pointing at the player */}
    {[0.35, -0.35].map((x) => (
      <mesh key={x} position={[x, 0.5, -1.45]} rotation={[0.25, 0, 0]}>
        <boxGeometry args={[0.07, 0.07, 1.0]} />
        <ToonMat color="#7a4a22" />
      </mesh>
    ))}
  </group>
);

/* ---------------------------------------------------------------- Con bò vàng (static blocker) */
export const CowMesh: React.FC<{ position?: V3; color?: string; spot?: string; horn?: string }> = ({
  position = [0, 0, 0],
  color = '#c98a4b',
  spot = '#f5e6cf',
  horn = '#efe6d2',
}) => {
  const head = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Mesh>(null);
  const seed = useMemo(() => Math.random() * 10, []);
  useFrame((state) => {
    const t = state.clock.elapsedTime + seed;
    if (head.current) head.current.rotation.y = Math.sin(t * 0.8) * 0.25;
    if (tail.current) tail.current.rotation.z = Math.sin(t * 3) * 0.4;
  });
  return (
    <group position={position}>
      {/* body faces the player (-Z) */}
      <mesh position={[0, 0.95, 0.1]} castShadow receiveShadow scale={[1, 0.9, 1.3]}>
        <sphereGeometry args={[0.6, 16, 12]} />
        <ToonMat color={color} />
      </mesh>
      <mesh position={[0.25, 1.15, 0.3]} scale={[0.6, 0.5, 0.7]}>
        <sphereGeometry args={[0.45, 10, 8]} />
        <ToonMat color={spot} />
      </mesh>
      {/* legs */}
      {[[-0.32, -0.35], [0.32, -0.35], [-0.32, 0.55], [0.32, 0.55]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.32, z]} castShadow>
          <cylinderGeometry args={[0.1, 0.09, 0.64, 8]} />
          <ToonMat color={color} />
        </mesh>
      ))}
      {/* head */}
      <group ref={head} position={[0, 1.3, -0.65]}>
        <mesh castShadow scale={[1, 0.95, 1.05]}>
          <sphereGeometry args={[0.38, 14, 12]} />
          <ToonMat color={color} />
        </mesh>
        <mesh position={[0, -0.12, -0.3]} scale={[1.1, 0.75, 0.7]}>
          <sphereGeometry args={[0.24, 12, 10]} />
          <ToonMat color="#f2b8a2" />
        </mesh>
        {[0.08, -0.08].map((x) => (
          <mesh key={x} position={[x, -0.1, -0.46]}>
            <sphereGeometry args={[0.03, 6, 6]} />
            <meshBasicMaterial color="#5b3a2e" />
          </mesh>
        ))}
        {[0.16, -0.16].map((x) => (
          <mesh key={x} position={[x, 0.1, -0.32]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshBasicMaterial color="#111" />
          </mesh>
        ))}
        {/* horns + ears */}
        {[1, -1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.3, 0.32, 0]} rotation={[0, 0, -s * 0.9]}>
              <coneGeometry args={[0.06, 0.3, 8]} />
              <ToonMat color={horn} />
            </mesh>
            <mesh position={[s * 0.42, 0.1, 0.05]} rotation={[0, 0, -s * 1.3]} scale={[1, 0.4, 0.7]}>
              <sphereGeometry args={[0.14, 8, 6]} />
              <ToonMat color={color} />
            </mesh>
          </group>
        ))}
      </group>
      {/* tail */}
      <mesh ref={tail} position={[0, 1.0, 0.95]} rotation={[0.3, 0, 0]}>
        <cylinderGeometry args={[0.025, 0.02, 0.6, 5]} />
        <ToonMat color={color} />
      </mesh>
    </group>
  );
};

/* ---------------------------------------------------------------- Trâu (moving across lanes) */
export const BuffaloMesh: React.FC<{ position?: V3 }> = ({ position = [0, 0, 0] }) => {
  const legs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame((state) => {
    const t = state.clock.elapsedTime * 7;
    legs.current.forEach((l, i) => {
      if (l) l.rotation.x = Math.sin(t + (i % 2 === 0 ? 0 : Math.PI)) * 0.45;
    });
  });
  return (
    <group position={position}>
      <mesh position={[0, 1.0, 0.1]} castShadow receiveShadow scale={[1.05, 0.9, 1.35]}>
        <sphereGeometry args={[0.65, 16, 12]} />
        <ToonMat color="#4b5563" />
      </mesh>
      {[[-0.35, -0.4], [0.35, -0.4], [-0.35, 0.6], [0.35, 0.6]].map(([x, z], i) => (
        <mesh key={i} ref={(el) => (legs.current[i] = el)} position={[x, 0.34, z]} castShadow>
          <cylinderGeometry args={[0.12, 0.1, 0.68, 8]} />
          <ToonMat color="#374151" />
        </mesh>
      ))}
      <group position={[0, 1.25, -0.75]}>
        <mesh castShadow scale={[1, 0.9, 1.1]}>
          <sphereGeometry args={[0.4, 14, 12]} />
          <ToonMat color="#4b5563" />
        </mesh>
        <mesh position={[0, -0.12, -0.32]} scale={[1.05, 0.7, 0.7]}>
          <sphereGeometry args={[0.25, 12, 10]} />
          <ToonMat color="#9ca3af" />
        </mesh>
        {[0.17, -0.17].map((x) => (
          <mesh key={x} position={[x, 0.1, -0.33]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshBasicMaterial color="#111" />
          </mesh>
        ))}
        {/* sweeping crescent horns */}
        {[1, -1].map((s) => (
          <mesh key={s} position={[s * 0.38, 0.28, 0.05]} rotation={[0, s * 0.3, s * 0.2]}>
            <torusGeometry args={[0.32, 0.055, 8, 16, Math.PI * 0.8]} />
            <ToonMat color="#e7e2d6" />
          </mesh>
        ))}
      </group>
      {/* Little herder bird on its back (chim sáo) */}
      <mesh position={[0.1, 1.62, 0.2]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <ToonMat color="#111827" />
      </mesh>
      <mesh position={[0.1, 1.64, 0.07]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.03, 0.08, 6]} />
        <ToonMat color="#f59e0b" />
      </mesh>
    </group>
  );
};

/* ---------------------------------------------------------------- Cây tre ngả (slide, one lane) */
export const BambooMesh: React.FC<{ position?: V3; side?: 1 | -1 }> = ({ position = [0, 0, 0], side = 1 }) => (
  <group position={position}>
    {/* two stakes holding a fallen bamboo trunk across the lane */}
    {[1.05, -1.05].map((x) => (
      <mesh key={x} position={[x, 0.75, 0]} rotation={[0, 0, x > 0 ? -0.15 : 0.15]} castShadow>
        <cylinderGeometry args={[0.06, 0.07, 1.6, 6]} />
        <ToonMat color="#7a5a2a" />
      </mesh>
    ))}
    <group position={[0, 1.25, 0]} rotation={[0, 0, side * 0.08]}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.13, 0.13, 3.2, 10]} />
        <ToonMat color="#7fae3e" />
      </mesh>
      {[-1.2, -0.4, 0.4, 1.2].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.145, 0.145, 0.05, 10]} />
          <ToonMat color="#5f8a2a" />
        </mesh>
      ))}
      {/* leaves at the tip */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[side * 1.7, 0.1 + i * 0.05, (i - 1.5) * 0.12]} rotation={[i * 0.6, 0, side * (0.6 + i * 0.2)]}>
          <coneGeometry args={[0.07, 0.5, 4]} />
          <ToonMat color="#4d7c0f" />
        </mesh>
      ))}
    </group>
    {/* warning ribbon */}
    <mesh position={[0, 1.02, -0.02]}>
      <boxGeometry args={[2.1, 0.08, 0.02]} />
      <ToonMat color="#dc2626" />
    </mesh>
  </group>
);

/* ---------------------------------------------------------------- Cổng làng (slide, full width) */
let gateSignTexture: THREE.CanvasTexture | null = null;
const getGateSign = () => {
  if (gateSignTexture) return gateSignTexture;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(0, 0, 512, 96);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 84);
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 54px "Be Vietnam Pro", "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CỔNG LÀNG', 256, 52);
  gateSignTexture = new THREE.CanvasTexture(c);
  gateSignTexture.colorSpace = THREE.SRGBColorSpace;
  return gateSignTexture;
};

export const GateMesh: React.FC<{ position?: V3 }> = ({ position = [0, 0, 0] }) => {
  const sign = useMemo(() => getGateSign(), []);
  return (
    <group position={position}>
      {[4.2, -4.2].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 1.6, 0]} castShadow>
            <boxGeometry args={[0.55, 3.2, 0.55]} />
            <ToonMat color="#e9dcc0" />
          </mesh>
          <mesh position={[0, 3.3, 0]} castShadow>
            <coneGeometry args={[0.5, 0.45, 4]} />
            <ToonMat color="#b45309" />
          </mesh>
        </group>
      ))}
      {/* low beam: must slide */}
      <mesh position={[0, 1.25, 0]} castShadow>
        <boxGeometry args={[8.4, 0.5, 0.4]} />
        <ToonMat color="#92400e" />
      </mesh>
      <mesh position={[0, 1.28, -0.21]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[3.4, 0.62]} />
        <meshBasicMaterial map={sign} />
      </mesh>
      {/* upper beam and tiled roof */}
      <mesh position={[0, 2.6, 0]} castShadow>
        <boxGeometry args={[8.6, 0.3, 0.5]} />
        <ToonMat color="#7c2d12" />
      </mesh>
      <mesh position={[0, 2.12, 0]}>
        <boxGeometry args={[8.2, 0.75, 0.2]} />
        <ToonMat color="#d6c7a3" />
      </mesh>
      <mesh position={[0, 3.05, 0]} rotation={[0, 0, 0]} castShadow scale={[1, 1, 0.35]}>
        <cylinderGeometry args={[0.2, 3.2, 0.7, 4, 1, false, Math.PI / 4]} />
        <ToonMat color="#c2410c" />
      </mesh>
      {/* lanterns */}
      {[2.4, -2.4].map((x) => (
        <mesh key={x} position={[x, 1.75, -0.1]}>
          <sphereGeometry args={[0.18, 10, 8]} />
          <ToonMat color="#ef4444" emissive="#ef4444" emissiveIntensity={0.6} />
        </mesh>
      ))}
    </group>
  );
};
