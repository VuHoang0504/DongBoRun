import * as THREE from 'three';

let gradient: THREE.DataTexture | null = null;

/** 3-step gradient map giving MeshToonMaterial a soft cel-shaded (chibi/anime) look. */
export const getToonGradient = (): THREE.DataTexture => {
  if (gradient) return gradient;
  const data = new Uint8Array([150, 150, 150, 255, 210, 210, 210, 255, 255, 255, 255, 255]);
  gradient = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  gradient.minFilter = THREE.NearestFilter;
  gradient.magFilter = THREE.NearestFilter;
  gradient.generateMipmaps = false;
  gradient.needsUpdate = true;
  return gradient;
};

const checkerCache = new Map<string, THREE.CanvasTexture>();

/** Checkered cloth texture (khăn rằn). */
export const getCheckerTexture = (a: string, b: string, cells = 8): THREE.CanvasTexture => {
  const key = `${a}|${b}|${cells}`;
  const cached = checkerCache.get(key);
  if (cached) return cached;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cell = size / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? a : b;
      ctx.fillRect(x * cell, y * cell, cell, cell);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  checkerCache.set(key, tex);
  return tex;
};

let dirtTexture: THREE.CanvasTexture | null = null;

/** Procedural red-dirt village road with wheel ruts and pebbles. */
export const getDirtRoadTexture = (): THREE.CanvasTexture => {
  if (dirtTexture) return dirtTexture;
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#b7763f';
  ctx.fillRect(0, 0, w, h);

  // Seeded noise so the texture is identical every load
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  for (let i = 0; i < 2600; i++) {
    const shade = rand();
    ctx.fillStyle = shade > 0.5 ? `rgba(120,70,35,${0.15 + rand() * 0.2})` : `rgba(222,160,100,${0.12 + rand() * 0.2})`;
    const s = 1 + rand() * 4;
    ctx.fillRect(rand() * w, rand() * h, s, s);
  }

  // Wheel ruts, one pair per lane (lanes at 1/6, 3/6, 5/6 of width)
  [1 / 6, 3 / 6, 5 / 6].forEach((lane) => {
    [-0.07, 0.07].forEach((off) => {
      const x = (lane + off) * w;
      ctx.fillStyle = 'rgba(110,62,30,0.35)';
      ctx.fillRect(x - 3, 0, 6, h);
    });
  });

  // Pebbles
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(${200 + rand() * 40},${180 + rand() * 40},${150 + rand() * 40},0.8)`;
    ctx.beginPath();
    ctx.ellipse(rand() * w, rand() * h, 1.5 + rand() * 2.5, 1 + rand() * 2, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  dirtTexture = new THREE.CanvasTexture(canvas);
  dirtTexture.wrapS = dirtTexture.wrapT = THREE.RepeatWrapping;
  dirtTexture.colorSpace = THREE.SRGBColorSpace;
  dirtTexture.anisotropy = 4;
  return dirtTexture;
};
