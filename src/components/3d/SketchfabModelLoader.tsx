import React, { Suspense } from 'react';
import { useGLTF } from '@react-three/drei';

interface SketchfabModelProps {
  modelPath: string;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  fallback?: React.ReactNode;
}

const GLTFModelInternal: React.FC<{
  modelPath: string;
  scale: number;
  position: [number, number, number];
  rotation: [number, number, number];
}> = ({ modelPath, scale, position, rotation }) => {
  const { scene } = useGLTF(modelPath);
  return (
    <primitive
      object={scene.clone()}
      scale={scale}
      position={position}
      rotation={rotation}
      castShadow
      receiveShadow
    />
  );
};

export const SketchfabModelLoader: React.FC<SketchfabModelProps> = ({
  modelPath,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  fallback = null,
}) => {
  return (
    <Suspense fallback={fallback}>
      <GLTFModelInternal
        modelPath={modelPath}
        scale={scale}
        position={position}
        rotation={rotation}
      />
    </Suspense>
  );
};
