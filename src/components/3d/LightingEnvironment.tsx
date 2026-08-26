import React from 'react';

export const LightingEnvironment: React.FC = () => {
  return (
    <>
      {/* Three.js Scene Background Color - Matches Fog Color Perfectly */}
      <color attach="background" args={['#7dd3fc']} />

      {/* Sunlight with warm golden hue and shadow support */}
      <directionalLight
        position={[20, 30, 20]}
        intensity={1.6}
        color="#fffbeb"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={120}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
        shadow-bias={-0.0005}
      />

      {/* Soft ambient lighting for shadows */}
      <ambientLight color="#fef3c7" intensity={0.6} />

      {/* Hemisphere light: Sky blue on top, paddy green on bottom */}
      <hemisphereLight args={['#7dd3fc', '#15803d', 0.7]} />

      {/* Atmospheric Horizon Fog - Seamlessly dissolves distant objects into sky color */}
      <fog attach="fog" args={['#7dd3fc', 45, 170]} />

      {/* Seamless Base Ground Plane spanning full FOV & horizon (prevents blue background leaks!) */}
      <mesh receiveShadow position={[0, -0.08, 100]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[600, 600]} />
        <meshStandardMaterial color="#15803d" roughness={0.95} />
      </mesh>
    </>
  );
};
