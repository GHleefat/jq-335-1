import { Sky } from "@react-three/drei";

export default function SkyEnvironment() {
  return (
    <>
      <Sky
        distance={450000}
        sunPosition={[100, 80, 50]}
        inclination={0.5}
        azimuth={0.25}
        rayleigh={0.5}
      />
      <ambientLight intensity={0.4} color="#b4c8e0" />
      <directionalLight
        position={[50, 80, 30]}
        intensity={1.2}
        color="#fff5e6"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={200}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
      />
      <hemisphereLight args={["#87ceeb", "#4a7c59", 0.3]} />
      <fog attach="fog" args={["#b4c8e0", 80, 200]} />
    </>
  );
}
