import React from 'react';

interface HaystackProps {
  position?: [number, number, number];
}

export const HaystackMesh: React.FC<HaystackProps> = ({ position = [0, 0, 0] }) => {
  return (
    <group position={position}>
      {/* Base Straw Cylinder */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.7, 0.95, 0.9, 16]} />
        <meshStandardMaterial color="#eab308" roughness={0.9} />
      </mesh>

      {/* Top Straw Dome Cone */}
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.75, 0.6, 16]} />
        <meshStandardMaterial color="#facc15" roughness={0.85} />
      </mesh>

      {/* Straw Binding Rope Ring */}
      <mesh position={[0, 0.5, 0]}>
        <torusGeometry args={[0.82, 0.04, 8, 24]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
    </group>
  );
};
