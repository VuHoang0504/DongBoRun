import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';
import { playerRuntime } from '../../game/playerRuntime';

const desiredPos = new THREE.Vector3();
const desiredLook = new THREE.Vector3();

/** Moves the camera between the menu showcase shots and the chase camera, with crash shake. */
export const CameraRig: React.FC = () => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const look = useRef(new THREE.Vector3(0, 1, 6));
  const initialised = useRef(false);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const s = useGameStore.getState();
    const portrait = size.width / size.height < 0.85;
    const px = playerRuntime.x;
    let speed = 3.5;

    switch (s.gameState) {
      case 'MENU':
      case 'SHOP':
        if (portrait) {
          desiredPos.set(0, 1.7, 5.2);
          desiredLook.set(0, 1.45, 0);
        } else {
          desiredPos.set(-1.1, 1.5, 4.4);
          desiredLook.set(-1.5, 1.0, 0);
        }
        break;
      case 'CHARACTER_SELECT':
        // Frame the character in the upper half, above the info panel
        desiredPos.set(0, 1.1, portrait ? 5.2 : 4.0);
        desiredLook.set(0, portrait ? 0.1 : 0.3, 0);
        break;
      case 'GAMEOVER':
        desiredPos.set(px + 2.8, 2.4, -3.6);
        desiredLook.set(px, 0.8, 0.5);
        speed = 2.5;
        break;
      default:
        // Chase camera
        desiredPos.set(px * 0.55, portrait ? 4.4 : 3.7, portrait ? -8 : -6.8);
        desiredLook.set(px * 0.4, 1.1, 7);
        speed = 6;
    }

    if (!initialised.current) {
      camera.position.copy(desiredPos);
      look.current.copy(desiredLook);
      initialised.current = true;
    }

    const k = 1 - Math.exp(-delta * speed);
    camera.position.lerp(desiredPos, k);
    look.current.lerp(desiredLook, k);

    // Crash / shield shake
    if (playerRuntime.crashShake > 0) {
      playerRuntime.crashShake = Math.max(0, playerRuntime.crashShake - delta);
      const a = playerRuntime.crashShake * 0.6;
      camera.position.x += (Math.random() - 0.5) * a;
      camera.position.y += (Math.random() - 0.5) * a;
    }

    camera.lookAt(look.current);

    const fov = portrait ? 72 : 60;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
};
