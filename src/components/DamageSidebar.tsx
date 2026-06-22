import { useState, useEffect } from 'react';
import { X, AlertTriangle, CheckCircle2, Edit3, Save, Crosshair, Ruler } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { cn } from '../lib/utils';

export default function DamageSidebar() {
  const selectedDamageId = useAppStore((s) => s.selectedDamageId);
  const setSelectedDamage = useAppStore((s) => s.setSelectedDamage);
  const turbine = useAppStore((s) => s.turbine);
  const damages = useAppStore((s) => s.damages);
  const updateDamageLength = useAppStore((s) => s.updateDamageLength);
  const focusDamage = useAppStore((s) => s.focusDamage);
  const setSpanwisePosition = useAppStore((s) => s.setSpanwisePosition);

  const damage = damages.find((d) => d.id === selectedDamageId) ?? null;
  const blade = damage ? turbine?.blades.find((b) => b.id === damage.bladeId) : null;

  const [editMode, setEditMode] = useState(false);
  const [tempLength, setTempLength] = useState('');

  useEffect(() => {
    if (damage) {
      setTempLength(damage.lengthCm.toString());
      setEditMode(false);
    }
  }, [damage?.id, damage?.lengthCm]);

  if (!damage || !blade || !turbine) {
    return (
      <aside className="w-80 shrink-0 bg-slate-900/60 backdrop-blur-xl border-l border-slate-700/50 flex flex-col">
        <div className="px-5 py-4 border-b border-slate-700/50 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-200 tracking-wider uppercase">损伤属性</h2>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-20 h-20 rounded-3xl bg-slate-800/60 border border-slate-700/50 flex items-center justify-center mb-5 shadow-inner">
            <Crosshair className="w-10 h-10 text-slate-600" strokeWidth={1.5} />
          </div>
          <h3 className="text-lg font-semibold text-slate-300 mb-2">未选择损伤</h3>
          <p className="text-sm text-slate-500 leading-relaxed max-w-[240px]">
            点击三维视图中的损伤标记点，或从左侧损伤列表中选择一项，即可在此查看和编辑损伤属性
          </p>
          <div className="mt-8 flex flex-col gap-3 w-full max-w-[240px]">
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-800/40 border border-slate-700/30">
              <div className="w-3 h-3 rounded-full bg-amber-400 shadow-md shadow-amber-400/40" />
              <span className="text-sm text-slate-400">橙色 · 普通损伤</span>
            </div>
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-800/40 border border-slate-700/30">
              <div className="w-3 h-3 rounded-full bg-red-400 shadow-md shadow-red-400/40 animate-pulse" />
              <span className="text-sm text-slate-400">红色 · 贯穿损伤</span>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  const isPenetrating = damage.isPenetrating === 1;
  const bladeLabel = blade.id.split('-').pop();
  const spanPct = ((damage.distanceFromRoot / blade.length) * 100).toFixed(1);

  const handleSave = () => {
    const val = parseFloat(tempLength);
    if (!isNaN(val) && val >= 0) {
      updateDamageLength(damage.id, val);
      setEditMode(false);
    }
  };

  const chordLabel =
    damage.chordwisePosition < 25
      ? '前缘区域'
      : damage.chordwisePosition < 75
      ? '翼型中间'
      : '后缘区域';

  return (
    <aside className="w-80 shrink-0 bg-slate-900/60 backdrop-blur-xl border-l border-slate-700/50 flex flex-col shadow-2xl">
      <div className="px-5 py-4 border-b border-slate-700/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={cn(
            'w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg',
            isPenetrating
              ? 'bg-gradient-to-br from-red-500/30 to-rose-600/20 border border-red-400/30 shadow-red-500/20'
              : 'bg-gradient-to-br from-amber-500/30 to-orange-600/20 border border-amber-400/30 shadow-amber-500/20'
          )}>
            {isPenetrating ? (
              <AlertTriangle className="w-5 h-5 text-red-300" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-amber-300" />
            )}
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-200 tracking-wider uppercase">损伤属性</h2>
            <div className="text-xs text-slate-500 font-mono">#{damage.id}</div>
          </div>
        </div>
        <button
          onClick={() => setSelectedDamage(null)}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        <div className={cn(
          'rounded-2xl p-4 border',
          isPenetrating
            ? 'bg-gradient-to-br from-red-500/15 via-rose-500/10 to-red-600/5 border-red-500/30'
            : 'bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-amber-600/5 border-amber-500/30'
        )}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">损伤状态</span>
            <span className={cn(
              'px-3 py-1 rounded-full text-xs font-bold',
              isPenetrating
                ? 'bg-red-500/25 text-red-200 border border-red-400/30'
                : 'bg-amber-500/25 text-amber-200 border border-amber-400/30'
            )}>
              {isPenetrating ? '贯穿损伤 ⚠️' : '表面损伤'}
            </span>
          </div>
          <p className={cn(
            'text-sm leading-relaxed',
            isPenetrating ? 'text-red-200/90' : 'text-amber-200/90'
          )}>
            {isPenetrating
              ? '此损伤已贯穿叶片结构，建议立即停机检修并安排专业修复方案。'
              : '此损伤位于叶片表面，需持续观察发展趋势，制定预防性维护计划。'}
          </p>
        </div>

        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-500 tracking-widest uppercase px-1">基本信息</h3>

          <div className="grid grid-cols-2 gap-3">
            <InfoRow label="损伤编号" value={damage.id} mono highlight />
            <InfoRow label="所属叶片" value={`叶片 ${bladeLabel}`} highlight />
          </div>

          <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/40 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 tracking-wider uppercase">
                  <Ruler className="w-3.5 h-3.5 text-cyan-400" />
                  距叶根位置
                </div>
                <span className="text-sm font-bold text-cyan-300 font-mono">{damage.distanceFromRoot.toFixed(1)} m</span>
              </div>
              <div className="relative h-3 rounded-full bg-slate-900/60 overflow-hidden border border-slate-700/40">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-cyan-500 to-sky-400 shadow-lg shadow-cyan-500/30"
                  style={{ width: `${spanPct}%` }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white shadow-lg border-2 border-cyan-400"
                  style={{ left: `calc(${spanPct}% - 10px)` }}
                />
              </div>
              <div className="flex justify-between mt-1.5 text-[10px] text-slate-500 font-mono">
                <span>叶根 0m</span>
                <span>展向 {spanPct}%</span>
                <span>叶尖 {blade.length}m</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 tracking-wider uppercase">
                  <span className="w-3.5 h-3.5 rounded bg-purple-500/40 flex items-center justify-center text-[8px] text-white font-bold">弦</span>
                  弦向位置
                </div>
                <span className="text-sm font-bold text-purple-300 font-mono">{damage.chordwisePosition}%</span>
              </div>
              <div className="relative h-3 rounded-full bg-slate-900/60 overflow-hidden border border-slate-700/40">
                <div
                  className="absolute inset-y-0 rounded-full bg-gradient-to-r from-purple-500 to-violet-400 shadow-lg shadow-purple-500/30"
                  style={{ left: '0%', width: `${damage.chordwisePosition}%` }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white shadow-lg border-2 border-purple-400"
                  style={{ left: `calc(${damage.chordwisePosition}% - 10px)` }}
                />
              </div>
              <div className="flex justify-between mt-1.5 text-[10px] text-slate-500">
                <span>前缘 0%</span>
                <span className="text-purple-300/80 font-medium">{chordLabel}</span>
                <span>后缘 100%</span>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 tracking-wider uppercase">
                <Edit3 className="w-3.5 h-3.5 text-emerald-400" />
                损伤长度
              </div>
              {!editMode ? (
                <button
                  onClick={() => setEditMode(true)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium text-emerald-300 bg-emerald-500/15 border border-emerald-400/25 hover:bg-emerald-500/25 transition-all"
                >
                  <Edit3 className="w-3 h-3" /> 编辑
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleSave}
                    className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium text-emerald-100 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 shadow-md shadow-emerald-500/30 transition-all"
                  >
                    <Save className="w-3 h-3" /> 保存
                  </button>
                  <button
                    onClick={() => {
                      setTempLength(damage.lengthCm.toString());
                      setEditMode(false);
                    }}
                    className="px-3 py-1 rounded-lg text-xs font-medium text-slate-300 bg-slate-700/60 hover:bg-slate-600/60 transition-all"
                  >
                    取消
                  </button>
                </div>
              )}
            </div>

            {editMode ? (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={tempLength}
                  onChange={(e) => setTempLength(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-2xl bg-slate-800/80 border-2 border-emerald-500/40 text-white font-mono text-lg font-bold focus:outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/20 transition-all"
                  autoFocus
                />
                <span className="px-3 py-3 rounded-2xl bg-slate-800/60 border border-slate-700/40 text-sm font-bold text-emerald-300">
                  cm
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-4 py-4 rounded-2xl bg-gradient-to-br from-emerald-500/15 to-teal-500/10 border border-emerald-500/30">
                <span className="text-3xl font-bold text-emerald-300 font-mono tracking-tight">
                  {damage.lengthCm.toFixed(1)}
                </span>
                <span className="text-sm font-semibold text-emerald-400/80 mb-1">厘米</span>
                <div className="ml-auto flex items-center gap-1 text-xs text-emerald-300/60">
                  <div className="w-2 h-2 rounded-full bg-emerald-400/60" />
                  仅内存保存
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-700/40 space-y-3">
          <h3 className="text-xs font-bold text-slate-500 tracking-widest uppercase px-1">叶片信息</h3>
          <div className="grid grid-cols-2 gap-3">
            <InfoRow label="叶片编号" value={blade.id} mono />
            <InfoRow label="翼型系列" value={blade.airfoil} mono />
            <InfoRow label="叶片长度" value={`${blade.length} m`} />
            <InfoRow label="安装角" value={`${blade.angle}°`} />
          </div>
        </div>

        <button
          onClick={() => {
            if (blade) {
              setSpanwisePosition((damage.distanceFromRoot / blade.length) * 100);
            }
            focusDamage(damage.id);
          }}
          className="w-full flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-600 via-sky-500 to-blue-600 hover:from-cyan-500 hover:via-sky-400 hover:to-blue-500 text-white font-semibold shadow-xl shadow-cyan-500/30 transition-all active:scale-[0.98]"
        >
          <Crosshair className="w-5 h-5" />
          定位到三维视图
        </button>
      </div>
    </aside>
  );
}

function InfoRow({
  label,
  value,
  mono,
  highlight,
}: {
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
}) {
  return (
    <div className={cn(
      'p-3.5 rounded-xl border transition-colors',
      highlight
        ? 'bg-slate-800/60 border-slate-600/50 hover:border-slate-500/60'
        : 'bg-slate-800/30 border-slate-700/30 hover:bg-slate-800/50'
    )}>
      <div className="text-[11px] font-semibold text-slate-500 tracking-wider uppercase mb-1.5">{label}</div>
      <div className={cn(
        'text-sm font-bold text-slate-200',
        mono && 'font-mono tracking-tight',
        highlight && 'text-white'
      )}>
        {value}
      </div>
    </div>
  );
}
