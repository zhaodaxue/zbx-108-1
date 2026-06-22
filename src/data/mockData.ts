import { Turbine, Damage } from '../types';

export const mockTurbine: Turbine = {
  id: 'WT-018',
  name: '华能风电A区-18号风机',
  blades: [
    { id: 'B-018-A', turbineId: 'WT-018', length: 68.5, airfoil: 'NACA-63-4xx', angle: 0 },
    { id: 'B-018-B', turbineId: 'WT-018', length: 68.5, airfoil: 'NACA-63-4xx', angle: 120 },
    { id: 'B-018-C', turbineId: 'WT-018', length: 68.5, airfoil: 'NACA-63-4xx', angle: 240 },
  ],
};

export const mockDamages: Damage[] = [
  { id: 'D-001', bladeId: 'B-018-A', distanceFromRoot: 12.5, chordwisePosition: 25, lengthCm: 8.2, isPenetrating: 0 },
  { id: 'D-002', bladeId: 'B-018-A', distanceFromRoot: 45.3, chordwisePosition: 70, lengthCm: 3.5, isPenetrating: 0 },
  { id: 'D-003', bladeId: 'B-018-B', distanceFromRoot: 28.7, chordwisePosition: 50, lengthCm: 15.6, isPenetrating: 1 },
  { id: 'D-004', bladeId: 'B-018-B', distanceFromRoot: 58.1, chordwisePosition: 15, lengthCm: 2.1, isPenetrating: 0 },
  { id: 'D-005', bladeId: 'B-018-C', distanceFromRoot: 33.0, chordwisePosition: 85, lengthCm: 5.7, isPenetrating: 0 },
];
