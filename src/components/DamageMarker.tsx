import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Damage, Blade } from '../types';
import { computeBladeWorldPosition } from '../utils/geometry';
import { useAppStore } from '../store/useAppStore';

interface DamageMarkerProps {
  damage: Damage;
  blade: Blade;
}

export default function DamageMarker({ damage, blade }: DamageMarkerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const setSelectedDamage = useAppStore((s) => s.setSelectedDamage);
  const selectedDamageId = useAppStore((s) => s.selectedDamageId);
  const spanwisePosition = useAppStore((s) => s.spanwisePosition);

  const position = computeBladeWorldPosition(blade, damage);
  const isSelected = selectedDamageId === damage.id;
  const isPenetrating = damage.isPenetrating === 1;

  const sectionPercent = (damage.distanceFromRoot / blade.length) * 100;
  const sectionDelta = Math.abs(sectionPercent - spanwisePosition);
  const nearSection = sectionDelta < 3;

  const baseColor = isPenetrating ? '#EF4444' : '#F59E0B';
  const selectedColor = isPenetrating ? '#FCA5A5' : '#FCD34D';

  useFrame((_, delta) => {
    if (pulseRef.current && isPenetrating) {
      const scale = 1 + Math.sin(performance.now() * 0.004) * 0.25;
      pulseRef.current.scale.setScalar(scale);
      const mat = pulseRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.35 + Math.sin(performance.now() * 0.004) * 0.15;
    }
    if (groupRef.current) {
      groupRef.current.rotation.z += delta * (isSelected ? 2.5 : 1.2);
    }
  });

  const radius = isPenetrating ? 0.45 : 0.35;
  const finalRadius = isSelected ? radius * 1.35 : radius;

  return (
    <group position={[position.x, position.y, position.z]}>
      <group ref={groupRef}>
        <mesh
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = 'default';
          }}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedDamage(damage.id);
          }}
        >
          <sphereGeometry args={[finalRadius, 24, 24]} />
          <meshStandardMaterial
            color={isSelected || hovered ? selectedColor : baseColor}
            emissive={isSelected || hovered ? selectedColor : baseColor}
            emissiveIntensity={isSelected ? 1.2 : hovered ? 0.8 : 0.4}
            transparent
            opacity={0.9}
          />
        </mesh>

        <mesh>
          <ringGeometry args={[finalRadius * 1.4, finalRadius * 1.6, 32]} />
          <meshBasicMaterial
            color={isPenetrating ? '#FCA5A5' : '#FDE68A'}
            transparent
            opacity={isSelected || hovered ? 0.85 : 0.5}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {isPenetrating && (
        <mesh ref={pulseRef}>
          <sphereGeometry args={[finalRadius * 2.2, 24, 24]} />
          <meshBasicMaterial
            color="#EF4444"
            transparent
            opacity={0.3}
            side={THREE.BackSide}
          />
        </mesh>
      )}

      {nearSection && !isSelected && (
        <mesh position={[0, finalRadius * 2 + 0.3, 0]}>
          <ringGeometry args={[0.25, 0.35, 32]} />
          <meshBasicMaterial
            color="#38BDF8"
            transparent
            opacity={0.9}
          />
        </mesh>
      )}

      {isSelected && (
        <mesh position={[0, finalRadius * 2.5 + 0.5, 0]}>
          <octahedronGeometry args={[0.35, 0]} />
          <meshBasicMaterial color="#A78BFA" />
        </mesh>
      )}
    </group>
  );
}
