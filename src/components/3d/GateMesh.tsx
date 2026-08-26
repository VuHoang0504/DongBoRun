import React from 'react';

interface GateProps {
  position?: [number, number, number];
}

export const GateMesh: React.FC<GateProps> = ({ position = [0, 0, 0] }) => {
  return (
    <group position={position}>
      {/* Left Bamboo Pillar */}
      <mesh position={[-1.2, 1.3, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 2.6, 12]} />
        <meshStandardMaterial color="#15803d" roughness={0.5} />
      </mesh>

      {/* Right Bamboo Pillar */}
      <mesh position={[1.2, 1.3, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 2.6, 12]} />
        <meshStandardMaterial color="#15803d" roughness={0.5} />
      </mesh>

      {/* Overhead Low Bar / Gate Sign Beam (Height = 1.35m - Requires SLIDE!) */}
      <mesh position={[0, 1.35, 0]} castShadow>
        <boxGeometry args={[2.6, 0.35, 0.25]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.6} />
      </mesh>

      {/* Village Gate Roof Tiles Accent */}
      <mesh position={[0, 1.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.5, 0.4, 4]} />
        <meshStandardMaterial color="#78350f" roughness={0.7} />
      </mesh>

      {/* "CỔNG LÀNG" Text Banner Sign Plate */}
      <mesh position={[0, 1.35, 0.14]}>
        <planeGeometry args={[1.8, 0.22]} />
        <meshBasicMaterial color="#facc15" />
      </mesh>
    </group>
  );
};
