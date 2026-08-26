import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface NonLaPowerUpProps {
  position?: [number, number, number];
}

export const NonLaPowerUpMesh: React.FC<NonLaPowerUpProps> = ({ position = [0, 0.8, 0] }) => {
  const meshRef = useRef<THREE.Group>(null);
  const hoverOffsetRef = useRef(Math.random() * Math.PI * 2);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y += delta * 3;
    hoverOffsetRef.current += delta * 3;
    meshRef.current.position.y = position[1] + Math.sin(hoverOffsetRef.current) * 0.1;
  });

  return (
    <group ref={meshRef} position={position}>
      {/* Floating Straw Hat Cone */}
      <mesh castShadow>
        <coneGeometry args={[0.55, 0.35, 32]} />
        <meshStandardMaterial color="#facc15" roughness={0.3} metalness={0.2} />
      </mesh>

      {/* Magnet Field Blue Ring */}
      <mesh position={[0, -0.05, 0]}>
        <torusGeometry args={[0.65, 0.03, 12, 24]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
    </group>
  );
};
