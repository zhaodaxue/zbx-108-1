export interface Turbine {
  id: string;
  name: string;
  blades: Blade[];
}

export interface Blade {
  id: string;
  turbineId: string;
  length: number;
  airfoil: string;
  angle: number;
}

export interface Damage {
  id: string;
  bladeId: string;
  distanceFromRoot: number;
  chordwisePosition: number;
  lengthCm: number;
  isPenetrating: 0 | 1;
}

export interface AppState {
  turbine: Turbine | null;
  damages: Damage[];
  selectedBladeId: string | null;
  selectedDamageId: string | null;
  spanwisePosition: number;
  focusTriggerId: string | null;
  setSelectedDamage: (id: string | null) => void;
  setSpanwisePosition: (pos: number) => void;
  updateDamageLength: (damageId: string, lengthCm: number) => void;
  setSelectedBlade: (id: string) => void;
  focusDamage: (damageId: string) => void;
  clearFocusTrigger: () => void;
}
