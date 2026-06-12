import { useRef, useMemo, useCallback } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SCENE_CONFIG, COLORS } from "@/utils/constants";

const S = SCENE_CONFIG;

interface WaterProps {
  upstreamLevel: number;
  downstreamLevel: number;
  flowRate: number;
  isOverflowing: boolean;
  gateOpen: number;
}

export default function Water({
  upstreamLevel,
  downstreamLevel,
  flowRate,
  isOverflowing,
  gateOpen,
}: WaterProps) {
  const upstreamRef = useRef<THREE.Mesh>(null);
  const downstreamRef = useRef<THREE.Mesh>(null);
  const upstreamSurfaceRef = useRef<THREE.Mesh>(null);
  const downstreamSurfaceRef = useRef<THREE.Mesh>(null);
  const waterfallRef = useRef<THREE.Points>(null);
  const splashRef = useRef<THREE.Points>(null);
  const overflowRef = useRef<THREE.Points>(null);
  const timeRef = useRef(0);
  const velocityRef = useRef<Float32Array | null>(null);

  const upstreamLength = 80;
  const downstreamLength = 100;
  const riverWidth = S.riverWidth + 2;

  const waterPositions = useMemo(() => {
    const count = 100;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 5;
      positions[i * 3 + 1] = Math.random() * 2;
      positions[i * 3 + 2] = Math.random() * 8;
      velocities[i] = 2 + Math.random() * 3;
    }
    velocityRef.current = velocities;
    return positions;
  }, []);

  const splashPositions = useMemo(() => {
    const count = 120;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * (S.riverWidth - 2);
      positions[i * 3 + 1] = Math.random() * 2;
      positions[i * 3 + 2] = S.damPositionZ + 3 + Math.random() * 10;
      velocities[i] = 1 + Math.random() * 2;
    }
    return positions;
  }, []);

  const overflowPositions = useMemo(() => {
    const count = 80;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * (S.riverWidth + 8);
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = S.damPositionZ + 1 + Math.random() * 2;
      velocities[i] = 3 + Math.random() * 4;
    }
    return positions;
  }, []);

  const updateWave = useCallback(
    (mesh: THREE.Mesh | null, time: number, speed: number) => {
      if (!mesh) return;
      const geometry = mesh.geometry as THREE.PlaneGeometry;
      const pos = geometry.attributes.position;
      if (!pos) return;

      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const wave =
          Math.sin(x * 0.3 + time * speed) * 0.1 +
          Math.cos(z * 0.25 + time * speed * 0.8) * 0.08 +
          Math.sin((x + z) * 0.15 + time * speed * 0.5) * 0.05;
        pos.setY(i, wave);
      }
      pos.needsUpdate = true;
      geometry.computeVertexNormals();
    },
    [],
  );

  useFrame((_, delta) => {
    timeRef.current += delta;
    const t = timeRef.current;

    if (upstreamSurfaceRef.current) {
      updateWave(upstreamSurfaceRef.current, t, 1.5);
    }
    if (downstreamSurfaceRef.current) {
      updateWave(downstreamSurfaceRef.current, t, 2);
    }

    if (upstreamRef.current) {
      upstreamRef.current.position.y = upstreamLevel / 2;
    }
    if (upstreamSurfaceRef.current) {
      upstreamSurfaceRef.current.position.y = upstreamLevel;
    }

    if (downstreamRef.current) {
      downstreamRef.current.position.y = downstreamLevel / 2;
    }
    if (downstreamSurfaceRef.current) {
      downstreamSurfaceRef.current.position.y = downstreamLevel;
    }

    if (waterfallRef.current && flowRate > 0.5 && gateOpen > 0) {
      const pos = waterfallRef.current.geometry.attributes.position;
      const vel = velocityRef.current;
      if (vel) {
        for (let i = 0; i < pos.count; i++) {
          let y = pos.getY(i);
          let z = pos.getZ(i);

          y -= delta * vel[i] * (1 + flowRate * 0.03);
          z += delta * flowRate * 0.08;

          const gateHeight = 6;
          if (y < downstreamLevel) {
            y = upstreamLevel - Math.random() * 2;
            z = S.damPositionZ - 1;
            pos.setX(i, (Math.random() - 0.5) * Math.min(6, gateOpen * 0.06));
          }

          pos.setY(i, y);
          pos.setZ(i, z);
        }
        pos.needsUpdate = true;
      }
    }

    if (splashRef.current && flowRate > 1) {
      const pos = splashRef.current.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i);
        let z = pos.getZ(i);
        let x = pos.getX(i);

        y += delta * (2 + flowRate * 0.05) * (0.5 + Math.random() * 0.5);
        z += delta * flowRate * 0.06;
        x += (Math.random() - 0.5) * delta * 2;

        if (y > 4 + flowRate * 0.1 || z > S.damPositionZ + 15) {
          y = 0;
          z = S.damPositionZ + 2 + Math.random() * 3;
          x = (Math.random() - 0.5) * (S.riverWidth - 4);
        }

        pos.setY(i, y);
        pos.setZ(i, z);
        pos.setX(i, x);
      }
      pos.needsUpdate = true;
    }

    if (overflowRef.current && isOverflowing) {
      const pos = overflowRef.current.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i);
        let z = pos.getZ(i);

        y -= delta * (5 + Math.random() * 3);
        z += delta * 8;

        if (y < downstreamLevel || z > S.damPositionZ + 10) {
          y = upstreamLevel;
          z = S.damPositionZ - 0.5;
          pos.setX(i, (Math.random() - 0.5) * (S.riverWidth + 8));
        }

        pos.setY(i, y);
        pos.setZ(i, z);
      }
      pos.needsUpdate = true;
    }
  });

  const surfaceSegments = 40;

  return (
    <>
      <mesh
        ref={upstreamRef}
        position={[0, upstreamLevel / 2, S.damPositionZ - upstreamLength / 2]}
      >
        <boxGeometry args={[riverWidth, upstreamLevel, upstreamLength]} />
        <meshStandardMaterial
          color={COLORS.water}
          transparent
          opacity={0.6}
          roughness={0.1}
          metalness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh
        ref={upstreamSurfaceRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, upstreamLevel, S.damPositionZ - upstreamLength / 2]}
      >
        <planeGeometry
          args={[
            riverWidth - 1,
            upstreamLength - 1,
            surfaceSegments,
            surfaceSegments,
          ]}
        />
        <meshStandardMaterial
          color="#5ba3d9"
          transparent
          opacity={0.9}
          roughness={0.1}
          metalness={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh
        ref={downstreamRef}
        position={[
          0,
          downstreamLevel / 2,
          S.damPositionZ + downstreamLength / 2,
        ]}
      >
        <boxGeometry args={[S.riverWidth, downstreamLevel, downstreamLength]} />
        <meshStandardMaterial
          color={COLORS.waterDeep}
          transparent
          opacity={0.55}
          roughness={0.2}
          metalness={0.15}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh
        ref={downstreamSurfaceRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, downstreamLevel, S.damPositionZ + downstreamLength / 2]}
      >
        <planeGeometry
          args={[
            S.riverWidth - 1,
            downstreamLength - 1,
            surfaceSegments,
            surfaceSegments,
          ]}
        />
        <meshStandardMaterial
          color="#3572a8"
          transparent
          opacity={0.85}
          roughness={0.15}
          metalness={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>

      {flowRate > 0.5 && gateOpen > 0 && (
        <points ref={waterfallRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[waterPositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            color="#a8d8ea"
            size={0.35}
            transparent
            opacity={0.8}
            sizeAttenuation
            blending={THREE.AdditiveBlending}
          />
        </points>
      )}

      {flowRate > 1 && (
        <points ref={splashRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[splashPositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            color="#ffffff"
            size={0.25}
            transparent
            opacity={0.7}
            sizeAttenuation
            blending={THREE.AdditiveBlending}
          />
        </points>
      )}

      {isOverflowing && (
        <points ref={overflowRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[overflowPositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            color="#fbbf24"
            size={0.4}
            transparent
            opacity={0.75}
            sizeAttenuation
          />
        </points>
      )}

      {flowRate > 2 && gateOpen > 0 && (
        <mesh
          position={[
            0,
            (upstreamLevel + downstreamLevel) / 2,
            S.damPositionZ + 2,
          ]}
        >
          <boxGeometry
            args={[
              Math.min(6, gateOpen * 0.06),
              Math.max(1, upstreamLevel - downstreamLevel) * 0.6,
              4,
            ]}
          />
          <meshStandardMaterial
            color={COLORS.water}
            transparent
            opacity={0.3}
            emissive={COLORS.water}
            emissiveIntensity={0.3}
          />
        </mesh>
      )}
    </>
  );
}
