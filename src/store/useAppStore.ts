import { create } from 'zustand';
import { AppState, Damage } from '../types';
import { mockTurbine, mockDamages } from '../data/mockData';

export const useAppStore = create<AppState>((set) => ({
  turbine: mockTurbine,
  damages: [...mockDamages],
  selectedBladeId: mockTurbine.blades[0]?.id ?? null,
  selectedDamageId: null,
  spanwisePosition: 50,
  focusTriggerId: null,

  setSelectedDamage: (id) => set({ selectedDamageId: id }),

  setSpanwisePosition: (pos) => set({ spanwisePosition: Math.max(0, Math.min(100, pos)) }),

  updateDamageLength: (damageId, lengthCm) =>
    set((state) => ({
      damages: state.damages.map((d: Damage) =>
        d.id === damageId ? { ...d, lengthCm: Math.max(0, lengthCm) } : d
      ),
    })),

  setSelectedBlade: (id) => set({ selectedBladeId: id }),

  focusDamage: (damageId) =>
    set((state) => {
      const dmg = state.damages.find((d: Damage) => d.id === damageId);
      const updates: Partial<AppState> = {
        selectedDamageId: damageId,
        focusTriggerId: damageId,
      };
      if (dmg && dmg.bladeId !== state.selectedBladeId) {
        updates.selectedBladeId = dmg.bladeId;
      }
      return updates;
    }),

  clearFocusTrigger: () => set({ focusTriggerId: null }),
}));
