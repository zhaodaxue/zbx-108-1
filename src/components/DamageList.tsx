import { useMemo } from 'react';
import { List, MapPin, AlertTriangle, CheckCircle2, Zap, ArrowUpDown } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { cn } from '../lib/utils';

export default function DamageList() {
  const turbine = useAppStore((s) => s.turbine);
  const damages = useAppStore((s) => s.damages);
  const selectedDamageId = useAppStore((s) => s.selectedDamageId);
  const selectedBladeId = useAppStore((s) => s.selectedBladeId);
  const setSelectedDamage = useAppStore((s) => s.setSelectedDamage);
  const focusDamage = useAppStore((s) => s.focusDamage);
  const setSpanwisePosition = useAppStore((s) => s.setSpanwisePosition);

  const blades = turbine?.blades ?? [];

  const sortedDamages = useMemo(() => {
    return [...damages]
      .filter((d) => !selectedBladeId || d.bladeId === selectedBladeId)
      .sort((a, b) => a.distanceFromRoot - b.distanceFromRoot);
  }, [damages, selectedBladeId]);

  const getBladeById = (id: string) => blades.find((b) => b.id === id);

  return (
    <aside className="w-80 shrink-0 bg-slate-900/60 backdrop-blur-xl border-r border-slate-700/50 flex flex-col shadow-2xl">
      <div className="px-5 py-4 border-b border-slate-700/50">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-violet-500/30 to-indigo-600/20 border border-violet-400/30 shadow-lg shadow-violet-500/20">
              <List className="w-5 h-5 text-violet-300" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-200 tracking-wider uppercase">损伤列表</h2>
              <div className="text-xs text-slate-500">共 {sortedDamages.length} 处损伤</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-400/20">
            <ArrowUpDown className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-xs font-semibold text-emerald-300">距根排序</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <StatBadge
            label="普通损伤"
            count={sortedDamages.filter((d) => d.isPenetrating === 0).length}
            color="amber"
            icon={<CheckCircle2 className="w-3.5 h-3.5" />}
          />
          <StatBadge
            label="贯穿损伤"
            count={sortedDamages.filter((d) => d.isPenetrating === 1).length}
            color="red"
            icon={<AlertTriangle className="w-3.5 h-3.5" />}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {sortedDamages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-800/50 border border-slate-700/40 flex items-center justify-center mb-4">
              <Zap className="w-8 h-8 text-slate-600" strokeWidth={1.5} />
            </div>
            <h3 className="text-sm font-semibold text-slate-400 mb-1">当前叶片无损伤</h3>
            <p className="text-xs text-slate-500">切换其他叶片查看损伤</p>
          </div>
        ) : (
          sortedDamages.map((damage, idx) => {
            const blade = getBladeById(damage.bladeId);
            const isSelected = selectedDamageId === damage.id;
            const isPenetrating = damage.isPenetrating === 1;
            const bladeLabel = blade?.id.split('-').pop();
            const spanPct = blade ? (damage.distanceFromRoot / blade.length) * 100 : 0;

            return (
              <div
                key={damage.id}
                onClick={() => {
                  if (blade) {
                    setSpanwisePosition(spanPct);
                  }
                  focusDamage(damage.id);
                }}
                className={cn(
                  'group relative cursor-pointer rounded-2xl p-4 border transition-all duration-300',
                  isSelected
                    ? 'bg-gradient-to-br from-cyan-500/20 via-sky-500/15 to-blue-500/10 border-cyan-400/50 shadow-2xl shadow-cyan-500/20 scale-[1.02]'
                    : 'bg-slate-800/40 border-slate-700/40 hover:bg-slate-800/70 hover:border-slate-600/60 hover:shadow-lg'
                )}
              >
                {isSelected && (
                  <div className="absolute left-0 top-4 bottom-4 w-1 rounded-r-full bg-gradient-to-b from-cyan-400 via-sky-400 to-blue-500 shadow-lg shadow-cyan-400/50" />
                )}

                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className={cn(
                      'relative flex items-center justify-center w-9 h-9 rounded-xl font-bold text-sm shadow-lg transition-transform group-hover:scale-110',
                      isPenetrating
                        ? 'bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-red-500/40'
                        : 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-amber-500/40',
                      isSelected && 'ring-2 ring-white/50 ring-offset-2 ring-offset-slate-900'
                    )}>
                      {idx + 1}
                      {isPenetrating && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-400 flex items-center justify-center animate-pulse">
                          <div className="w-2 h-2 rounded-full bg-white" />
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          'text-base font-bold tracking-tight',
                          isSelected ? 'text-cyan-100' : 'text-slate-200'
                        )}>
                          {damage.id}
                        </span>
                        <span className={cn(
                          'px-2 py-0.5 rounded-lg text-xs font-bold',
                          isPenetrating
                            ? 'bg-red-500/20 text-red-300 border border-red-400/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                        )}>
                          {isPenetrating ? '贯穿' : '表面'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        <span>叶片 {bladeLabel}</span>
                        <span className="text-slate-700">·</span>
                        <span>{blade?.airfoil}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-semibold text-slate-500 tracking-wider uppercase">
                        展向位置
                      </span>
                      <span className="text-xs font-bold text-cyan-300 font-mono">
                        {damage.distanceFromRoot.toFixed(1)}m <span className="text-slate-500">({spanPct.toFixed(1)}%)</span>
                      </span>
                    </div>
                    <div className="relative h-2 rounded-full bg-slate-900/50 overflow-hidden border border-slate-700/40 group-hover:border-slate-600/50 transition-colors">
                      <div
                        className={cn(
                          'absolute inset-y-0 left-0 rounded-full transition-all',
                          isSelected
                            ? 'bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-400 shadow-lg shadow-cyan-400/40'
                            : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                        )}
                        style={{ width: `${spanPct}%` }}
                      />
                      <div
                        className={cn(
                          'absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full shadow-lg transition-transform group-hover:scale-125',
                          isSelected
                            ? 'bg-white border-2 border-cyan-400 shadow-cyan-400/50'
                            : 'bg-white border-2 border-emerald-400'
                        )}
                        style={{ left: `calc(${spanPct}% - 7px)` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-xl bg-slate-900/40 border border-slate-700/30">
                      <div className="text-[10px] font-semibold text-slate-500 tracking-wider uppercase mb-1">弦向位置</div>
                      <div className="text-sm font-bold text-purple-300 font-mono">{damage.chordwisePosition}%</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-900/40 border border-slate-700/30">
                      <div className="text-[10px] font-semibold text-slate-500 tracking-wider uppercase mb-1">损伤长度</div>
                      <div className="text-sm font-bold text-emerald-300 font-mono">{damage.lengthCm.toFixed(1)} cm</div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (blade) {
                      setSpanwisePosition(spanPct);
                    }
                    focusDamage(damage.id);
                  }}
                  className={cn(
                    'mt-3.5 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition-all',
                    isSelected
                      ? 'bg-gradient-to-r from-cyan-500 to-sky-500 text-white shadow-lg shadow-cyan-500/30 hover:from-cyan-400 hover:to-sky-400'
                      : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700 border border-slate-600/40 hover:border-slate-500/60 group-hover:from-slate-700'
                  )}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  定位查看
                </button>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}

function StatBadge({
  label,
  count,
  color,
  icon,
}: {
  label: string;
  count: number;
  color: 'amber' | 'red';
  icon: React.ReactNode;
}) {
  const styles = {
    amber: 'bg-amber-500/10 border-amber-400/25 text-amber-300',
    red: 'bg-red-500/10 border-red-400/25 text-red-300',
  };
  return (
    <div className={cn(
      'flex items-center gap-2.5 px-3 py-2.5 rounded-xl border transition-all hover:scale-[1.02]',
      styles[color]
    )}>
      {icon}
      <div className="flex-1">
        <div className="text-[10px] font-semibold tracking-wider uppercase opacity-75">{label}</div>
        <div className="text-xl font-bold font-mono leading-tight">{count}</div>
      </div>
    </div>
  );
}
