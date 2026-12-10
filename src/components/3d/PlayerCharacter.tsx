import React, { useRef, Suspense, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';
import { LANE_X_POSITIONS, JUMP_DURATION, JUMP_HEIGHT, SLIDE_DURATION, LANE_SWITCH_SPEED } from '../../utils/constants';

// Import Spiderman GLTF via Vite static asset URL resolver
import spidermanGlbUrl from '../../assets/models/spiderman.glb?url';

// Procedural Fallback Mesh (Chú bé Tèo) if GLTF model is loading
const ProceduralTeoMesh: React.FC = () => {
  return (
    <group position={[0, 0, 0]}>
      {/* Torso */}
      <mesh position={[0, 0.85, 0]} castShadow>
        <boxGeometry args={[0.55, 0.75, 0.35]} />
        <meshStandardMaterial color="#78350f" roughness={0.7} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.45, 0]} castShadow>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshStandardMaterial color="#fde047" roughness={0.5} />
      </mesh>
      {/* Nón Lá */}
      <mesh position={[0, 1.72, 0]} castShadow>
        <coneGeometry args={[0.48, 0.32, 32]} />
        <meshStandardMaterial color="#facc15" roughness={0.4} />
      </mesh>
    </group>
  );
};

// 3D Spiderman Model Loaded with Auto-Scaling & Auto-Centering
const SpidermanGLTFModel: React.FC = () => {
  const { scene } = useGLTF(spidermanGlbUrl);

  // Auto-Scale & Auto-Center Bounding Box Math
  const { clonedScene, autoScale, yOffset } = useMemo(() => {
    const clone = scene.clone(true);

    // Compute bounding box
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);

    // Standard human height target = 1.75 meters
    const currentHeight = size.y > 0 ? size.y : 1;
    const targetScale = 1.75 / currentHeight;

    // Feet Y offset alignment
    const minCalculatedY = box.min.y * targetScale;

    clone.traverse((child: THREE.Object3D) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    return {
      clonedScene: clone,
      autoScale: targetScale,
      yOffset: -minCalculatedY,
    };
  }, [scene]);

  return (
    <group>
      <group position={[0, yOffset, 0]} rotation={[0, Math.PI, 0]} scale={autoScale}>
        <primitive object={clonedScene} />
      </group>
      {/* Iconic Nón Lá on Spiderman (world units, outside the model's auto-scale) */}
      <mesh position={[0, 1.82, 0.05]} castShadow>
        <coneGeometry args={[0.42, 0.28, 32]} />
        <meshStandardMaterial color="#facc15" roughness={0.4} />
      </mesh>
    </group>
  );
};

// Preload GLTF Model
useGLTF.preload(spidermanGlbUrl);

export const PlayerCharacter: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const meshGroupRef = useRef<THREE.Group>(null);

  // Jump & Slide local timers
  const jumpProgressRef = useRef(0);
  const slideProgressRef = useRef(0);

  const {
    gameState,
    currentLane,
    isJumping,
    isSliding,
    setJumping,
    setSliding,
    updateDistance,
    activePowerUp,
  } = useGameStore();

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    // Update game distance score in main loop when playing
    if (gameState === 'PLAYING') {
      updateDistance(delta);
    }

    const currentPos = groupRef.current.position;
    const targetX = LANE_X_POSITIONS[currentLane];

    // 1. Smooth Lane Switching Lerp (X-Axis)
    currentPos.x = THREE.MathUtils.lerp(currentPos.x, targetX, delta * LANE_SWITCH_SPEED);

    // Dynamic Body Roll (Z-Axis rotation during lane switch)
    const laneDiff = targetX - currentPos.x;
    if (meshGroupRef.current) {
      meshGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        meshGroupRef.current.rotation.z,
        -laneDiff * 0.15,
        delta * 12
      );
    }

    // 2. Jump Parabolic Dynamics (Y-Axis)
    let posY = 0;
    if (isJumping) {
      jumpProgressRef.current += delta;
      const progress = Math.min(jumpProgressRef.current / JUMP_DURATION, 1.0);
      posY = Math.sin(progress * Math.PI) * JUMP_HEIGHT;

      // Slight forward pitch while jumping
      if (meshGroupRef.current) {
        meshGroupRef.current.rotation.x = -Math.sin(progress * Math.PI) * 0.3;
      }

      if (jumpProgressRef.current >= JUMP_DURATION) {
        jumpProgressRef.current = 0;
        setJumping(false);
      }
    } else {
      jumpProgressRef.current = 0;
    }

    // 3. Slide Squat Dynamics
    let targetScaleY = 1.0;
    let slideYOffset = 0;
    if (isSliding) {
      slideProgressRef.current += delta;
      targetScaleY = 0.5;
      slideYOffset = -0.3;

      // Forward tilt during slide
      if (meshGroupRef.current) {
        meshGroupRef.current.rotation.x = THREE.MathUtils.lerp(
          meshGroupRef.current.rotation.x,
          0.7,
          delta * 15
        );
      }

      if (slideProgressRef.current >= SLIDE_DURATION) {
        slideProgressRef.current = 0;
        setSliding(false);
      }
    } else {
      slideProgressRef.current = 0;
      if (!isJumping && meshGroupRef.current) {
        meshGroupRef.current.rotation.x = THREE.MathUtils.lerp(
          meshGroupRef.current.rotation.x,
          0,
          delta * 15
        );
      }
    }

    // Apply Y position & scale Y
    currentPos.y = posY + slideYOffset;

    if (meshGroupRef.current) {
      meshGroupRef.current.scale.y = THREE.MathUtils.lerp(
        meshGroupRef.current.scale.y,
        targetScaleY,
        delta * 15
      );
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <group ref={meshGroupRef}>
        {/* Load Spiderman GLTF Model with Procedural Fallback */}
        <Suspense fallback={<ProceduralTeoMesh />}>
          <SpidermanGLTFModel />
        </Suspense>

        {/* Power-Up Active Visual Auras */}
        {activePowerUp === 'SHIELD' && (
          <mesh position={[0, 0.9, 0]}>
            <sphereGeometry args={[1.25, 24, 24]} />
            <meshStandardMaterial color="#4ade80" transparent opacity={0.4} wireframe />
          </mesh>
        )}
        {activePowerUp === 'MAGNET' && (
          <mesh position={[0, 0.9, 0]}>
            <torusGeometry args={[1.1, 0.05, 16, 32]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.7} />
          </mesh>
        )}
        {activePowerUp === 'NITRO' && (
          <mesh position={[0, 0.9, 0]}>
            <sphereGeometry args={[1.3, 16, 16]} />
            <meshStandardMaterial color="#f97316" transparent opacity={0.45} wireframe />
          </mesh>
        )}
      </group>
    </group>
  );
};
