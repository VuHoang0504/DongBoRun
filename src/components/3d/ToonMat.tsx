import React from 'react';
import * as THREE from 'three';
import { getToonGradient } from '../../utils/toon';

interface ToonMatProps {
  color: string;
  map?: THREE.Texture;
  side?: THREE.Side;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
}

/** Shared cel-shaded material so every prop matches the chibi characters. */
export const ToonMat: React.FC<ToonMatProps> = ({ color, map, side, emissive, emissiveIntensity, transparent, opacity }) => (
  <meshToonMaterial
    color={color}
    gradientMap={getToonGradient()}
    map={map}
    side={side}
    emissive={emissive ?? '#000000'}
    emissiveIntensity={emissiveIntensity ?? 1}
    transparent={transparent}
    opacity={opacity ?? 1}
  />
);
