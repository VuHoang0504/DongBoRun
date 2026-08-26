import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CoinProps {
  position?: [number, number, number];
}

export const CoinMesh: React.FC<CoinProps> = ({ position = [0, 0.8, 0] }) => {
  const meshRef = useRef<THREE.Group>(null);
  const hoverOffsetRef = useRef(Math.random() * Math.PI * 2);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Continuous 360 rotation around Y axis
    meshRef.current.rotation.y += delta * 4;

    // Subtle up-down hovering
    hoverOffsetRef.current += delta * 3;
    meshRef.current.position.y = position[1] + Math.sin(hoverOffsetRef.current) * 0.08;
  });

  return (
    <group ref={meshRef} position={position}>
      {/* Outer Gold Disc Coin */}
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.08, 24]} />
        <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Inner Raised Ring Accent */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.22, 0.03, 12, 24]} />
        <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
};
