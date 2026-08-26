import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CaPhePowerUpProps {
  position?: [number, number, number];
}

export const CaPhePowerUpMesh: React.FC<CaPhePowerUpProps> = ({ position = [0, 0.8, 0] }) => {
  const meshRef = useRef<THREE.Group>(null);
  const hoverOffsetRef = useRef(Math.random() * Math.PI * 2);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y += delta * 2.5;
    hoverOffsetRef.current += delta * 3;
    meshRef.current.position.y = position[1] + Math.sin(hoverOffsetRef.current) * 0.1;
  });

  return (
    <group ref={meshRef} position={position}>
      {/* Cup Cylinder (Clear/Milk Coffee Color) */}
      <mesh castShadow position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.3, 0.22, 0.6, 16]} />
        <meshStandardMaterial color="#d97706" roughness={0.4} />
      </mesh>

      {/* White Condensed Milk Bottom Layer */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.23, 0.22, 0.15, 16]} />
        <meshStandardMaterial color="#fef08a" roughness={0.5} />
      </mesh>

      {/* Red Drinking Straw */}
      <mesh position={[0.1, 0.55, 0]} rotation={[0, 0, -0.2]}>
        <cylinderGeometry args={[0.025, 0.025, 0.5, 8]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>

      {/* Nitro Flame Red Ring Accent */}
      <mesh position={[0, 0.3, 0]}>
        <torusGeometry args={[0.5, 0.03, 12, 24]} />
        <meshBasicMaterial color="#f97316" />
      </mesh>
    </group>
  );
};
