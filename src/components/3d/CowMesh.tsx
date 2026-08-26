import React from 'react';

interface CowProps {
  position?: [number, number, number];
}

export const CowMesh: React.FC<CowProps> = ({ position = [0, 0, 0] }) => {
  return (
    <group position={position}>
      {/* Main Body */}
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.75, 1.4]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.15, -0.75]} castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.45, 0.5]} />
        <meshStandardMaterial color="#92400e" roughness={0.75} />
      </mesh>

      {/* Snout / Nose */}
      <mesh position={[0, 1.05, -1.02]} castShadow>
        <boxGeometry args={[0.35, 0.25, 0.2]} />
        <meshStandardMaterial color="#fde047" roughness={0.6} />
      </mesh>

      {/* Left Horn */}
      <mesh position={[-0.32, 1.4, -0.7]} rotation={[0, 0, -0.5]} castShadow>
        <cylinderGeometry args={[0.04, 0.08, 0.35, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} />
      </mesh>

      {/* Right Horn */}
      <mesh position={[0.32, 1.4, -0.7]} rotation={[0, 0, 0.5]} castShadow>
        <cylinderGeometry args={[0.04, 0.08, 0.35, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} />
      </mesh>

      {/* 4 Legs */}
      <mesh position={[-0.32, 0.25, 0.45]} castShadow>
        <boxGeometry args={[0.2, 0.5, 0.2]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>
      <mesh position={[0.32, 0.25, 0.45]} castShadow>
        <boxGeometry args={[0.2, 0.5, 0.2]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>
      <mesh position={[-0.32, 0.25, -0.45]} castShadow>
        <boxGeometry args={[0.2, 0.5, 0.2]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>
      <mesh position={[0.32, 0.25, -0.45]} castShadow>
        <boxGeometry args={[0.2, 0.5, 0.2]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>
    </group>
  );
};
