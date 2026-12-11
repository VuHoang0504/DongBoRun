import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CHUNK_LENGTH } from '../../../utils/constants';
import { getDirtRoadTexture } from '../../../utils/toon';
import { ToonMat } from '../ToonMat';
import {
  House,
  ArecaPalm,
  BambooGrove,
  BananaTree,
  BanyanTree,
  Pond,
  Scarecrow,
  LanternPost,
  SmallHaystack,
  GrazingBuffalo,
} from './SceneryProps';

const ROAD_HALF = 3.8;
const VERGE_END = 5.2;
const PADDY_END = 15;

/* ===================================================================== shared wind time */
export const windUniform = { value: 0 };

/** Updates the shared wind clock once per frame. Mount exactly once. */
export const WindClock: React.FC = () => {
  useFrame((_, delta) => {
    windUniform.value += delta;
  });
  return null;
};

/* ===================================================================== rice paddies (instanced) */
const riceGeometry = (() => {
  const g = new THREE.ConeGeometry(0.12, 0.7, 5, 1, true);
  g.translate(0, 0.375, 0);
  return g;
})();

const riceMaterial = (() => {
  const m = new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = windUniform;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float phase = instanceMatrix[3].x * 0.35 + instanceMatrix[3].z * 0.22;
          float sway = sin(uTime * 1.8 + phase) * 0.12 + sin(uTime * 3.1 + phase * 1.7) * 0.04;
          transformed.x += sway * position.y;
          transformed.z += sway * 0.5 * position.y;
        #endif`
      );
  };
  return m;
})();

/** Fixed rice layout shared by every chunk (one draw call per chunk). */
const RICE_LAYOUT = (() => {
  const out: { x: number; z: number; s: number; c: THREE.Color }[] = [];
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const green = new THREE.Color('#5aa02c');
  const gold = new THREE.Color('#d9b23a');
  for (const side of [1, -1]) {
    for (let x = VERGE_END + 0.5; x < PADDY_END - 0.4; x += 0.85) {
      for (let z = 0.4; z < CHUNK_LENGTH; z += 0.95) {
        if (Math.abs(z - 15) < 0.6) continue; // cross dike
        const c = green.clone().lerp(gold, Math.min(1, Math.max(0, (x - VERGE_END) / 12 + (rand() - 0.5) * 0.5)));
        out.push({ x: side * (x + (rand() - 0.5) * 0.3), z: z + (rand() - 0.5) * 0.3, s: 0.8 + rand() * 0.45, c });
      }
    }
  }
  return out;
})();

const RiceField: React.FC = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    RICE_LAYOUT.forEach((r, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), (i * 1.7) % Math.PI);
      m.compose(new THREE.Vector3(r.x, 0, r.z), q, new THREE.Vector3(r.s, r.s, r.s));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, r.c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);
  return <instancedMesh ref={ref} args={[riceGeometry, riceMaterial, RICE_LAYOUT.length]} frustumCulled={false} />;
};

/* ===================================================================== fence posts (instanced) */
const postGeometry = new THREE.CylinderGeometry(0.06, 0.07, 1.0, 5).translate(0, 0.5, 0);
const POSTS = (() => {
  const out: [number, number][] = [];
  for (const side of [1, -1]) for (let z = 0; z < CHUNK_LENGTH; z += 2.5) out.push([side * 4.4, z]);
  return out;
})();

const FencePosts: React.FC = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    POSTS.forEach(([x, z], i) => {
      m.makeTranslation(x, 0, z);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);
  return (
    <instancedMesh ref={ref} args={[postGeometry, undefined, POSTS.length]} castShadow frustumCulled={false}>
      <ToonMat color="#9bb158" />
    </instancedMesh>
  );
};

/* ===================================================================== static chunk ground */
export const ChunkGround: React.FC = React.memo(() => {
  const dirt = useMemo(() => {
    const t = getDirtRoadTexture().clone();
    t.repeat.set(1, CHUNK_LENGTH / 15);
    t.needsUpdate = true;
    return t;
  }, []);
  const half = CHUNK_LENGTH / 2;
  return (
    <group>
      {/* Dirt road */}
      <mesh receiveShadow position={[0, 0, half]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ROAD_HALF * 2, CHUNK_LENGTH]} />
        <meshLambertMaterial map={dirt} />
      </mesh>
      {[1, -1].map((side) => (
        <group key={side}>
          {/* Grass verge */}
          <mesh receiveShadow position={[side * (ROAD_HALF + VERGE_END) / 2, 0.01, half]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[VERGE_END - ROAD_HALF, CHUNK_LENGTH]} />
            <ToonMat color="#6fae3a" />
          </mesh>
          {/* Paddy water */}
          <mesh receiveShadow position={[side * (VERGE_END + PADDY_END) / 2, -0.06, half]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[PADDY_END - VERGE_END, CHUNK_LENGTH]} />
            <meshStandardMaterial color="#5b8f6e" roughness={0.25} metalness={0.15} />
          </mesh>
          {/* Dikes (bờ ruộng) */}
          <mesh position={[side * PADDY_END, 0.08, half]}>
            <boxGeometry args={[0.8, 0.3, CHUNK_LENGTH]} />
            <ToonMat color="#7c9a3f" />
          </mesh>
          <mesh position={[side * (VERGE_END + PADDY_END) / 2, 0.06, 15]}>
            <boxGeometry args={[PADDY_END - VERGE_END, 0.25, 0.6]} />
            <ToonMat color="#7c9a3f" />
          </mesh>
          {/* Fence rails */}
          {[0.45, 0.85].map((y) => (
            <mesh key={y} position={[side * 4.4, y, half]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.035, 0.035, CHUNK_LENGTH, 5]} />
              <ToonMat color="#b5c56c" />
            </mesh>
          ))}
        </group>
      ))}
      <RiceField />
      <FencePosts />
    </group>
  );
});

/* ===================================================================== random decor per chunk */
export type SceneryKind =
  | 'house'
  | 'areca'
  | 'bamboo'
  | 'banana'
  | 'banyan'
  | 'pond'
  | 'scarecrow'
  | 'lantern'
  | 'haystack'
  | 'buffalo';

export interface SceneryItem {
  kind: SceneryKind;
  x: number;
  z: number;
  rot: number;
  scale: number;
  variant: number;
}

const HOUSE_WALLS = ['#efe3c4', '#f5e9cf', '#e8d8b0', '#f0dcc0'];
const HOUSE_ROOFS = ['#b9472a', '#a63d22', '#c2552f', '#8f3a1f'];

export const generateScenery = (rng: () => number = Math.random): SceneryItem[] => {
  const items: SceneryItem[] = [];
  const add = (kind: SceneryKind, x: number, z: number, scale = 1, rot = rng() * Math.PI * 2) =>
    items.push({ kind, x, z, rot, scale, variant: Math.floor(rng() * 4) });

  for (const side of [1, -1]) {
    // Village belt beyond the paddies
    const slots = [3 + rng() * 6, 13 + rng() * 6, 23 + rng() * 5];
    slots.forEach((z) => {
      const r = rng();
      const x = side * (18 + rng() * 14);
      if (r < 0.25) add('house', x, z, 0.9 + rng() * 0.3, side > 0 ? Math.PI / 2 : -Math.PI / 2);
      else if (r < 0.45) add('areca', x, z, 0.9 + rng() * 0.4);
      else if (r < 0.62) add('bamboo', x, z, 1 + rng() * 0.3);
      else if (r < 0.72) add('banyan', side * (24 + rng() * 10), z, 1 + rng() * 0.3);
      else if (r < 0.82) add('pond', side * (22 + rng() * 8), z, 0.9 + rng() * 0.3);
      else if (r < 0.92) add('banana', x, z, 0.9 + rng() * 0.3);
      else add('buffalo', x, z, 1);
    });
    // A row of areca palms on the dike sometimes
    if (rng() < 0.35) [5, 12, 19, 26].forEach((z) => add('areca', side * (PADDY_END + 0.3), z, 0.8 + rng() * 0.3));
    // Inside the paddies
    if (rng() < 0.3) add('scarecrow', side * (8 + rng() * 5), 4 + rng() * 22, 1, side > 0 ? -Math.PI / 2 : Math.PI / 2);
    if (rng() < 0.25) add('haystack', side * (16.5 + rng() * 1.5), rng() * 28, 0.8 + rng() * 0.4);
  }
  // Lantern posts along the road (visible glow at night)
  if (rng() < 0.6) {
    const side = rng() < 0.5 ? 1 : -1;
    add('lantern', side * 4.9, 8 + rng() * 14, 1, side > 0 ? Math.PI / 2 : -Math.PI / 2);
  }
  return items;
};

export const ChunkScenery: React.FC<{ items: SceneryItem[] }> = React.memo(({ items }) => (
  <group>
    {items.map((it, i) => {
      const p: [number, number, number] = [it.x, 0, it.z];
      const near = Math.abs(it.x) < 24;
      switch (it.kind) {
        case 'house':
          return <House key={i} position={p} rotation={it.rot} scale={it.scale} shadow={near} wall={HOUSE_WALLS[it.variant]} roof={HOUSE_ROOFS[it.variant]} />;
        case 'areca':
          return <ArecaPalm key={i} position={p} rotation={it.rot} scale={it.scale} shadow={near} />;
        case 'bamboo':
          return <BambooGrove key={i} position={p} rotation={it.rot} scale={it.scale} shadow={near} />;
        case 'banana':
          return <BananaTree key={i} position={p} rotation={it.rot} scale={it.scale} shadow={near} />;
        case 'banyan':
          return <BanyanTree key={i} position={p} rotation={it.rot} scale={it.scale} />;
        case 'pond':
          return <Pond key={i} position={p} rotation={it.rot} scale={it.scale} />;
        case 'scarecrow':
          return <Scarecrow key={i} position={p} rotation={it.rot} scale={it.scale} shadow />;
        case 'lantern':
          return <LanternPost key={i} position={p} rotation={it.rot} />;
        case 'haystack':
          return <SmallHaystack key={i} position={p} rotation={it.rot} scale={it.scale} />;
        case 'buffalo':
          return <GrazingBuffalo key={i} position={p} rotation={it.rot} scale={it.scale} />;
        default:
          return null;
      }
    })}
  </group>
));
