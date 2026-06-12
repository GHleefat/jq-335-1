import { useMemo } from "react";
import * as THREE from "three";
import { SCENE_CONFIG, COLORS } from "@/utils/constants";

const S = SCENE_CONFIG;

interface TerrainProps {
  damHeight: number;
}

function noise(x: number, z: number): number {
  const n =
    Math.sin(x * 0.1) * Math.cos(z * 0.1) +
    Math.sin(x * 0.05 + 1.5) * Math.cos(z * 0.08 + 0.3) * 2 +
    Math.sin(x * 0.02 + 0.5) * Math.cos(z * 0.03) * 3;
  return n;
}

export default function Terrain({ damHeight }: TerrainProps) {
  const terrainGeometry = useMemo(() => {
    const segmentsX = 100;
    const segmentsZ = 120;
    const width = S.valleyWidth * 2.5;
    const length = S.valleyLength * 1.2;
    const geometry = new THREE.PlaneGeometry(
      width,
      length,
      segmentsX,
      segmentsZ,
    );
    const pos = geometry.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);

      const distFromCenter = Math.abs(x);
      const valleyFactor = Math.pow(distFromCenter / (S.valleyWidth * 0.4), 1.8);
      const valleyDepth = valleyFactor * S.valleyDepth * 1.2;

      const terrainNoise = noise(x, z) * 2;

      let y = Math.max(0, valleyDepth + terrainNoise);

      const zNormalized = (z + length / 2) / length;
      const upstreamSlope = Math.max(0, 0.3 - zNormalized) * 15;
      const downstreamSlope = Math.max(0, zNormalized - 0.7) * 10;
      y += upstreamSlope + downstreamSlope;

      const distFromDam = Math.abs(z - S.damPositionZ);
      if (distFromDam < 15 && damHeight > 0) {
        const damInfluence = Math.pow(1 - distFromDam / 15, 2) * damHeight * 0.15;
        y += damInfluence;
      }

      const riverDist = Math.abs(x);
      if (riverDist < S.riverWidth / 2 + 3) {
        const riverDepthFactor = 1 - Math.pow(riverDist / (S.riverWidth / 2 + 3), 2);
        y -= riverDepthFactor * 4;
      }

      pos.setY(i, Math.max(-5, y));
    }

    geometry.computeVertexNormals();
    return geometry;
  }, [damHeight]);

  const riverbedGeometry = useMemo(() => {
    const segmentsX = 20;
    const segmentsZ = 80;
    const geometry = new THREE.PlaneGeometry(
      S.riverWidth + 6,
      S.valleyLength * 1.2,
      segmentsX,
      segmentsZ,
    );
    const pos = geometry.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const distFromCenter = Math.abs(x);
      const depth = (1 - Math.pow(distFromCenter / (S.riverWidth / 2 + 3), 2)) * 3;

      const distFromDam = Math.abs(z - S.damPositionZ);
      let damDepression = 0;
      if (distFromDam < 10) {
        damDepression = (1 - distFromDam / 10) * damHeight * 0.08;
      }

      const rockNoise = Math.sin(x * 0.5) * Math.cos(z * 0.3) * 0.3;

      pos.setY(i, -depth - damDepression + rockNoise);
    }

    geometry.computeVertexNormals();
    return geometry;
  }, [damHeight]);

  const embankmentGeometry = useMemo(() => {
    const geometry = new THREE.BoxGeometry(2, 3, S.valleyLength * 1.2);
    return geometry;
  }, []);

  return (
    <group
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, -S.valleyLength * 0.1]}
    >
      <mesh geometry={terrainGeometry} receiveShadow castShadow>
        <meshStandardMaterial
          color={COLORS.terrain}
          flatShading
          roughness={0.95}
          metalness={0.05}
        />
      </mesh>

      <mesh
        geometry={riverbedGeometry}
        position={[0, 0.05, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#3d5c4a"
          roughness={1}
          metalness={0}
        />
      </mesh>

      <mesh
        geometry={embankmentGeometry}
        position={[-(S.riverWidth / 2 + 5), 1.5, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#5a6b4a" roughness={0.9} />
      </mesh>
      <mesh
        geometry={embankmentGeometry}
        position={[S.riverWidth / 2 + 5, 1.5, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#5a6b4a" roughness={0.9} />
      </mesh>
    </group>
  );
}
