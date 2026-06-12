import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SCENE_CONFIG, COLORS } from "@/utils/constants";

const S = SCENE_CONFIG;

interface TurbineProps {
  turbineSpeed: number;
}

export default function Turbine({ turbineSpeed }: TurbineProps) {
  const groupRef = useRef<THREE.Group>(null);
  const bladeGroupRef = useRef<THREE.Group>(null);
  const generatorLightRef = useRef<THREE.PointLight>(null);
  const arcRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (bladeGroupRef.current && turbineSpeed > 0) {
      bladeGroupRef.current.rotation.z += turbineSpeed * delta * 2;
    }

    if (generatorLightRef.current) {
      const intensity = turbineSpeed > 0 ? turbineSpeed * 0.3 : 0;
      const pulse = 1 + Math.sin(performance.now() * 0.003) * 0.1;
      generatorLightRef.current.intensity = intensity * pulse;
    }

    if (arcRef.current) {
      const mat = arcRef.current.material as THREE.MeshBasicMaterial;
      if (turbineSpeed > 0) {
        mat.opacity = 0.3 + Math.sin(performance.now() * 0.005) * 0.2;
        mat.color.setHex(0x10b981);
      } else {
        mat.opacity = 0;
      }
    }
  });

  const bladeCount = 10;
  const bladeRadius = 3.5;
  const turbineZ = S.damPositionZ + 8;

  const bladeGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.2, -bladeRadius * 0.7);
    shape.quadraticCurveTo(0.3, 0, -0.2, bladeRadius * 0.7);
    shape.lineTo(0.4, bladeRadius * 0.6);
    shape.quadraticCurveTo(0.6, 0, 0.4, -bladeRadius * 0.6);
    shape.closePath();

    const extrudeSettings = {
      depth: 0.8,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.1,
      bevelSegments: 3,
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }, []);

  return (
    <group ref={groupRef} position={[0, 3, turbineZ]}>
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.2, 1.4, S.riverWidth + 8, 24]} />
        <meshStandardMaterial
          color={COLORS.turbine}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      <mesh position={[0, 0, -S.riverWidth / 2 - 4]} castShadow>
        <cylinderGeometry args={[1.5, 1.5, 1.5, 24]} />
        <meshStandardMaterial color="#4a5568" metalness={0.8} roughness={0.2} />
      </mesh>

      <group ref={bladeGroupRef} position={[0, 0, -S.riverWidth / 2 - 4]}>
        {Array.from({ length: bladeCount }).map((_, i) => {
          const angle = (i / bladeCount) * Math.PI * 2;
          return (
            <mesh
              key={i}
              rotation={[0, 0, angle]}
              position={[0, 0, 0]}
              castShadow
            >
              <primitive object={bladeGeometry} attach="geometry" />
              <meshStandardMaterial
                color={COLORS.turbineAccent}
                metalness={0.6}
                roughness={0.3}
                emissive={COLORS.turbineAccent}
                emissiveIntensity={turbineSpeed > 0 ? 0.4 : 0}
              />
            </mesh>
          );
        })}

        <mesh position={[0, 0, 0.5]}>
          <cylinderGeometry args={[1, 1, 2, 24]} />
          <meshStandardMaterial
            color="#374151"
            metalness={0.9}
            roughness={0.15}
          />
        </mesh>

        <mesh position={[0, 0, 1.5]}>
          <coneGeometry args={[0.8, 1.5, 24]} />
          <meshStandardMaterial
            color="#1f2937"
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
      </group>

      <mesh position={[0, 5, S.riverWidth / 2 + 4]} castShadow>
        <boxGeometry args={[8, 6, 5]} />
        <meshStandardMaterial color="#4b5563" roughness={0.7} metalness={0.3} />
      </mesh>

      <mesh position={[0, 5.5, S.riverWidth / 2 + 4]} castShadow>
        <boxGeometry args={[9, 1, 6]} />
        <meshStandardMaterial color="#374151" roughness={0.8} />
      </mesh>

      <mesh position={[0, 7.5, S.riverWidth / 2 + 4]}>
        <cylinderGeometry args={[2.5, 2.5, 0.3, 32]} />
        <meshStandardMaterial color="#1f2937" metalness={0.8} roughness={0.2} />
      </mesh>

      <mesh ref={arcRef} position={[0, 9, S.riverWidth / 2 + 4]}>
        <torusGeometry args={[2, 0.15, 16, 50]} />
        <meshBasicMaterial
          color="#10b981"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
        />
      </mesh>

      <pointLight
        ref={generatorLightRef}
        position={[0, 8, S.riverWidth / 2 + 5]}
        color="#10b981"
        intensity={0}
        distance={20}
      />

      {turbineSpeed > 0 && (
        <>
          <pointLight
            position={[0, 3, -S.riverWidth / 2 - 4]}
            color={COLORS.turbineAccent}
            intensity={turbineSpeed * 0.15}
            distance={12}
          />

          <mesh position={[3, 8, S.riverWidth / 2 + 4]}>
            <boxGeometry args={[1.5, 1.5, 1.5]} />
            <meshStandardMaterial
              color="#22c55e"
              emissive="#22c55e"
              emissiveIntensity={0.8}
              transparent
              opacity={0.9}
            />
          </mesh>
        </>
      )}

      <mesh position={[3, 5.5, S.riverWidth / 2 + 6.5]}>
        <boxGeometry args={[0.3, 2.5, 0.3]} />
        <meshStandardMaterial color="#6b7280" metalness={0.8} />
      </mesh>
    </group>
  );
}
