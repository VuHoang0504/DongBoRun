import React from 'react';
import { LANE_X_POSITIONS } from '../../utils/constants';

export const GroundTrack: React.FC = () => {
  return (
    <group position={[0, 0, 40]}>
      {/* Central Dirt Road (Running path) */}
      <mesh receiveShadow position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 200]} />
        <meshStandardMaterial color="#854d0e" roughness={0.9} metalness={0.1} />
      </mesh>

      {/* 3 Lane Guide Markers (Subtle soil strips) */}
      {LANE_X_POSITIONS.map((xPos, idx) => (
        <mesh key={idx} position={[xPos, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.08, 200]} />
          <meshBasicMaterial color="#fde047" opacity={0.35} transparent />
        </mesh>
      ))}

      {/* Left Paddy Field Ground */}
      <mesh receiveShadow position={[-25, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 200]} />
        <meshStandardMaterial color="#15803d" roughness={0.8} />
      </mesh>

      {/* Right Paddy Field Ground */}
      <mesh receiveShadow position={[25, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 200]} />
        <meshStandardMaterial color="#166534" roughness={0.8} />
      </mesh>

      {/* Decorative roadside bamboo fence posts along left & right track bounds */}
      {Array.from({ length: 20 }).map((_, i) => {
        const zPos = -90 + i * 10;
        return (
          <group key={i}>
            {/* Left fence post */}
            <mesh position={[-4.2, 0.6, zPos]} castShadow>
              <cylinderGeometry args={[0.08, 0.08, 1.2, 8]} />
              <meshStandardMaterial color="#4ade80" roughness={0.5} />
            </mesh>

            {/* Right fence post */}
            <mesh position={[4.2, 0.6, zPos]} castShadow>
              <cylinderGeometry args={[0.08, 0.08, 1.2, 8]} />
              <meshStandardMaterial color="#4ade80" roughness={0.5} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
