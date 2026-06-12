import { useMemo } from "react";
import * as THREE from "three";
import { SCENE_CONFIG, COLORS } from "@/utils/constants";

const S = SCENE_CONFIG;

interface DamProps {
  damHeight: number;
  gateOpen: number;
}

export default function Dam({ damHeight, gateOpen }: DamProps) {
  const damWidth = S.riverWidth + 16;
  const baseWidth = 10;
  const topWidth = 4;

  const damGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const h = damHeight;

    shape.moveTo(-baseWidth / 2, 0);
    shape.lineTo(baseWidth / 2, 0);
    shape.lineTo(topWidth / 2, h);
    shape.lineTo(-topWidth / 2, h);
    shape.closePath();

    const extrudeSettings = {
      depth: damWidth,
      bevelEnabled: false,
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }, [damHeight, damWidth]);

  const gateHeight = Math.min(8, damHeight * 0.6);
  const gateWidth = 6;
  const gateY = gateHeight * (gateOpen / 100);

  const spillwayGeometry = useMemo(() => {
    if (damHeight < 5) return null;
    const shape = new THREE.Shape();
    const h = damHeight * 0.7;
    const w = 3;

    shape.moveTo(-w / 2, 0);
    shape.lineTo(w / 2, 0);
    shape.lineTo(w / 2 - 0.5, h);
    shape.lineTo(-w / 2 + 0.5, h);
    shape.closePath();

    const extrudeSettings = {
      depth: 2,
      bevelEnabled: false,
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }, [damHeight]);

  const pierGeometry = useMemo(() => {
    return new THREE.BoxGeometry(1.5, damHeight + 1, 2);
  }, [damHeight]);

  return (
    <group position={[0, 0, S.damPositionZ]}>
      {damHeight > 0 && (
        <>
          <mesh
            geometry={damGeometry}
            position={[0, 0, -damWidth / 2]}
            rotation={[0, 0, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={COLORS.dam}
              roughness={0.8}
              metalness={0.1}
            />
          </mesh>

          <mesh
            position={[0, damHeight - 0.5, -damWidth / 2 - baseWidth / 2 + 0.5]}
            castShadow
          >
            <boxGeometry args={[topWidth + 2, 1.5, damWidth + 3]} />
            <meshStandardMaterial color={COLORS.damDark} roughness={0.9} />
          </mesh>

          <mesh
            position={[0, damHeight + 0.5, -damWidth / 2 - baseWidth / 2 + 0.5]}
            castShadow
          >
            <boxGeometry args={[topWidth + 1, 0.5, damWidth + 2]} />
            <meshStandardMaterial color="#9a8b7a" roughness={0.7} />
          </mesh>

          {damHeight > 8 && (
            <group position={[0, 0, 0]}>
              <mesh
                position={[
                  0,
                  gateHeight / 2,
                  -damWidth / 2 - baseWidth / 2 + 0.6,
                ]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[gateWidth + 1, gateHeight + 0.5, 0.8]} />
                <meshStandardMaterial color="#5a4a3a" roughness={0.9} />
              </mesh>

              <mesh
                position={[
                  -(gateWidth / 2 + 0.75),
                  gateHeight / 2,
                  -damWidth / 2 - baseWidth / 2 + 0.3,
                ]}
                castShadow
              >
                <boxGeometry args={[0.5, gateHeight + 1, 1.5]} />
                <meshStandardMaterial color="#4a3a2a" roughness={0.8} />
              </mesh>
              <mesh
                position={[
                  gateWidth / 2 + 0.75,
                  gateHeight / 2,
                  -damWidth / 2 - baseWidth / 2 + 0.3,
                ]}
                castShadow
              >
                <boxGeometry args={[0.5, gateHeight + 1, 1.5]} />
                <meshStandardMaterial color="#4a3a2a" roughness={0.8} />
              </mesh>

              <mesh
                position={[
                  0,
                  gateY + (gateHeight * (1 - gateOpen / 100)) / 2,
                  -damWidth / 2 - baseWidth / 2 + 0.8,
                ]}
                castShadow
              >
                <boxGeometry
                  args={[gateWidth, gateHeight * (1 - gateOpen / 100), 0.5]}
                />
                <meshStandardMaterial
                  color="#6b7280"
                  metalness={0.7}
                  roughness={0.3}
                />
              </mesh>

              {gateOpen > 0 && (
                <mesh
                  position={[0, gateY / 2, -damWidth / 2 - baseWidth / 2 + 1]}
                >
                  <boxGeometry args={[gateWidth * 0.9, gateY, 0.3]} />
                  <meshStandardMaterial
                    color={COLORS.water}
                    transparent
                    opacity={0.7}
                    emissive={COLORS.water}
                    emissiveIntensity={0.2}
                  />
                </mesh>
              )}
            </group>
          )}

          {spillwayGeometry && damHeight > 15 && (
            <>
              <mesh
                geometry={spillwayGeometry}
                position={[-S.riverWidth / 2 - 5, 0, -damWidth / 2 + 3]}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial color={COLORS.damDark} roughness={0.9} />
              </mesh>
              <mesh
                geometry={spillwayGeometry}
                position={[S.riverWidth / 2 + 5, 0, -damWidth / 2 + 3]}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial color={COLORS.damDark} roughness={0.9} />
              </mesh>
            </>
          )}

          {damHeight > 10 && (
            <>
              <mesh
                geometry={pierGeometry}
                position={[
                  -S.riverWidth / 2 - 2,
                  damHeight / 2,
                  -damWidth / 2 - baseWidth / 2 + 0.5,
                ]}
                castShadow
              >
                <meshStandardMaterial color="#6b5a4a" roughness={0.8} />
              </mesh>
              <mesh
                geometry={pierGeometry}
                position={[
                  S.riverWidth / 2 + 2,
                  damHeight / 2,
                  -damWidth / 2 - baseWidth / 2 + 0.5,
                ]}
                castShadow
              >
                <meshStandardMaterial color="#6b5a4a" roughness={0.8} />
              </mesh>
            </>
          )}

          {damHeight > 20 && (
            <mesh position={[topWidth / 2 + 1, damHeight * 0.6, 0]}>
              <cylinderGeometry args={[0.3, 0.4, damHeight * 0.5, 8]} />
              <meshStandardMaterial
                color="#d4d4d4"
                metalness={0.8}
                roughness={0.2}
              />
            </mesh>
          )}
        </>
      )}
    </group>
  );
}
