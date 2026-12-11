/** Lighting moods that cycle with distance: morning → sunset → moonlit night. */
export interface Biome {
  skyTop: string;
  skyBottom: string;
  fog: string;
  fogNear: number;
  fogFar: number;
  sun: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  ambient: string;
  ambientIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  /** 0 = sun disc, 1 = moon disc */
  night: number;
  fireflies: number;
}

export const BIOMES: Biome[] = [
  {
    skyTop: '#4fa8e8',
    skyBottom: '#cdeefc',
    fog: '#c4e6f5',
    fogNear: 50,
    fogFar: 175,
    sun: '#fff4d6',
    sunIntensity: 2.2,
    sunPosition: [18, 30, 14],
    ambient: '#fff2d0',
    ambientIntensity: 0.55,
    hemiSky: '#bfe6ff',
    hemiGround: '#5b8f2c',
    hemiIntensity: 0.65,
    night: 0,
    fireflies: 0,
  },
  {
    skyTop: '#5a4b9c',
    skyBottom: '#ffb070',
    fog: '#f2a77a',
    fogNear: 45,
    fogFar: 160,
    sun: '#ffb46b',
    sunIntensity: 2.0,
    sunPosition: [-25, 9, 30],
    ambient: '#ffd2b0',
    ambientIntensity: 0.5,
    hemiSky: '#ffc7a0',
    hemiGround: '#5e5a2c',
    hemiIntensity: 0.55,
    night: 0,
    fireflies: 0.25,
  },
  {
    skyTop: '#0b1433',
    skyBottom: '#2d3f73',
    fog: '#22325c',
    fogNear: 35,
    fogFar: 140,
    sun: '#b9cdff',
    sunIntensity: 0.9,
    sunPosition: [15, 25, 25],
    ambient: '#8ea6e8',
    ambientIntensity: 0.45,
    hemiSky: '#3b5aa6',
    hemiGround: '#1d3a2a',
    hemiIntensity: 0.6,
    night: 1,
    fireflies: 1,
  },
];
