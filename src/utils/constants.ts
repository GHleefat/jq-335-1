export const SCENE_CONFIG = {
  valleyWidth: 80,
  valleyLength: 200,
  valleyDepth: 40,
  damPositionZ: 20,
  upstreamLength: 80,
  downstreamLength: 100,
  riverWidth: 20,
  minWaterLevel: 2,
  maxDamHeight: 60,
  minDamHeight: 0,
} as const;

export const PHYSICS_CONFIG = {
  inflowRate: 25,
  maxGateFlow: 200,
  turbineEfficiency: 0.85,
  waterDensity: 1000,
  gravity: 9.81,
  downstreamBaseLevel: 1,
  reservoirWidth: 28,
  reservoirLength: 70,
  downstreamDecay: 0.3,
  warningThreshold: 0.85,
  overflowCoefficient: 15,
} as const;

export const COLORS = {
  water: "#3d7ab5",
  waterDeep: "#1e3a5f",
  dam: "#8b7355",
  damDark: "#6b5344",
  terrain: "#4a7c59",
  terrainDark: "#2d5a3d",
  turbine: "#718096",
  turbineAccent: "#10b981",
  sky: "#87ceeb",
} as const;

export interface PhysicsData {
  upstreamWaterLevel: number;
  downstreamWaterLevel: number;
  reservoirVolume: number;
  flowRate: number;
  powerOutput: number;
  isOverflowing: boolean;
  overflowRate: number;
}
