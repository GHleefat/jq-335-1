import { AlertTriangle } from "lucide-react";

interface WarningAlertProps {
  isOverflowing: boolean;
  overflowRate: number;
  upstreamLevel: number;
  damHeight: number;
}

export default function WarningAlert({
  isOverflowing,
  overflowRate,
  upstreamLevel,
  damHeight,
}: WarningAlertProps) {
  const isNearOverflow =
    damHeight > 0 && upstreamLevel > damHeight * 0.85 && !isOverflowing;

  if (!isOverflowing && !isNearOverflow) return null;

  return (
    <div
      className={`absolute top-4 left-1/2 -translate-x-1/2 z-20 transition-all duration-500 ${
        isOverflowing ? "animate-pulse" : ""
      }`}
    >
      <div
        className={`flex items-center gap-3 px-5 py-3 rounded-xl border backdrop-blur-xl shadow-2xl ${
          isOverflowing
            ? "bg-red-900/80 border-red-500/50 shadow-red-900/40"
            : "bg-amber-900/60 border-amber-500/40 shadow-amber-900/30"
        }`}
      >
        <AlertTriangle
          className={`w-5 h-5 ${
            isOverflowing ? "text-red-400" : "text-amber-400"
          }`}
        />
        <div>
          <div
            className={`text-sm font-bold ${
              isOverflowing ? "text-red-300" : "text-amber-300"
            }`}
          >
            {isOverflowing ? "漫坝警告！" : "水位接近坝顶"}
          </div>
          <div
            className={`text-xs ${
              isOverflowing ? "text-red-400/80" : "text-amber-400/70"
            }`}
          >
            {isOverflowing
              ? `溢流量: ${overflowRate.toFixed(1)} m³/s — 请立即开闸泄洪！`
              : `水位 ${upstreamLevel.toFixed(1)}m / 坝高 ${damHeight}m`}
          </div>
        </div>
      </div>
    </div>
  );
}
