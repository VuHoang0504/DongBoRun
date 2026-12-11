import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';
import { BIOMES } from '../../data/biomes';
import { ToonMat } from './ToonMat';

const tmpA = new THREE.Color();

const lerpColor = (target: THREE.Color, hex: string, k: number) => target.lerp(tmpA.set(hex), k);

let dotTexture: THREE.CanvasTexture | null = null;
const getDotTexture = () => {
  if (dotTexture) return dotTexture;
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.6)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
  dotTexture = new THREE.CanvasTexture(c);
  return dotTexture;
};

/** Gradient sky dome */
const SkyDome: React.FC<{ uniforms: { top: { value: THREE.Color }; bottom: { value: THREE.Color } } }> = ({ uniforms }) => (
  <mesh renderOrder={-1}>
    <sphereGeometry args={[320, 24, 16]} />
    <shaderMaterial
      side={THREE.BackSide}
      depthWrite={false}
      fog={false}
      uniforms={uniforms}
      vertexShader={`varying float vH; void main(){ vH = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
      fragmentShader={`
        uniform vec3 top;
        uniform vec3 bottom;
        varying float vH;
        void main() {
          float t = smoothstep(-0.05, 0.55, vH);
          gl_FragColor = vec4(mix(bottom, top, t), 1.0);
          #include <colorspace_fragment>
        }
      `}
    />
  </mesh>
);

const Stars: React.FC<{ opacityRef: React.MutableRefObject<number> }> = ({ opacityRef }) => {
  const mat = useRef<THREE.PointsMaterial>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(400 * 3);
    for (let i = 0; i < 400; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.45;
      arr[i * 3] = Math.sin(phi) * Math.cos(theta) * 300;
      arr[i * 3 + 1] = Math.cos(phi) * 300;
      arr[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * 300;
    }
    return arr;
  }, []);
  useFrame(() => {
    if (mat.current) mat.current.opacity = opacityRef.current;
  });
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial ref={mat} size={2.2} map={getDotTexture()} color="#ffffff" transparent depthWrite={false} fog={false} sizeAttenuation />
    </points>
  );
};

const Fireflies: React.FC<{ opacityRef: React.MutableRefObject<number> }> = ({ opacityRef }) => {
  const COUNT = 140;
  const pts = useRef<THREE.Points>(null);
  const mat = useRef<THREE.PointsMaterial>(null);
  const base = useMemo(() => {
    const arr = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      const side = Math.random() < 0.5 ? 1 : -1;
      arr[i * 3] = side * (4.5 + Math.random() * 12);
      arr[i * 3 + 1] = 0.4 + Math.random() * 2.6;
      arr[i * 3 + 2] = -5 + Math.random() * 70;
    }
    return arr;
  }, []);
  const positions = useMemo(() => base.slice(), [base]);
  useFrame((state) => {
    if (mat.current) mat.current.opacity = opacityRef.current * (0.7 + Math.sin(state.clock.elapsedTime * 3) * 0.3);
    if (!pts.current || opacityRef.current < 0.01) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3] = base[i * 3] + Math.sin(t * 0.7 + i) * 0.6;
      positions[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 1.3 + i * 2.1) * 0.35;
      positions[i * 3 + 2] = base[i * 3 + 2] + Math.cos(t * 0.5 + i) * 0.8;
    }
    pts.current.geometry.attributes.position.needsUpdate = true;
  });
  return (
    <points ref={pts}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={mat}
        size={0.35}
        map={getDotTexture()}
        color="#fef08a"
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
};

/** Distant blue mountains, clouds and kites on the horizon (static, the world scrolls under them). */
const Horizon: React.FC = () => {
  const kites = useRef<THREE.Group>(null);
  const clouds = useRef<THREE.Group>(null);
  const mountains = useMemo(
    () =>
      Array.from({ length: 16 }).map((_, i) => {
        const side = i % 2 === 0 ? 1 : -1;
        return {
          x: side * (25 + Math.random() * 120),
          z: 120 + Math.random() * 40,
          h: 18 + Math.random() * 30,
          r: 18 + Math.random() * 22,
          c: i % 3 === 0 ? '#5f8f7a' : i % 3 === 1 ? '#6f9a84' : '#7aa38e',
        };
      }),
    []
  );
  const cloudData = useMemo(
    () =>
      Array.from({ length: 9 }).map(() => ({
        x: (Math.random() - 0.5) * 220,
        y: 38 + Math.random() * 22,
        z: 70 + Math.random() * 90,
        s: 3 + Math.random() * 4,
      })),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (kites.current) {
      kites.current.children.forEach((k, i) => {
        k.rotation.z = Math.sin(t * 1.3 + i) * 0.15;
        k.position.y = 22 + i * 6 + Math.sin(t * 0.8 + i * 2) * 1.2;
      });
    }
    if (clouds.current) {
      clouds.current.children.forEach((c) => {
        c.position.x += delta * 1.2;
        if (c.position.x > 120) c.position.x = -120;
      });
    }
  });

  return (
    <group>
      {mountains.map((m, i) => (
        <mesh key={i} position={[m.x, m.h / 2 - 2, m.z]}>
          <coneGeometry args={[m.r, m.h, 6]} />
          <ToonMat color={m.c} />
        </mesh>
      ))}
      <group ref={clouds}>
        {cloudData.map((c, i) => (
          <group key={i} position={[c.x, c.y, c.z]} scale={c.s}>
            {[[0, 0, 0, 1], [1.1, -0.2, 0.1, 0.75], [-1.1, -0.25, 0, 0.7], [0.4, 0.45, -0.2, 0.7]].map(([x, y, z, r], j) => (
              <mesh key={j} position={[x, y, z]}>
                <icosahedronGeometry args={[r, 1]} />
                <meshLambertMaterial color="#ffffff" />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      <group ref={kites}>
        {[
          { x: 22, z: 70, c: '#ef4444' },
          { x: -30, z: 90, c: '#facc15' },
        ].map((k, i) => (
          <group key={i} position={[k.x, 22, k.z]}>
            <mesh rotation={[0, 0, Math.PI / 4]}>
              <planeGeometry args={[2.2, 2.2]} />
              <meshBasicMaterial color={k.c} side={THREE.DoubleSide} />
            </mesh>
            {[0, 1, 2, 3].map((j) => (
              <mesh key={j} position={[0, -2 - j * 0.9, 0]} rotation={[0, 0, j % 2 ? 0.4 : -0.4]}>
                <planeGeometry args={[0.5, 0.25]} />
                <meshBasicMaterial color="#fde68a" side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
};

export const LightingEnvironment: React.FC = () => {
  const scene = useThree((s) => s.scene);
  const sun = useRef<THREE.DirectionalLight>(null);
  const ambient = useRef<THREE.AmbientLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const disc = useRef<THREE.Mesh>(null);
  const discMat = useRef<THREE.MeshBasicMaterial>(null);
  const nightRef = useRef(0);
  const fireflyRef = useRef(0);
  const sunPos = useRef(new THREE.Vector3(...BIOMES[0].sunPosition));

  const skyUniforms = useMemo(
    () => ({ top: { value: new THREE.Color(BIOMES[0].skyTop) }, bottom: { value: new THREE.Color(BIOMES[0].skyBottom) } }),
    []
  );
  const fog = useMemo(() => new THREE.Fog(BIOMES[0].fog, BIOMES[0].fogNear, BIOMES[0].fogFar), []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);
    const b = BIOMES[useGameStore.getState().biomeIndex % BIOMES.length];
    const k = 1 - Math.exp(-delta * 0.8);

    lerpColor(skyUniforms.top.value, b.skyTop, k);
    lerpColor(skyUniforms.bottom.value, b.skyBottom, k);
    lerpColor(fog.color, b.fog, k);
    fog.near = THREE.MathUtils.lerp(fog.near, b.fogNear, k);
    fog.far = THREE.MathUtils.lerp(fog.far, b.fogFar, k);
    if (scene.fog !== fog) scene.fog = fog;

    nightRef.current = THREE.MathUtils.lerp(nightRef.current, b.night, k);
    fireflyRef.current = THREE.MathUtils.lerp(fireflyRef.current, b.fireflies, k);
    sunPos.current.lerp(tmpVec.set(...b.sunPosition), k);

    if (sun.current) {
      lerpColor(sun.current.color, b.sun, k);
      sun.current.intensity = THREE.MathUtils.lerp(sun.current.intensity, b.sunIntensity, k);
      sun.current.position.copy(sunPos.current);
    }
    if (ambient.current) {
      lerpColor(ambient.current.color, b.ambient, k);
      ambient.current.intensity = THREE.MathUtils.lerp(ambient.current.intensity, b.ambientIntensity, k);
    }
    if (hemi.current) {
      lerpColor(hemi.current.color, b.hemiSky, k);
      lerpColor(hemi.current.groundColor, b.hemiGround, k);
      hemi.current.intensity = THREE.MathUtils.lerp(hemi.current.intensity, b.hemiIntensity, k);
    }
    if (disc.current && discMat.current) {
      disc.current.position.copy(sunPos.current).normalize().multiplyScalar(260);
      disc.current.position.y = Math.max(disc.current.position.y, 30);
      disc.current.lookAt(0, 0, 0);
      discMat.current.color.set('#fff3b0').lerp(tmpA.set('#e8eeff'), nightRef.current);
      const sc = 14 - nightRef.current * 4;
      disc.current.scale.setScalar(sc);
    }
  });

  return (
    <>
      <SkyDome uniforms={skyUniforms} />
      <mesh ref={disc}>
        <circleGeometry args={[1, 32]} />
        <meshBasicMaterial ref={discMat} color="#fff3b0" fog={false} />
      </mesh>
      <Stars opacityRef={nightRef} />
      <Fireflies opacityRef={fireflyRef} />
      <Horizon />

      <directionalLight
        ref={sun}
        position={BIOMES[0].sunPosition}
        intensity={BIOMES[0].sunIntensity}
        color={BIOMES[0].sun}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={120}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={28}
        shadow-camera-bottom={-28}
        shadow-bias={-0.0006}
      />
      <ambientLight ref={ambient} color={BIOMES[0].ambient} intensity={BIOMES[0].ambientIntensity} />
      <hemisphereLight ref={hemi} args={[BIOMES[0].hemiSky, BIOMES[0].hemiGround, BIOMES[0].hemiIntensity]} />

      {/* Base ground so the horizon never shows the sky below the fields */}
      <mesh receiveShadow position={[0, -0.12, 100]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[700, 700]} />
        <ToonMat color="#7cae45" />
      </mesh>
    </>
  );
};

const tmpVec = new THREE.Vector3();
