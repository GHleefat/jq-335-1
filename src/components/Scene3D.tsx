import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import Terrain from "@/three/Terrain";
import Dam from "@/three/Dam";
import Water from "@/three/Water";
import Turbine from "@/three/Turbine";
import SkyEnvironment from "@/three/SkyEnvironment";
import type { PhysicsData } from "@/utils/constants";

interface Scene3DProps {
  damHeight: number;
  gateOpen: number;
  physicsData: PhysicsData;
}

export default function Scene3D({
  damHeight,
  gateOpen,
  physicsData,
}: Scene3DProps) {
  const turbineSpeed =
    physicsData.flowRate > 0.5 ? Math.min(physicsData.flowRate * 1.2, 12) : 0;

  return (
    <Canvas
      shadows
      camera={{
        position: [35, 30, -35],
        fov: 50,
        near: 0.1,
        far: 500,
      }}
      style={{ background: "linear-gradient(to bottom, #87ceeb, #b4c8e0)" }}
      gl={{ antialias: true }}
    >
      <SkyEnvironment />
      <Terrain damHeight={damHeight} />
      <Dam damHeight={damHeight} gateOpen={gateOpen} />
      <Water
        upstreamLevel={physicsData.upstreamWaterLevel}
        downstreamLevel={physicsData.downstreamWaterLevel}
        flowRate={physicsData.flowRate}
        isOverflowing={physicsData.isOverflowing}
        gateOpen={gateOpen}
      />
      <Turbine turbineSpeed={turbineSpeed} />
      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        minDistance={15}
        maxDistance={150}
        maxPolarAngle={Math.PI / 2.05}
        minPolarAngle={Math.PI / 6}
        target={[0, 10, 25]}
      />
    </Canvas>
  );
}
