import {
  Gauge,
  Droplets,
  Play,
  Pause,
  RotateCcw,
  TrendingUp,
} from "lucide-react";

interface ControlPanelProps {
  damHeight: number;
  gateOpen: number;
  isAutoMode: boolean;
  onDamHeightChange: (value: number) => void;
  onGateOpenChange: (value: number) => void;
  onAutoModeChange: (value: boolean) => void;
}

export default function ControlPanel({
  damHeight,
  gateOpen,
  isAutoMode,
  onDamHeightChange,
  onGateOpenChange,
  onAutoModeChange,
}: ControlPanelProps) {
  const quickDamHeights = [10, 25, 40, 60];
  const quickGateOpenings = [0, 25, 50, 100];

  const handleReset = () => {
    onDamHeightChange(0);
    onGateOpenChange(0);
    onAutoModeChange(false);
  };

  return (
    <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-64">
      <div className="backdrop-blur-xl bg-slate-900/70 border border-cyan-500/20 rounded-2xl p-5 shadow-2xl shadow-cyan-900/20">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Gauge className="w-5 h-5 text-cyan-400" />
            <h2 className="text-cyan-300 font-semibold text-sm tracking-widest uppercase">
              控制面板
            </h2>
          </div>
          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 text-slate-400 hover:text-slate-200 transition-colors"
            title="重置"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-slate-300 text-xs flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                坝高
              </label>
              <span className="text-amber-400 font-mono text-sm font-bold">
                {damHeight}m
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="60"
              step="1"
              value={damHeight}
              onChange={(e) => onDamHeightChange(Number(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500 dam-slider"
            />
            <div className="flex justify-between text-slate-500 text-[10px] mt-1">
              <span>0m</span>
              <span>30m</span>
              <span>60m</span>
            </div>

            <div className="flex gap-1.5 mt-3">
              {quickDamHeights.map((h) => (
                <button
                  key={h}
                  onClick={() => onDamHeightChange(h)}
                  className={`flex-1 py-1 text-[10px] font-medium rounded-md transition-all ${
                    damHeight === h
                      ? "bg-amber-500/30 text-amber-300 border border-amber-500/50"
                      : "bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:bg-slate-700/50 hover:text-slate-300"
                  }`}
                >
                  {h}m
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-700/50" />

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-slate-300 text-xs flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                闸门开度
              </label>
              <span className="text-cyan-400 font-mono text-sm font-bold">
                {gateOpen}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={gateOpen}
              onChange={(e) => onGateOpenChange(Number(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500 gate-slider"
            />
            <div className="flex justify-between text-slate-500 text-[10px] mt-1">
              <span>关闭</span>
              <span>50%</span>
              <span>全开</span>
            </div>

            <div className="flex gap-1.5 mt-3">
              {quickGateOpenings.map((g) => (
                <button
                  key={g}
                  onClick={() => onGateOpenChange(g)}
                  className={`flex-1 py-1 text-[10px] font-medium rounded-md transition-all ${
                    gateOpen === g
                      ? "bg-cyan-500/30 text-cyan-300 border border-cyan-500/50"
                      : "bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:bg-slate-700/50 hover:text-slate-300"
                  }`}
                >
                  {g === 0 ? "关" : g === 100 ? "全开" : `${g}%`}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-700/50" />

          <div className="pt-2">
            <button
              onClick={() => onAutoModeChange(!isAutoMode)}
              className={`w-full py-2.5 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all ${
                isAutoMode
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:bg-slate-700/50"
              }`}
            >
              {isAutoMode ? (
                <>
                  <Pause className="w-4 h-4" />
                  自动模式运行中
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  启动自动演示
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
