import React from 'react';
import { Canvas } from '@react-three/fiber';
import { LightingEnvironment } from './LightingEnvironment';
import { TrackSegmentManager } from './TrackSegmentManager';
import { PlayerCharacter } from './PlayerCharacter';
import { CameraRig } from './CameraRig';
import { WindClock } from './scenery/ChunkScenery';
import { FrameLimiter, FpsCounter, QualityController } from './PerformanceControls';
import { useControls } from '../../hooks/useControls';
import { useGameStore } from '../../store/useGameStore';
import { useSettingsStore } from '../../store/useSettingsStore';

const CanvasContent: React.FC = () => {
  useControls();
  // A new run regenerates the whole track
  const runId = useGameStore((s) => s.runId);

  return (
    <>
      <FrameLimiter />
      <FpsCounter />
      <QualityController />
      <WindClock />
      <LightingEnvironment />
      <TrackSegmentManager key={runId} />
      <PlayerCharacter />
      <CameraRig />
    </>
  );
};

export const GameCanvas: React.FC = () => {
  const fpsCap = useSettingsStore((s) => s.fpsCap);
  const quality = useSettingsStore.getState().quality;

  return (
    <div className="w-full h-full absolute inset-0 bg-sky-300">
      <Canvas
        shadows={quality === 'high'}
        frameloop={fpsCap ? 'demand' : 'always'}
        camera={{ position: [0, 3.8, -7], fov: 60, near: 0.1, far: 420 }}
        dpr={quality === 'high' ? [1, 2] : 1}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <CanvasContent />
      </Canvas>
    </div>
  );
};
