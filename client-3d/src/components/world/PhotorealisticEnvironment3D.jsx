import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial, Float, Sparkles, Billboard, Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  createAncientStoneTexture,
  createWaterNormalTexture,
  createBioluminescentBarkTexture,
  createRuneEmissiveTexture
} from '../../utils/proceduralTextures';

/**
 * Photorealistic 3D Environment:
 * - Real-Time Reflective Grand Line Ocean (MeshReflectorMaterial)
 * - Avatar: Frontiers of Pandora Sacred Tree & Floating Hallelujah Mountains
 * - Solo Leveling Red-Purple Swirling Dungeon Gate
 * - Ancient Weathered Poneglyph Monoliths with Volumetric Sky Beacons
 */
export function PhotorealisticEnvironment3D({ activeTheme = 'SOLAR_DAWN' }) {
  const treeGlowRef = useRef();
  const shadowGateRef = useRef();
  const waterNormalTex = useMemo(() => createWaterNormalTexture(), []);
  const stoneTex = useMemo(() => createAncientStoneTexture(), []);
  const barkTex = useMemo(() => createBioluminescentBarkTexture(), []);

  useFrame((state, delta) => {
    // Water normal texture animation
    if (waterNormalTex) {
      waterNormalTex.offset.x += delta * 0.03;
      waterNormalTex.offset.y += delta * 0.015;
    }

    // Sacred Tree bioluminescent pulse
    if (treeGlowRef.current) {
      const pulse = 2.8 + Math.sin(state.clock.elapsedTime * 2.2) * 0.9;
      treeGlowRef.current.material.emissiveIntensity = pulse;
    }

    // Solo Leveling Dungeon Gate rotation
    if (shadowGateRef.current) {
      shadowGateRef.current.rotation.z += delta * 1.5;
      shadowGateRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 1.8) * 0.3;
    }
  });

  // Clustered Bioluminescent Alien Flora
  const floraItems = useMemo(() => {
    const list = [];
    for (let i = 0; i < 50; i++) {
      const angle = (i / 50) * Math.PI * 2;
      const radius = 14 + (i % 7) * 5.2 + Math.sin(i * 3) * 3;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const color = i % 4 === 0 ? '#38bdf8' : (i % 4 === 1 ? '#a855f7' : (i % 4 === 2 ? '#fbbf24' : '#f43f5e'));
      list.push({ x, z, scale: 0.5 + (i % 4) * 0.3, color });
    }
    return list;
  }, []);

  return (
    <group>
      {/* 1. PHOTOREALISTIC REAL-TIME REFLECTIVE OCEAN (One Piece Grand Line) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.38, 0]} receiveShadow>
        <planeGeometry args={[400, 400, 32, 32]} />
        <MeshReflectorMaterial
          blur={[400, 100]}
          resolution={1024}
          mirror={0.75}
          mixBlur={0.8}
          mixStrength={2.5}
          roughness={0.15}
          depthScale={1.2}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#021a36"
          metalness={0.8}
          normalMap={waterNormalTex}
          normalScale={new THREE.Vector2(0.35, 0.35)}
        />
      </mesh>

      {/* 2. SOLARIA RESIDENT MAIN ISLAND TERRAIN (Lush Bioluminescent Grass & Rocks) */}
      <group position={[0, -0.15, 0]}>
        {/* Island Base Plateau */}
        <mesh receiveShadow>
          <cylinderGeometry args={[52, 58, 0.6, 48]} />
          <meshStandardMaterial
            color="#081f3d"
            roughness={0.65}
            metalness={0.3}
            emissive="#021429"
            emissiveIntensity={0.4}
          />
        </mesh>
        {/* Sandy Shoreline Ring */}
        <mesh position={[0, -0.1, 0]} receiveShadow>
          <cylinderGeometry args={[59, 64, 0.45, 48]} />
          <meshStandardMaterial color="#0c2d54" roughness={0.85} />
        </mesh>
      </group>

      {/* 3. AVATAR SACRED TREE OF SOUND (Eywa-Style Giant Arboreal Spire) */}
      <group position={[0, 0, -26]}>
        {/* Organic Twisted Trunk */}
        <mesh position={[0, 7.5, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.8, 7.5, 15, 20]} />
          <meshStandardMaterial map={barkTex} roughness={0.75} metalness={0.25} />
        </mesh>

        {/* Giant Bioluminescent Canopy Sphere */}
        <mesh ref={treeGlowRef} position={[0, 16, 0]} castShadow>
          <sphereGeometry args={[9.5, 32, 32]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={3.2}
            roughness={0.18}
            metalness={0.85}
          />
        </mesh>

        {/* Luminous Weeping Willow Tendril Rings */}
        <mesh position={[0, 11, 0]}>
          <torusGeometry args={[7.8, 0.8, 16, 32]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#38bdf8" emissiveIntensity={2.2} />
        </mesh>
        <mesh position={[0, 8, 0]}>
          <torusGeometry args={[9.2, 0.5, 16, 32]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#38bdf8" emissive="#00f0ff" emissiveIntensity={2.5} />
        </mesh>

        {/* Sacred Tree Core Point Light */}
        <pointLight position={[0, 16, 0]} intensity={6.5} color="#38bdf8" distance={65} decay={1.5} />
      </group>

      {/* 4. SOLO LEVELING CURSED SHADOW ISLAND & DIMENSIONAL DUNGEON GATE */}
      <group position={[38, 0, 26]}>
        {/* Jagged Obsidian Rock Base */}
        <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[20, 25, 0.9, 20]} />
          <meshStandardMaterial map={stoneTex} color="#150727" roughness={0.3} metalness={0.9} emissive="#3b0764" emissiveIntensity={1.2} />
        </mesh>

        {/* Ancient Gothic Gate Pillars */}
        <mesh position={[-7.5, 7.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.0, 15, 3.0]} />
          <meshStandardMaterial map={stoneTex} color="#0d021a" roughness={0.2} metalness={0.95} emissive="#6b21a8" emissiveIntensity={2.2} />
        </mesh>
        <mesh position={[7.5, 7.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.0, 15, 3.0]} />
          <meshStandardMaterial map={stoneTex} color="#0d021a" roughness={0.2} metalness={0.95} emissive="#6b21a8" emissiveIntensity={2.2} />
        </mesh>
        <mesh position={[0, 15.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[18, 2.5, 3.0]} />
          <meshStandardMaterial map={stoneTex} color="#0d021a" roughness={0.2} metalness={0.95} emissive="#6b21a8" emissiveIntensity={2.2} />
        </mesh>

        {/* Swirling Red-Purple Dimensional Vortex */}
        <group ref={shadowGateRef} position={[0, 8.5, 0]}>
          <mesh>
            <ringGeometry args={[5.2, 6.4, 32]} />
            <meshBasicMaterial color="#ef4444" side={THREE.DoubleSide} />
          </mesh>
          <mesh>
            <ringGeometry args={[3.8, 5.0, 32]} />
            <meshBasicMaterial color="#c084fc" side={THREE.DoubleSide} transparent opacity={0.92} />
          </mesh>
          <mesh>
            <ringGeometry args={[1.5, 3.5, 32]} />
            <meshBasicMaterial color="#38bdf8" side={THREE.DoubleSide} transparent opacity={0.8} />
          </mesh>
        </group>
        <pointLight position={[0, 8.5, 0]} intensity={5.5} color="#c084fc" distance={50} />
      </group>

      {/* 5. AVATAR HALLELUJAH FLOATING SACRED CLOUD ISLANDS (With Floating Animation) */}
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={1.8}>
        <group position={[-28, 18, -16]}>
          <mesh castShadow receiveShadow>
            <coneGeometry args={[8.5, 11, 10]} rotation={[Math.PI, 0, 0]} />
            <meshStandardMaterial map={stoneTex} color="#0b1324" roughness={0.8} metalness={0.3} />
          </mesh>
          <mesh position={[0, 5.5, 0]}>
            <cylinderGeometry args={[8.0, 8.4, 1.2, 10]} />
            <meshStandardMaterial color="#064e3b" emissive="#10b981" emissiveIntensity={1.8} />
          </mesh>
          <pointLight position={[0, 6, 0]} intensity={4.0} color="#10b981" distance={40} />
        </group>
      </Float>

      <Float speed={1.8} rotationIntensity={0.25} floatIntensity={2.0}>
        <group position={[30, 21, -12]}>
          <mesh castShadow receiveShadow>
            <coneGeometry args={[7.5, 10, 10]} rotation={[Math.PI, 0, 0]} />
            <meshStandardMaterial map={stoneTex} color="#1a0b2e" roughness={0.8} metalness={0.4} />
          </mesh>
          <mesh position={[0, 5.0, 0]}>
            <cylinderGeometry args={[7.0, 7.4, 1.2, 10]} />
            <meshStandardMaterial color="#4c1d95" emissive="#a855f7" emissiveIntensity={2.0} />
          </mesh>
          <pointLight position={[0, 6, 0]} intensity={4.5} color="#c084fc" distance={40} />
        </group>
      </Float>

      {/* 6. MULTI-COLORED BIOLUMINESCENT FLORA & GLOWING CRYSTAL BUDS */}
      {floraItems.map((f, idx) => (
        <group key={idx} position={[f.x, 0, f.z]} scale={[f.scale, f.scale, f.scale]}>
          {/* Stem */}
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.08, 0.22, 1.2, 8]} />
            <meshStandardMaterial color="#061224" roughness={0.5} />
          </mesh>
          {/* Luminous Bioluminescent Cap */}
          <mesh position={[0, 1.3, 0]} castShadow>
            <sphereGeometry args={[0.75, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial
              color={f.color}
              emissive={f.color}
              emissiveIntensity={3.2}
              roughness={0.15}
              metalness={0.8}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
