import Header from '@/components/Header';
import DamageList from '@/components/DamageList';
import DamageSidebar from '@/components/DamageSidebar';
import Blade3DScene from '@/components/Blade3DScene';
import SliderControl from '@/components/SliderControl';

export default function Home() {
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#0A1628] text-slate-100">
      <Header />
      <div className="flex-1 flex overflow-hidden relative">
        <DamageList />
        <main className="flex-1 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.08),transparent_60%),radial-gradient(ellipse_at_bottom_right,rgba(16,185,129,0.06),transparent_50%)]" />
          <Blade3DScene />
          <div className="pointer-events-none absolute bottom-24 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/60 backdrop-blur-md border border-slate-700/40 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              左键拖拽旋转
            </span>
            <span className="text-slate-600">·</span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              滚轮缩放
            </span>
            <span className="text-slate-600">·</span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-violet-400" />
              右键平移
            </span>
            <span className="text-slate-600">·</span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              点击损伤点查看详情
            </span>
          </div>
        </main>
        <DamageSidebar />
      </div>
      <SliderControl />
    </div>
  );
}
