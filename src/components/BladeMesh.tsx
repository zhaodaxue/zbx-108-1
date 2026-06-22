import { useMemo } from 'react';
import * as THREE from 'three';
import { Blade } from '../types';
import { createAirfoilShape, interpolateChord, interpolateThickness } from '../utils/geometry';

interface BladeMeshProps {
  blade: Blade;
  isSelected: boolean;
}

export default function BladeMesh({ blade, isSelected }: BladeMeshProps) {
  const { geometry } = useMemo(() => {
    const spanSegments = 40;
    const points: THREE.Vector3[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= spanSegments; i++) {
      const t = i / spanSegments;
      const chord = interpolateChord(t);
      const thickness = interpolateThickness(t);
      const shape = createAirfoilShape(chord, thickness, 24);
      const shapePoints = shape.getPoints();

      for (const p of shapePoints) {
        points.push(new THREE.Vector3(p.x, p.y, t * blade.length));
      }
    }

    const ringSize = 25 + 1;
    for (let i = 0; i < spanSegments; i++) {
      for (let j = 0; j < ringSize - 1; j++) {
        const a = i * ringSize + j;
        const b = i * ringSize + j + 1;
        const c = (i + 1) * ringSize + j;
        const d = (i + 1) * ringSize + j + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setFromPoints(points);
    geom.setIndex(indices);
    geom.computeVertexNormals();

    return { geometry: geom };
  }, [blade.length]);

  const angleRad = (blade.angle * Math.PI) / 180;

  return (
    <group rotation={[0, angleRad, 0]}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={isSelected ? '#34D399' : '#10B981'}
          roughness={0.3}
          metalness={0.1}
          transmission={0.15}
          transparent
          opacity={0.85}
          clearcoat={0.3}
          clearcoatRoughness={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={geometry}>
        <meshBasicMaterial
          color={isSelected ? '#059669' : '#047857'}
          wireframe
          transparent
          opacity={0.08}
        />
      </mesh>
    </group>
  );
}
