import { useState, useEffect } from 'react';
import { Scissors, MoveRight, Play, Pause, RotateCcw, ChevronLeft, ChevronRight, Locate } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { cn } from '../lib/utils';

export default function SliderControl() {
  const spanwisePosition = useAppStore((s) => s.spanwisePosition);
  const setSpanwisePosition = useAppStore((s) => s.setSpanwisePosition);
  const turbine = useAppStore((s) => s.turbine);
  const damages = useAppStore((s) => s.damages);
  const selectedBladeId = useAppStore((s) => s.selectedBladeId);
  const selectedDamageId = useAppStore((s) => s.selectedDamageId);

  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(8);

  const blade = turbine?.blades.find((b) => b.id === selectedBladeId);
  const refBlade = blade ?? turbine?.blades[0];
  const currentMeters = refBlade ? (spanwisePosition / 100) * refBlade.length : 0;

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setSpanwisePosition((spanwisePosition + speed * 0.15) % 100);
    }, 30);
    return () => clearInterval(interval);
  }, [isPlaying, speed, spanwisePosition, setSpanwisePosition]);

  const damageMarkers = refBlade
    ? damages
        .filter((d) => !selectedBladeId || selectedBladeId === ('all' as any) || d.bladeId === refBlade.id)
        .map((d) => ({
          id: d.id,
          percent: (d.distanceFromRoot / refBlade.length) * 100,
          isPenetrating: d.isPenetrating === 1,
          isSelected: d.id === selectedDamageId,
        }))
    : [];

  const tickMarks = Array.from({ length: 11 }, (_, i) => i * 10);

  return (
    <div className="relative z-10 px-6 py-5 bg-slate-900/75 backdrop-blur-2xl border-t border-slate-700/50 shadow-[0_-20px_60px_-20px_rgba(0,0,0,0.5)]">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent pointer-events-none" />

      <div className="max-w-[1400px] mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-sky-500/10 border border-cyan-400/30 shadow-lg shadow-cyan-500/10">
              <div className="p-1.5 rounded-lg bg-cyan-500/30">
                <Scissors className="w-4 h-4 text-cyan-200" />
              </div>
              <div>
                <div className="text-[10px] font-semibold text-cyan-300/80 tracking-widest uppercase">展向截面控制</div>
                <div className="text-xs text-cyan-200/60">拖动滑块观察叶片截面</div>
              </div>
            </div>

            <div className="h-10 w-px bg-gradient-to-b from-transparent via-slate-600/60 to-transparent" />

            <div className="flex items-center gap-5">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 font-semibold tracking-wider uppercase">播放速度</span>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-800/70 border border-slate-700/40">
                  {[4, 8, 16, 32].map((s) => (
                    <button
                      key={s}
                      onClick={() => setSpeed(s)}
                      className={cn(
                        'px-2.5 py-1 rounded-lg text-xs font-bold font-mono transition-all',
                        speed === s
                          ? 'bg-gradient-to-r from-violet-500 to-purple-500 text-white shadow-md shadow-violet-500/30'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                      )}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-600/40 shadow-xl">
              <div className="text-right">
                <div className="text-[10px] font-semibold text-slate-500 tracking-widest uppercase">截面位置</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-300 to-blue-300 font-mono tracking-tight leading-none">
                    {spanwisePosition.toFixed(1)}
                  </span>
                  <span className="text-sm font-bold text-cyan-300/80">%</span>
                  <div className="w-px h-5 bg-slate-700 mx-1" />
                  <span className="text-xl font-bold text-emerald-300 font-mono leading-none">
                    {currentMeters.toFixed(2)}
                  </span>
                  <span className="text-xs font-bold text-emerald-300/80">m</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-800/70 border border-slate-700/50 shadow-inner">
              <button
                onClick={() => setSpanwisePosition(0)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all"
                title="回到叶根"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                onClick={() => setSpanwisePosition(Math.max(0, spanwisePosition - 5))}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all"
                title="后退 5%"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={cn(
                  'p-2.5 rounded-xl transition-all shadow-lg',
                  isPlaying
                    ? 'bg-gradient-to-r from-rose-500 to-red-500 text-white shadow-red-500/40 hover:from-rose-400 hover:to-red-400'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-emerald-500/40 hover:from-emerald-400 hover:to-teal-400'
                )}
                title={isPlaying ? '暂停扫描' : '开始扫描'}
              >
                {isPlaying ? <Pause className="w-4 h-4" fill="currentColor" /> : <Play className="w-4 h-4" fill="currentColor" />}
              </button>

              <button
                onClick={() => setSpanwisePosition(Math.min(100, spanwisePosition + 5))}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all"
                title="前进 5%"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <div className="w-px h-6 bg-slate-700 mx-1" />

              <button
                onClick={() => setSpanwisePosition(100)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all"
                title="跳到叶尖"
              >
                <Locate className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="relative pt-10 pb-2">
          <div className="absolute top-0 left-0 right-0 flex justify-between px-1">
            {tickMarks.map((tick) => (
              <div
                key={tick}
                className="flex flex-col items-center gap-1"
              >
                <div className="w-px h-3 bg-slate-600/60" />
                <span className="text-[10px] font-mono text-slate-500 font-bold">{tick}%</span>
              </div>
            ))}
          </div>

          <div className="relative h-12 flex items-center">
            <div className="absolute inset-y-3 left-0 right-0 rounded-full bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 border border-slate-600/50 shadow-inner overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-cyan-500/80 via-sky-400/80 to-blue-500/80 shadow-lg shadow-cyan-500/30 transition-all duration-75"
                style={{ width: `${spanwisePosition}%` }}
              >
                <div className="absolute inset-0 opacity-50 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.3)_50%,transparent_100%)] animate-[shimmer_2s_infinite]" />
              </div>

              <div className="absolute inset-0 flex items-center px-2">
                <div className="flex-1 h-1.5 rounded-full bg-slate-900/60 flex items-center overflow-hidden">
                  {refBlade &&
                    Array.from({ length: Math.floor(refBlade.length / 5) }, (_, i) => (
                      <div
                        key={i}
                        className="shrink-0 w-px h-full bg-slate-600/50"
                        style={{ marginLeft: i === 0 ? 0 : `${(5 / refBlade.length) * 100 - 0.15}%` }}
                      />
                    ))}
                </div>
              </div>
            </div>

            {damageMarkers.map((marker) => (
              <button
                key={marker.id}
                onClick={() => setSpanwisePosition(marker.percent)}
                className={cn(
                  'absolute top-1/2 -translate-y-1/2 transition-all z-10 group',
                  marker.isSelected && 'z-20'
                )}
                style={{ left: `calc(${marker.percent}% - 9px)` }}
                title={`损伤 ${marker.id} - ${marker.isPenetrating ? '贯穿损伤' : '普通损伤'}`}
              >
                <div
                  className={cn(
                    'w-[18px] h-[18px] rounded-full border-2 shadow-lg transition-all',
                    'flex items-center justify-center',
                    marker.isPenetrating
                      ? 'bg-red-500 border-red-200 shadow-red-500/60 animate-pulse'
                      : 'bg-amber-500 border-amber-200 shadow-amber-500/50',
                    marker.isSelected && [
                      'ring-4 ring-offset-2 ring-offset-slate-900 scale-125',
                      marker.isPenetrating ? 'ring-red-400/60' : 'ring-amber-400/60',
                    ],
                    'group-hover:scale-150'
                  )}
                >
                  <div className={cn(
                    'w-1.5 h-1.5 rounded-full',
                    marker.isPenetrating ? 'bg-red-100' : 'bg-amber-100'
                  )} />
                </div>
                {marker.isSelected && (
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-lg bg-slate-800 text-white text-xs font-bold border border-slate-600 shadow-xl">
                    {marker.id}
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-slate-800 border-r border-b border-slate-600" />
                  </div>
                )}
              </button>
            ))}

            <div
              className="absolute top-1/2 -translate-y-1/2 z-30 cursor-grab active:cursor-grabbing"
              style={{ left: `calc(${spanwisePosition}% - 18px)` }}
            >
              <div className="relative flex flex-col items-center">
                <div className="absolute -top-11 px-3 py-1.5 rounded-xl bg-gradient-to-br from-cyan-500 to-sky-600 text-white text-xs font-bold shadow-xl shadow-cyan-500/40 border border-cyan-300/40 whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <MoveRight className="w-3 h-3" />
                    <span className="font-mono">{spanwisePosition.toFixed(1)}%</span>
                    <span className="opacity-80">·</span>
                    <span className="font-mono opacity-90">{currentMeters.toFixed(1)}m</span>
                  </div>
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-gradient-to-br from-cyan-500 to-sky-600 border-r border-b border-cyan-300/40" />
                </div>

                <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-white via-slate-100 to-slate-200 shadow-2xl border-2 border-cyan-400 flex items-center justify-center ring-4 ring-cyan-400/30 transition-all hover:scale-110 hover:ring-cyan-400/50">
                  <div className="w-4 h-4 rounded-full bg-gradient-to-br from-cyan-400 to-sky-500 shadow-inner" />
                </div>

                <div className="w-1 h-20 bg-gradient-to-b from-cyan-400/80 via-cyan-400/40 to-transparent rounded-full -mt-1" />
              </div>
            </div>

            <input
              type="range"
              min="0"
              max="100"
              step="0.1"
              value={spanwisePosition}
              onChange={(e) => {
                setIsPlaying(false);
                setSpanwisePosition(parseFloat(e.target.value));
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-grab active:cursor-grabbing z-40"
            />
          </div>

          <div className="flex justify-between mt-1 px-1">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="font-semibold">叶根 0m</span>
              <span className="text-slate-600">（轮毂连接端）</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <span className="text-slate-600">（自由端）</span>
              <span className="font-semibold">叶尖 {refBlade?.length ?? '--'}m</span>
              <div className="w-2 h-2 rounded-full bg-sky-400" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
