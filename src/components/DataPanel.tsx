import { Zap, Waves, ArrowUp, ArrowDown, Activity, Gauge } from "lucide-react";
import type { PhysicsData } from "@/utils/constants";

interface DataPanelProps {
  data: PhysicsData;
  damHeight: number;
}

function DataCard({
  icon,
  label,
  value,
  unit,
  color,
  subtext,
  progress,
  progressMax,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  unit: string;
  color: string;
  subtext?: string;
  progress?: number;
  progressMax?: number;
}) {
  const colorMap: Record<string, string> = {
    emerald: "text-emerald-400 border-emerald-500/30 bg-emerald-500/5",
    cyan: "text-cyan-400 border-cyan-500/30 bg-cyan-500/5",
    amber: "text-amber-400 border-amber-500/30 bg-amber-500/5",
    sky: "text-sky-400 border-sky-500/30 bg-sky-500/5",
    red: "text-red-400 border-red-500/30 bg-red-500/5",
  };

  const iconColorMap: Record<string, string> = {
    emerald: "text-emerald-400",
    cyan: "text-cyan-400",
    amber: "text-amber-400",
    sky: "text-sky-400",
    red: "text-red-400",
  };

  const barBgMap: Record<string, string> = {
    emerald: "bg-emerald-500/20",
    cyan: "bg-cyan-500/20",
    amber: "bg-amber-500/20",
    sky: "bg-sky-500/20",
    red: "bg-red-500/20",
  };

  const barFillMap: Record<string, string> = {
    emerald: "bg-emerald-500",
    cyan: "bg-cyan-500",
    amber: "bg-amber-500",
    sky: "bg-sky-500",
    red: "bg-red-500",
  };

  const progressPercent =
    progress !== undefined && progressMax !== undefined
      ? Math.min(100, Math.max(0, (progress / progressMax) * 100))
      : null;

  return (
    <div
      className={`rounded-xl border p-3 ${colorMap[color]} transition-all duration-300`}
    >
      <div className="flex items-center gap-1.5 mb-1">
        <span className={iconColorMap[color]}>{icon}</span>
        <span className="text-slate-400 text-[10px] uppercase tracking-wider">
          {label}
        </span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className={`font-mono text-lg font-bold ${iconColorMap[color]}`}>
          {value}
        </span>
        <span className="text-slate-500 text-[10px]">{unit}</span>
      </div>
      {subtext && (
        <div className="text-slate-500 text-[10px] mt-0.5">{subtext}</div>
      )}
      {progressPercent !== null && (
        <div className={`mt-2 h-1.5 rounded-full ${barBgMap[color]}`}>
          <div
            className={`h-full rounded-full ${barFillMap[color]} transition-all duration-300`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      )}
    </div>
  );
}

export default function DataPanel({ data, damHeight }: DataPanelProps) {
  const formatNumber = (n: number, decimals = 1) => {
    if (n >= 1000000) return (n / 1000000).toFixed(2);
    if (n >= 1000) return (n / 1000).toFixed(decimals);
    return n.toFixed(decimals);
  };

  const powerUnit =
    data.powerOutput >= 1000000 ? "GW" : data.powerOutput >= 1000 ? "MW" : "kW";

  const powerValue =
    data.powerOutput >= 1000000
      ? (data.powerOutput / 1000000).toFixed(2)
      : data.powerOutput >= 1000
        ? (data.powerOutput / 1000).toFixed(1)
        : data.powerOutput.toFixed(0);

  const volumeUnit = data.reservoirVolume >= 1000000 ? "百万m³" : "千m³";
  const volumeValue =
    data.reservoirVolume >= 1000000
      ? (data.reservoirVolume / 1000000).toFixed(2)
      : (data.reservoirVolume / 1000).toFixed(1);

  const maxReservoirVolume = damHeight > 0 ? 28 * 70 * (damHeight - 2) : 1000;

  const upstreamPercent =
    damHeight > 0 ? ((data.upstreamWaterLevel - 2) / (damHeight - 2)) * 100 : 0;

  const powerColor = data.powerOutput > 0 ? "emerald" : "slate";

  return (
    <div className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-60">
      <div className="backdrop-blur-xl bg-slate-900/70 border border-cyan-500/20 rounded-2xl p-4 shadow-2xl shadow-cyan-900/20">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-4 h-4 text-emerald-400" />
          <h2 className="text-emerald-300 font-semibold text-xs tracking-widest uppercase">
            实时数据
          </h2>
        </div>

        <div className="space-y-3">
          <DataCard
            icon={<Zap className="w-3.5 h-3.5" />}
            label="发电功率"
            value={powerValue}
            unit={powerUnit}
            color={data.powerOutput > 0 ? "emerald" : "cyan"}
            subtext={data.powerOutput > 0 ? "水轮机运转中" : "待机"}
            progress={data.powerOutput}
            progressMax={50000}
          />

          <div className="grid grid-cols-2 gap-2">
            <DataCard
              icon={<ArrowUp className="w-3.5 h-3.5" />}
              label="上游水位"
              value={data.upstreamWaterLevel.toFixed(1)}
              unit="m"
              color={upstreamPercent > 85 ? "red" : "sky"}
              progress={data.upstreamWaterLevel - 2}
              progressMax={damHeight > 2 ? damHeight - 2 : 1}
            />
            <DataCard
              icon={<ArrowDown className="w-3.5 h-3.5" />}
              label="下游水位"
              value={data.downstreamWaterLevel.toFixed(1)}
              unit="m"
              color="amber"
            />
          </div>

          <DataCard
            icon={<Waves className="w-3.5 h-3.5" />}
            label="水库库容"
            value={volumeValue}
            unit={volumeUnit}
            color="cyan"
            subtext={`流量: ${formatNumber(data.flowRate)} m³/s`}
            progress={data.reservoirVolume}
            progressMax={maxReservoirVolume}
          />

          <DataCard
            icon={<Gauge className="w-3.5 h-3.5" />}
            label="下泄流量"
            value={formatNumber(data.flowRate)}
            unit="m³/s"
            color={data.isOverflowing ? "red" : "cyan"}
            subtext={
              data.isOverflowing
                ? `溢洪: ${data.overflowRate.toFixed(0)} m³/s`
                : "正常泄流"
            }
          />
        </div>

        {damHeight > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-700/50">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-slate-400 text-[10px]">水位指示</span>
              <span className="text-slate-500 text-[10px]">
                坝高 {damHeight}m
              </span>
            </div>
            <div className="relative h-24 bg-slate-800/50 rounded-lg overflow-hidden border border-slate-700/50">
              <div
                className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-600 to-cyan-400 transition-all duration-300"
                style={{
                  height: `${Math.min(100, (data.upstreamWaterLevel / damHeight) * 100)}%`,
                }}
              />
              <div
                className="absolute left-0 right-0 border-t-2 border-dashed border-red-500/70"
                style={{ bottom: "100%", transform: "translateY(50%)" }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white/80 font-mono text-xs font-bold drop-shadow-lg">
                  {data.upstreamWaterLevel.toFixed(1)}m
                </span>
              </div>
              {data.isOverflowing && (
                <div className="absolute top-0 left-0 right-0 bg-red-500/30 animate-pulse h-4" />
              )}
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-slate-600 text-[9px]">0m</span>
              <span className="text-red-400/70 text-[9px]">坝顶</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
