import React, { useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSettingsStore } from '../../store/useSettingsStore';

/** Frames rendered in the last second, read by the DOM FPS badge */
export const fpsStats = { fps: 0 };

/**
 * Caps rendering at 30 or 60 FPS. The Canvas runs with frameloop="demand" while a cap is set,
 * and this loop requests a frame only when enough time has passed.
 */
export const FrameLimiter: React.FC = () => {
  const fpsCap = useSettingsStore((s) => s.fpsCap);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    if (!fpsCap) return;
    const interval = 1000 / fpsCap;
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const elapsed = t - last;
      // 1ms tolerance so a 60Hz screen does not skip frames due to timer jitter
      if (elapsed >= interval - 1) {
        last = t - (elapsed % interval > interval - 1 ? 0 : elapsed % interval);
        invalidate();
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [fpsCap, invalidate]);

  return null;
};

/** Counts rendered frames per second. */
export const FpsCounter: React.FC = () => {
  const acc = React.useRef({ frames: 0, time: 0 });
  useFrame((_, delta) => {
    acc.current.frames++;
    acc.current.time += delta;
    if (acc.current.time >= 0.5) {
      fpsStats.fps = Math.round(acc.current.frames / acc.current.time);
      acc.current.frames = 0;
      acc.current.time = 0;
    }
  });
  return null;
};

/** Applies the graphics quality setting (shadows + pixel ratio) without remounting the scene. */
export const QualityController: React.FC = () => {
  const quality = useSettingsStore((s) => s.quality);
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const setDpr = useThree((s) => s.setDpr);

  useEffect(() => {
    const high = quality === 'high';
    setDpr(high ? Math.min(2, window.devicePixelRatio) : Math.min(1, window.devicePixelRatio));
    if (gl.shadowMap.enabled !== high) {
      gl.shadowMap.enabled = high;
      gl.shadowMap.needsUpdate = true;
      scene.traverse((obj) => {
        const mat = (obj as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => (m.needsUpdate = true));
        else if (mat) mat.needsUpdate = true;
      });
    }
  }, [quality, gl, scene, setDpr]);

  return null;
};
