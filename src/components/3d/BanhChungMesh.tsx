import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface BanhChungProps {
  position?: [number, number, number];
}

export const BanhChungMesh: React.FC<BanhChungProps> = ({ position = [0, 0.8, 0] }) => {
  const meshRef = useRef<THREE.Group>(null);
  const hoverOffsetRef = useRef(Math.random() * Math.PI * 2);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y += delta * 2;
    hoverOffsetRef.current += delta * 3;
    meshRef.current.position.y = position[1] + Math.sin(hoverOffsetRef.current) * 0.1;
  });

  return (
    <group ref={meshRef} position={position}>
      {/* Main Square Bánh Chưng (Green Dong Leaf Wrap) */}
      <mesh castShadow>
        <boxGeometry args={[0.7, 0.3, 0.7]} />
        <meshStandardMaterial color="#16a34a" roughness={0.6} />
      </mesh>

      {/* Yellow Bamboo String Ties (Lạt tre) */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.72, 0.31, 0.12]} />
        <meshStandardMaterial color="#fde047" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.12, 0.31, 0.72]} />
        <meshStandardMaterial color="#fde047" roughness={0.5} />
      </mesh>

      {/* Glowing Green Shield Item Ring */}
      <mesh>
        <torusGeometry args={[0.6, 0.03, 12, 24]} />
        <meshBasicMaterial color="#4ade80" />
      </mesh>
    </group>
  );
};
