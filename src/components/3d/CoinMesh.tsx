import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ToonMat } from './ToonMat';

interface CoinProps {
  position?: [number, number, number];
}

/** Đồng xu vàng with a square hole, like an old Vietnamese coin. */
export const CoinMesh: React.FC<CoinProps> = ({ position = [0, 0.8, 0] }) => {
  const meshRef = useRef<THREE.Group>(null);
  const hoverOffsetRef = useRef(Math.random() * Math.PI * 2);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y += delta * 4;
    hoverOffsetRef.current += delta * 3;
    meshRef.current.position.y = position[1] + Math.sin(hoverOffsetRef.current) * 0.08;
  });

  return (
    <group ref={meshRef} position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.34, 0.34, 0.08, 20]} />
        <ToonMat color="#fcd34d" emissive="#f59e0b" emissiveIntensity={0.35} />
      </mesh>
      <mesh rotation={[0, 0, 0]}>
        <torusGeometry args={[0.27, 0.03, 6, 20]} />
        <ToonMat color="#d97706" />
      </mesh>
      {/* square hole */}
      <mesh>
        <boxGeometry args={[0.13, 0.13, 0.1]} />
        <ToonMat color="#92400e" />
      </mesh>
    </group>
  );
};
