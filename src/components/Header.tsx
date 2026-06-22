import { Wind, Layers, Eye, ChevronDown } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { cn } from '../lib/utils';

export default function Header() {
  const turbine = useAppStore((s) => s.turbine);
  const blades = turbine?.blades ?? [];
  const selectedBladeId = useAppStore((s) => s.selectedBladeId);
  const setSelectedBlade = useAppStore((s) => s.setSelectedBlade);
  const damages = useAppStore((s) => s.damages);

  const totalDamages = damages.length;
  const penetratingDamages = damages.filter((d) => d.isPenetrating === 1).length;

  return (
    <header className="relative z-20 px-6 py-4 bg-slate-900/70 backdrop-blur-xl border-b border-slate-700/50 shadow-2xl">
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent pointer-events-none" />
      <div className="flex items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-gradient-to-br from-emerald-500/20 via-teal-500/10 to-cyan-500/20 border border-emerald-400/30 shadow-lg shadow-emerald-500/10">
            <div className="p-2 rounded-xl bg-emerald-500/30 backdrop-blur-sm">
              <Wind className="w-6 h-6 text-emerald-300" strokeWidth={2} />
            </div>
            <div>
              <div className="text-xs font-medium text-emerald-300/70 tracking-wider uppercase">风机编号</div>
              <div className="text-xl font-bold text-white tracking-tight font-mono">
                {turbine?.id ?? '--'}
              </div>
            </div>
          </div>

          <div className="h-12 w-px bg-gradient-to-b from-transparent via-slate-600/60 to-transparent" />

          <div>
            <div className="text-xs font-medium text-slate-400 tracking-wider uppercase mb-1">风机名称</div>
            <div className="text-lg font-semibold text-slate-100">
              {turbine?.name ?? '--'}
            </div>
          </div>

          <div className="flex items-center gap-4 ml-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-400/20">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-lg shadow-amber-400/50 animate-pulse" />
              <div>
                <div className="text-xs text-amber-300/70">普通损伤</div>
                <div className="text-base font-bold text-amber-200 font-mono">
                  {totalDamages - penetratingDamages}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-400/20">
              <div className="w-2.5 h-2.5 rounded-full bg-red-400 shadow-lg shadow-red-400/50 animate-pulse" />
              <div>
                <div className="text-xs text-red-300/70">贯穿损伤</div>
                <div className="text-base font-bold text-red-200 font-mono">
                  {penetratingDamages}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-5">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/60 border border-slate-600/40">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span className="text-sm text-slate-300 font-medium">叶片选择</span>
            <ChevronDown className="w-4 h-4 text-slate-500" />
          </div>

          <div className="flex items-center p-1.5 rounded-2xl bg-slate-800/70 border border-slate-600/50 shadow-inner">
            <button
              onClick={() => setSelectedBlade('all' as any)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300',
                !selectedBladeId || selectedBladeId === ('all' as any)
                  ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-white shadow-lg shadow-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
              )}
            >
              <Eye className="w-4 h-4" />
              全部
            </button>
            {blades.map((blade) => {
              const bladeLabel = blade.id.split('-').pop();
              const bladeDamageCount = damages.filter((d) => d.bladeId === blade.id).length;
              return (
                <button
                  key={blade.id}
                  onClick={() => setSelectedBlade(blade.id)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300',
                    selectedBladeId === blade.id
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                  )}
                >
                  <span className="font-mono font-bold">叶片 {bladeLabel}</span>
                  <span className={cn(
                    'px-2 py-0.5 rounded-lg text-xs font-mono',
                    selectedBladeId === blade.id
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-700/60 text-slate-300'
                  )}>
                    {bladeDamageCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
