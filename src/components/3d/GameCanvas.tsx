import React from 'react';
import { Canvas } from '@react-three/fiber';
import { LightingEnvironment } from './LightingEnvironment';
import { TrackSegmentManager } from './TrackSegmentManager';
import { PlayerCharacter } from './PlayerCharacter';
import { useControls } from '../../hooks/useControls';

const CanvasContent: React.FC = () => {
  // Attach Keyboard & Touch Swipe Controls Hook
  useControls();

  return (
    <>
      <LightingEnvironment />
      <TrackSegmentManager />
      <PlayerCharacter />
    </>
  );
};

export const GameCanvas: React.FC = () => {
  return (
    <div className="w-full h-full absolute inset-0 bg-sky-300">
      <Canvas
        shadows
        camera={{
          position: [0, 3.8, -7],
          fov: 60,
          near: 0.1,
          far: 250,
        }}
        dpr={[1, 2]}
      >
        <CanvasContent />
      </Canvas>
    </div>
  );
};
