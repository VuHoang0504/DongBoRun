/**
 * 3D Collision Detection Utilities for Đồng Bò Rush
 */

export interface BoundingBox3D {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

export const createAABB = (
  centerX: number,
  bottomY: number,
  centerZ: number,
  sizeX: number,
  sizeY: number,
  sizeZ: number
): BoundingBox3D => {
  const halfX = sizeX / 2;
  const halfZ = sizeZ / 2;
  return {
    minX: centerX - halfX,
    maxX: centerX + halfX,
    minY: bottomY,
    maxY: bottomY + sizeY,
    minZ: centerZ - halfZ,
    maxZ: centerZ + halfZ,
  };
};

export const checkAABBCollision = (boxA: BoundingBox3D, boxB: BoundingBox3D): boolean => {
  return (
    boxA.minX <= boxB.maxX &&
    boxA.maxX >= boxB.minX &&
    boxA.minY <= boxB.maxY &&
    boxA.maxY >= boxB.minY &&
    boxA.minZ <= boxB.maxZ &&
    boxA.maxZ >= boxB.minZ
  );
};

export const checkSphereDistance = (
  x1: number,
  y1: number,
  z1: number,
  x2: number,
  y2: number,
  z2: number
): number => {
  const dx = x1 - x2;
  const dy = y1 - y2;
  const dz = z1 - z2;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
};
