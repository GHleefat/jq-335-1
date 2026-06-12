import { useState, useCallback, useEffect, useRef } from "react";
import Scene3D from "@/components/Scene3D";
import ControlPanel from "@/components/ControlPanel";
import DataPanel from "@/components/DataPanel";
import WarningAlert from "@/components/WarningAlert";
import { usePhysics } from "@/hooks/usePhysics";
import type { PhysicsData } from "@/utils/constants";

const INITIAL_PHYSICS: PhysicsData = {
  upstreamWaterLevel: 2,
  downstreamWaterLevel: 1,
  reservoirVolume: 0,
  flowRate: 0,
  powerOutput: 0,
  isOverflowing: false,
  overflowRate: 0,
};

type AutoDemoPhase =
  | "idle"
  | "building"
  | "filling"
  | "generating"
  | "warning"
  | "resetting";

export default function Home() {
  const [damHeight, setDamHeight] = useState(0);
  const [gateOpen, setGateOpen] = useState(0);
  const [physicsData, setPhysicsData] = useState<PhysicsData>(INITIAL_PHYSICS);
  const [isAutoMode, setIsAutoMode] = useState(false);
  const [autoPhase, setAutoPhase] = useState<AutoDemoPhase>("idle");
  const lastUpdateRef = useRef(0);
  const autoDemoRef = useRef<number | null>(null);

  const { subscribe } = usePhysics(damHeight, gateOpen);

  useEffect(() => {
    const unsubscribe = subscribe((data) => {
      const now = performance.now();
      if (now - lastUpdateRef.current > 50) {
        lastUpdateRef.current = now;
        setPhysicsData(data);
      }
    });
    return unsubscribe;
  }, [subscribe]);

  useEffect(() => {
    if (!isAutoMode) {
      if (autoDemoRef.current) {
        clearInterval(autoDemoRef.current);
        autoDemoRef.current = null;
      }
      setAutoPhase("idle");
      return;
    }

    setAutoPhase("building");
    let targetDam = 40;
    let currentDam = 0;
    let step = 0;

    autoDemoRef.current = window.setInterval(() => {
      step++;

      if (autoPhase === "building") {
        currentDam = Math.min(currentDam + 2, targetDam);
        setDamHeight(currentDam);
        if (currentDam >= targetDam) {
          setAutoPhase("filling");
        }
      } else if (autoPhase === "filling") {
        if (physicsData.upstreamWaterLevel > targetDam * 0.7) {
          setAutoPhase("generating");
          setGateOpen(40);
        }
      } else if (autoPhase === "generating") {
        if (physicsData.upstreamWaterLevel < targetDam * 0.4) {
          setGateOpen(10);
        } else if (physicsData.upstreamWaterLevel > targetDam * 0.8) {
          setGateOpen(60);
        }
        if (step > 200) {
          setAutoPhase("warning");
          setGateOpen(0);
        }
      } else if (autoPhase === "warning") {
        if (
          physicsData.isOverflowing ||
          physicsData.upstreamWaterLevel > targetDam * 0.95
        ) {
          setGateOpen(80);
          if (step > 280) {
            setAutoPhase("resetting");
          }
        }
      } else if (autoPhase === "resetting") {
        currentDam = Math.max(0, currentDam - 3);
        setDamHeight(currentDam);
        setGateOpen(Math.max(0, gateOpen - 5));
        if (currentDam <= 0) {
          setIsAutoMode(false);
          setAutoPhase("idle");
          setDamHeight(0);
          setGateOpen(0);
        }
      }
    }, 100);

    return () => {
      if (autoDemoRef.current) {
        clearInterval(autoDemoRef.current);
        autoDemoRef.current = null;
      }
    };
  }, [
    isAutoMode,
    autoPhase,
    physicsData.upstreamWaterLevel,
    physicsData.isOverflowing,
    gateOpen,
  ]);

  const handleDamHeightChange = useCallback(
    (value: number) => {
      setDamHeight(value);
      if (isAutoMode) setIsAutoMode(false);
    },
    [isAutoMode],
  );

  const handleGateOpenChange = useCallback(
    (value: number) => {
      setGateOpen(value);
      if (isAutoMode) setIsAutoMode(false);
    },
    [isAutoMode],
  );

  const handleAutoModeChange = useCallback((value: boolean) => {
    setIsAutoMode(value);
    if (!value) {
      setAutoPhase("idle");
    }
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950">
      <div className="absolute inset-0">
        <Scene3D
          damHeight={damHeight}
          gateOpen={gateOpen}
          physicsData={physicsData}
        />
      </div>

      <div className="absolute top-4 left-4 z-10">
        <div className="backdrop-blur-xl bg-slate-900/60 border border-cyan-500/20 rounded-xl px-4 py-2.5 shadow-lg">
          <h1
            className="text-cyan-300 font-bold text-base tracking-wider"
            style={{ fontFamily: '"Orbitron", monospace' }}
          >
            HYDRO POWER
          </h1>
          <p className="text-slate-400 text-[10px] tracking-wide mt-0.5">
            水力发电交互模拟器
          </p>
        </div>
      </div>

      <ControlPanel
        damHeight={damHeight}
        gateOpen={gateOpen}
        isAutoMode={isAutoMode}
        onDamHeightChange={handleDamHeightChange}
        onGateOpenChange={handleGateOpenChange}
        onAutoModeChange={handleAutoModeChange}
      />

      <DataPanel data={physicsData} damHeight={damHeight} />

      <WarningAlert
        isOverflowing={physicsData.isOverflowing}
        overflowRate={physicsData.overflowRate}
        upstreamLevel={physicsData.upstreamWaterLevel}
        damHeight={damHeight}
      />

      <div className="absolute bottom-4 right-4 z-10">
        <div className="backdrop-blur-xl bg-slate-900/50 border border-slate-700/30 rounded-lg px-3 py-1.5">
          <p className="text-slate-500 text-[10px]">
            鼠标拖拽旋转 · 滚轮缩放 · 右键平移
          </p>
        </div>
      </div>

      <div className="absolute bottom-4 left-4 z-10 max-w-xs">
        <div className="backdrop-blur-xl bg-slate-900/50 border border-slate-700/30 rounded-lg px-3 py-2">
          <p className="text-slate-400 text-[11px] leading-relaxed">
            <span className="text-cyan-400 font-semibold">提示：</span>
            先建坝蓄水，再开闸放水推动水轮机发电。 注意控制水位，防止漫坝！
          </p>
        </div>
      </div>
    </div>
  );
}
