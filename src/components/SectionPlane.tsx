import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Blade } from '../types';
import { computeSectionPosition, interpolateChord, interpolateThickness } from '../utils/geometry';

interface SectionPlaneProps {
  blade: Blade;
  spanPercent: number;
}

function SingleSectionPlane({ blade, spanPercent }: SectionPlaneProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const zPos = computeSectionPosition(blade, spanPercent);
  const t = spanPercent / 100;
  const chord = interpolateChord(t);
  const thickness = interpolateThickness(t);

  const ringGeom = useMemo(() => {
    const shape: [number, number][] = [];
    const halfChord = chord / 2;
    const maxThickness = thickness * 0.5;
    const segs = 48;
    for (let i = 0; i <= segs; i++) {
      const xNorm = i / segs;
      const x = -halfChord + xNorm * chord;
      const yt = 4 * maxThickness * (xNorm * (1 - xNorm));
      shape.push([x, yt + maxThickness * 0.15]);
    }
    for (let i = segs; i >= 0; i--) {
      const xNorm = i / segs;
      const x = -halfChord + xNorm * chord;
      const yt = 4 * maxThickness * (xNorm * (1 - xNorm));
      shape.push([x, -yt + maxThickness * 0.05]);
    }
    const pts = shape.map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(
      pts.map(p => new THREE.Vector3(p.x, p.y, 0)), true, 'catmullrom', 0.5
    ), 200, 0.04, 8, true);
  }, [chord, thickness]);

  useFrame((_) => {
    if (ringRef.current) {
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.5 + Math.sin(performance.now() * 0.003) * 0.2;
    }
  });

  const angleRad = (blade.angle * Math.PI) / 180;

  return (
    <group rotation={[0, angleRad, 0]} position={[0, 0, zPos]}>
      <mesh
        rotation={[Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[chord * 1.15, thickness * 2.5]} />
        <meshBasicMaterial
          color="#38BDF8"
          transparent
          opacity={0.08}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh
        rotation={[Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[Math.min(chord, thickness) * 0.4, Math.min(chord, thickness) * 0.42, 64]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.3} />
      </mesh>
      <mesh ref={ringRef} geometry={ringGeom}>
        <meshBasicMaterial color="#0EA5E9" transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

interface SectionPlanesProps {
  blades: Blade[];
  spanPercent: number;
  selectedBladeId: string | null;
}

export default function SectionPlane({ blades, spanPercent, selectedBladeId }: SectionPlanesProps) {
  return (
    <group>
      {blades.map((blade) => {
        if (selectedBladeId && blade.id !== selectedBladeId) return null;
        return (
          <SingleSectionPlane
            key={blade.id + '-section'}
            blade={blade}
            spanPercent={spanPercent}
          />
        );
      })}
    </group>
  );
}
