import { useRef, useEffect } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, Grid, Environment, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import BladeMesh from './BladeMesh';
import DamageMarker from './DamageMarker';
import SectionPlane from './SectionPlane';
import { useAppStore } from '../store/useAppStore';
import { Blade, Damage } from '../types';
import { computeBladeWorldPosition } from '../utils/geometry';

function SceneContent() {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  const turbine = useAppStore((s) => s.turbine);
  const damages = useAppStore((s) => s.damages);
  const selectedBladeId = useAppStore((s) => s.selectedBladeId);
  const spanwisePosition = useAppStore((s) => s.spanwisePosition);
  const focusTriggerId = useAppStore((s) => s.focusTriggerId);
  const clearFocusTrigger = useAppStore((s) => s.clearFocusTrigger);
  const blades = turbine?.blades ?? [];

  const targetPos = useRef(new THREE.Vector3());
  const targetLook = useRef(new THREE.Vector3(0, 0, 20));
  const animating = useRef(false);
  const animProgress = useRef(0);
  const startPos = useRef(new THREE.Vector3());
  const startLook = useRef(new THREE.Vector3());

  useEffect(() => {
    if (!focusTriggerId || !turbine) return;
    const dmg = damages.find((d) => d.id === focusTriggerId);
    if (!dmg) return;
    const blade = turbine.blades.find((b) => b.id === dmg.bladeId);
    if (!blade) return;

    const wp = computeBladeWorldPosition(blade, dmg);
    startPos.current.copy(camera.position);
    startLook.current.copy(targetLook.current);

    const dir = new THREE.Vector3().subVectors(wp, camera.position).normalize();
    const camOffset = 8;
    const newCamPos = new THREE.Vector3()
      .copy(wp)
      .add(new THREE.Vector3(1, 0.7, 1).normalize().multiplyScalar(camOffset));

    targetPos.current.copy(newCamPos);
    targetLook.current.copy(wp);
    animating.current = true;
    animProgress.current = 0;
    clearFocusTrigger();
  }, [focusTriggerId, damages, turbine, camera, clearFocusTrigger]);

  useFrame((_, delta) => {
    if (animating.current && controlsRef.current) {
      animProgress.current = Math.min(1, animProgress.current + delta * 2.2);
      const t = animProgress.current;
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      camera.position.lerpVectors(startPos.current, targetPos.current, ease);
      const look = new THREE.Vector3().lerpVectors(startLook.current, targetLook.current, ease);
      controlsRef.current.target.copy(look);
      controlsRef.current.update();
      if (animProgress.current >= 1) animating.current = false;
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[18, 12, 26]} fov={50} />
      <OrbitControls
        ref={controlsRef}
        target={[0, 0, 20]}
        enableDamping
        dampingFactor={0.08}
        minDistance={5}
        maxDistance={200}
        maxPolarAngle={Math.PI * 0.92}
      />

      <color attach="background" args={['#0A1628']} />
      <fog attach="fog" args={['#0A1628', 60, 220]} />

      <ambientLight intensity={0.45} color="#88AACC" />
      <directionalLight
        position={[25, 35, 20]}
        intensity={1.1}
        color="#FFF5E6"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={200}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
      />
      <directionalLight position={[-20, 15, -15]} intensity={0.3} color="#88CCFF" />
      <pointLight position={[0, 10, 30]} intensity={0.4} color="#60A5FA" distance={100} />

      <group position={[0, -2, 0]}>
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.2, 2.8, 6, 24]} />
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[0, 3.5, 0]} castShadow>
          <sphereGeometry args={[2.6, 32, 32]} />
          <meshStandardMaterial color="#64748B" metalness={0.7} roughness={0.3} />
        </mesh>
      </group>

      {blades.map((blade: Blade) => (
        <BladeMesh
          key={blade.id}
          blade={blade}
          isSelected={selectedBladeId === blade.id || !selectedBladeId}
        />
      ))}

      {damages.map((dmg: Damage) => {
        const blade = turbine?.blades.find((b) => b.id === dmg.bladeId);
        if (!blade) return null;
        if (selectedBladeId && blade.id !== selectedBladeId) return null;
        return <DamageMarker key={dmg.id} damage={dmg} blade={blade} />;
      })}

      <SectionPlane
        blades={blades}
        spanPercent={spanwisePosition}
        selectedBladeId={selectedBladeId}
      />

      <Grid
        position={[0, -5, 0]}
        args={[300, 300]}
        cellSize={5}
        cellThickness={0.5}
        cellColor="#1E3A5F"
        sectionSize={25}
        sectionThickness={1}
        sectionColor="#38BDF8"
        fadeDistance={180}
        fadeStrength={1}
        followCamera={false}
        infiniteGrid
      />

      <EffectComposer>
        <Bloom
          luminanceThreshold={0.2}
          luminanceSmoothing={0.9}
          height={300}
          intensity={0.8}
        />
        <Vignette eskil={false} offset={0.2} darkness={0.6} />
      </EffectComposer>
    </>
  );
}

export default function Blade3DScene() {
  return (
    <Canvas
      shadows
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      dpr={[1, 2]}
    >
      <SceneContent />
    </Canvas>
  );
}
