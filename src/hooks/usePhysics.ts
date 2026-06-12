import { useRef, useCallback, useEffect } from "react";
import {
  PHYSICS_CONFIG,
  SCENE_CONFIG,
  type PhysicsData,
} from "@/utils/constants";

const P = PHYSICS_CONFIG;
const S = SCENE_CONFIG;

interface PhysicsState {
  upstreamLevel: number;
  downstreamLevel: number;
  reservoirVolume: number;
  flowRate: number;
  powerOutput: number;
  isOverflowing: boolean;
  overflowRate: number;
  turbineSpeed: number;
}

export function usePhysics(damHeight: number, gateOpen: number) {
  const stateRef = useRef<PhysicsState>({
    upstreamLevel: S.minWaterLevel,
    downstreamLevel: P.downstreamBaseLevel,
    reservoirVolume: 0,
    flowRate: 0,
    powerOutput: 0,
    isOverflowing: false,
    overflowRate: 0,
    turbineSpeed: 0,
  });

  const lastTimeRef = useRef<number>(0);
  const subscribersRef = useRef<Set<(data: PhysicsData) => void>>(new Set());

  const subscribe = useCallback((callback: (data: PhysicsData) => void) => {
    subscribersRef.current.add(callback);
    return () => {
      subscribersRef.current.delete(callback);
    };
  }, []);

  const notify = useCallback(() => {
    const s = stateRef.current;
    const data: PhysicsData = {
      upstreamWaterLevel: s.upstreamLevel,
      downstreamWaterLevel: s.downstreamLevel,
      reservoirVolume: s.reservoirVolume,
      flowRate: s.flowRate,
      powerOutput: s.powerOutput,
      isOverflowing: s.isOverflowing,
      overflowRate: s.overflowRate,
    };
    subscribersRef.current.forEach((cb) => cb(data));
  }, []);

  useEffect(() => {
    lastTimeRef.current = performance.now();

    let animId: number;

    const tick = (now: number) => {
      const rawDt = (now - lastTimeRef.current) / 1000;
      const dt = Math.min(rawDt, 0.05);
      lastTimeRef.current = now;

      const s = stateRef.current;
      const effectiveDamHeight = damHeight;

      const headDiff = Math.max(0, s.upstreamLevel - s.downstreamLevel);
      const gateHeight = Math.min(8, damHeight * 0.6);
      const gateOpening = (gateOpen / 100) * gateHeight;

      let gateFlow = 0;
      if (gateOpen > 0 && damHeight > 8 && s.upstreamLevel > gateHeight * 0.3) {
        const gateWidth = 6;
        const dischargeCoefficient = 0.6;
        const effectiveHead = Math.max(
          0.5,
          s.upstreamLevel - gateOpening * 0.5,
        );
        gateFlow =
          dischargeCoefficient *
          gateWidth *
          gateOpening *
          Math.sqrt(2 * P.gravity * effectiveHead);
        gateFlow = Math.min(gateFlow, P.maxGateFlow * (gateOpen / 100));
      }

      s.isOverflowing =
        effectiveDamHeight > 0 && s.upstreamLevel > effectiveDamHeight;

      if (s.isOverflowing) {
        const overflowHead = s.upstreamLevel - effectiveDamHeight;
        const overflowWidth = S.riverWidth + 8;
        s.overflowRate =
          P.overflowCoefficient * overflowWidth * Math.pow(overflowHead, 1.5);
      } else {
        s.overflowRate = 0;
      }

      const totalOutflow = gateFlow + s.overflowRate;
      const netInflow = P.inflowRate - totalOutflow;

      const reservoirSurfaceArea = P.reservoirWidth * P.reservoirLength;
      const dh = (netInflow / reservoirSurfaceArea) * dt;
      s.upstreamLevel = Math.max(S.minWaterLevel, s.upstreamLevel + dh);

      if (effectiveDamHeight > 0 && s.upstreamLevel > effectiveDamHeight + 8) {
        s.upstreamLevel = effectiveDamHeight + 8;
      }

      const downstreamInflow = totalOutflow;
      const downstreamChannelWidth = S.riverWidth;
      const downstreamLength = 100;
      const downstreamSurfaceArea = downstreamChannelWidth * downstreamLength;
      const downstreamDrain =
        (s.downstreamLevel - P.downstreamBaseLevel) * P.downstreamDecay * 5;

      const ddh =
        ((downstreamInflow - downstreamDrain) / downstreamSurfaceArea) *
        dt *
        20;
      s.downstreamLevel = Math.max(
        P.downstreamBaseLevel,
        s.downstreamLevel + ddh,
      );
      s.downstreamLevel = Math.min(
        s.downstreamLevel,
        P.downstreamBaseLevel + 5,
      );

      s.flowRate = totalOutflow;

      s.reservoirVolume =
        P.reservoirWidth *
        P.reservoirLength *
        Math.max(0, s.upstreamLevel - S.minWaterLevel);

      const effectiveHead = Math.max(0, s.upstreamLevel - s.downstreamLevel);
      s.powerOutput =
        (P.turbineEfficiency *
          P.waterDensity *
          P.gravity *
          gateFlow *
          effectiveHead) /
        1000;

      s.turbineSpeed = gateFlow > 0.5 ? Math.min(gateFlow * 1.5, 15) : 0;

      notify();
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [damHeight, gateOpen, notify]);

  return { subscribe, stateRef };
}
