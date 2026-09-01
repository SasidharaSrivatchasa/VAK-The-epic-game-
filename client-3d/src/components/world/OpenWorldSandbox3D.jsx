import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, Sparkles, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { CinematicWorld3D } from './CinematicWorld3D';
import { CinematicHeroPlayer3D } from '../entities/CinematicHeroPlayer3D';
import { HumanoidNpcCrowd3D } from '../entities/HumanoidNpcCrowd3D';
import { PoneglyphMonolith3D } from '../entities/PoneglyphMonolith3D';
import { CyberVimana3D } from '../entities/CyberVimana3D';

/* ═══════════════════════════════════════════════════════════════
   CINEMATIC DARK FANTASY VIEWPORT — LUSH & VIBRANT
   Complete lighting overhaul for vivid reference-image-matching
   aesthetic with rich greens, cyan glows, and visible depth.
   ═══════════════════════════════════════════════════════════════ */

export function OpenWorldSandbox3D({
  isAttacking,
  lastAttackType,
  activeVehicle,
  heatStars,
  poneglyphs,
  activeTheme,
  activeThemeData,
  onPoneglyphInteract
}) {
  const tData = activeThemeData || {};

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'absolute', top: 0, left: 0, zIndex: 0, backgroundColor: '#0a1628' }}>
      <Canvas
        shadows
        camera={{ position: [0, 6, 14], fov: 50 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.8
        }}
      >
        {/* ═══ CINEMATIC LIGHTING — RICH & VIBRANT ═══ */}

        {/* Ambient Fill — visible blue-gray base illumination */}
        <ambientLight intensity={0.8} color={tData.ambientLightColor || '#2a3a5c'} />

        {/* Hemisphere Light — sky-to-ground natural gradient (blue sky / green ground bounce) */}
        <hemisphereLight
          args={['#3355aa', '#225533', 0.5]}
        />

        {/* Moonlight Key Light — bright cool blue illumination from upper-left */}
        <directionalLight
          position={[-60, 65, -80]}
          intensity={2.2}
          color={tData.directionalLightColor || '#7eb8ff'}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-near={10}
          shadow-camera-far={250}
          shadow-camera-left={-80}
          shadow-camera-right={80}
          shadow-camera-top={80}
          shadow-camera-bottom={-80}
          shadow-bias={-0.001}
        />

        {/* Aurora Rim Light — bright cyan/emerald from above */}
        <directionalLight
          position={[30, 80, 40]}
          intensity={0.9}
          color={tData.rimLightColor || '#00ffcc'}
        />

        {/* Warm Fire Fill Light — simulates crystal and fire bounce from ground */}
        <directionalLight
          position={[0, -10, 20]}
          intensity={0.4}
          color="#ff9944"
        />

        {/* Secondary warm side light for depth */}
        <pointLight position={[40, 15, 30]} intensity={1.0} color="#ffaa55" distance={80} decay={2} />

        {/* Atmospheric Magic Sparkles — dense & visible */}
        <Sparkles
          count={800}
          scale={[120, 30, 120]}
          size={7.0}
          speed={0.25}
          color={tData.crystalColor || "#00ffff"}
          opacity={0.7}
        />

        {/* Background star field for depth */}
        <Stars radius={200} depth={80} count={4000} factor={5} saturation={0.3} fade speed={0.5} />

        {/* ═══ HDRI ENVIRONMENT FOR REALISTIC REFLECTIONS ═══ */}
        <Environment preset="forest" blur={0.6} />

        {/* ═══ PROCEDURAL WORLD & SHADERS ═══ */}
        <CinematicWorld3D activeTheme={activeTheme} activeThemeData={tData} />

        {/* ═══ ENTITIES ═══ */}
        <HumanoidNpcCrowd3D heatStars={heatStars} />

        {poneglyphs.map((pg) => (
          <PoneglyphMonolith3D key={pg.id} poneglyph={pg} onInteract={onPoneglyphInteract} />
        ))}

        <CyberVimana3D position={[8, 0, 6]} isHijacked={!!activeVehicle} />

        <CinematicHeroPlayer3D
          isAttacking={isAttacking}
          lastAttackType={lastAttackType}
          activeVehicle={activeVehicle}
        />

        {/* ═══ CAMERA CONTROLS ═══ */}
        <OrbitControls
          enablePan={false}
          enableZoom={true}
          maxPolarAngle={Math.PI / 2 - 0.05}
          minDistance={3.0}
          maxDistance={35}
          target={[0, 1.5, 0]}
          dampingFactor={0.05}
        />
      </Canvas>
    </div>
  );
}
