import * as THREE from 'three';
import { Blade, Damage } from '../types';

export const BLADE_CHORD_ROOT = 4.5;
export const BLADE_CHORD_TIP = 1.2;
export const BLADE_THICKNESS_ROOT = 1.4;
export const BLADE_THICKNESS_TIP = 0.25;

export function interpolateChord(t: number): number {
  return BLADE_CHORD_ROOT + (BLADE_CHORD_TIP - BLADE_CHORD_ROOT) * t;
}

export function interpolateThickness(t: number): number {
  return BLADE_THICKNESS_ROOT + (BLADE_THICKNESS_TIP - BLADE_THICKNESS_ROOT) * t;
}

export function createAirfoilShape(
  chord: number,
  thickness: number,
  segments: number = 32
): THREE.Shape {
  const shape = new THREE.Shape();
  const halfChord = chord / 2;
  const maxThickness = thickness * 0.5;

  const upper: [number, number][] = [];
  const lower: [number, number][] = [];

  for (let i = 0; i <= segments; i++) {
    const xNorm = i / segments;
    const x = -halfChord + xNorm * chord;
    const yt = 4 * maxThickness * (xNorm * (1 - xNorm));
    const yc = xNorm < 0.5
      ? 2 * maxThickness * 0.3 * (2 * xNorm - xNorm * xNorm)
      : 2 * maxThickness * 0.3 * (1 - 2 * xNorm + 2 * xNorm * xNorm);
    upper.push([x, yc + yt]);
    lower.unshift([x, yc - yt]);
  }

  shape.moveTo(upper[0][0], upper[0][1]);
  for (let i = 1; i < upper.length; i++) {
    shape.lineTo(upper[i][0], upper[i][1]);
  }
  for (let i = 0; i < lower.length; i++) {
    shape.lineTo(lower[i][0], lower[i][1]);
  }
  shape.closePath();

  return shape;
}

export function computeBladeWorldPosition(
  blade: Blade,
  damage: Damage
): THREE.Vector3 {
  const t = Math.min(1, Math.max(0, damage.distanceFromRoot / blade.length));
  const spanZ = damage.distanceFromRoot;
  const chord = interpolateChord(t);
  const thickness = interpolateThickness(t);
  const halfChord = chord / 2;

  const chordNorm = damage.chordwisePosition / 100;
  const localX = -halfChord + chordNorm * chord;
  const localY = thickness * 0.4;
  const localZ = spanZ;

  const angleRad = (blade.angle * Math.PI) / 180;
  const rotY = new THREE.Matrix4().makeRotationY(angleRad);
  const pos = new THREE.Vector3(localX, localY, localZ).applyMatrix4(rotY);

  return pos;
}

export function computeSectionPosition(
  blade: Blade,
  spanPercent: number
): number {
  return (spanPercent / 100) * blade.length;
}

export function computeBladeWorldMatrix(blade: Blade): THREE.Matrix4 {
  const angleRad = (blade.angle * Math.PI) / 180;
  return new THREE.Matrix4().makeRotationY(angleRad);
}
