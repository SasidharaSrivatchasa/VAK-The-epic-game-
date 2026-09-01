import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { collisionManager } from '../../services/collisionManager';
import {
  createAncientStoneTexture,
  createWaterNormalTexture,
  createBioluminescentBarkTexture
} from '../../utils/proceduralTextures';

/**
 * AAA Realistic Mountainous Land, Flowing River, 3D Trees, and Boulders
 * Integrates directly with collisionManager for solid physical collisions.
 */
export function RealisticTerrainAndRiver3D({ activeTheme = 'SOLAR_DAWN' }) {
  const riverWaterRef = useRef();
  const oceanWaterRef = useRef();
  const treeFoliageGroupRef = useRef();

  const waterNormalTex = useMemo(() => createWaterNormalTexture(), []);
  const stoneTex = useMemo(() => createAncientStoneTexture(), []);
  const barkTex = useMemo(() => createBioluminescentBarkTexture(), []);

  // 1. Generate Realistic 3D Trees & Boulders with Physical Colliders
  const { treeInstances, boulderInstances, mountainPeaks } = useMemo(() => {
    const trees = [];
    const boulders = [];
    const peaks = [];

    // Clear and register colliders
    collisionManager.clearColliders();

    // 25 Realistic 3D Forest Trees across the land
    for (let i = 0; i < 28; i++) {
      const angle = (i / 28) * Math.PI * 2 + (i % 3) * 0.4;
      const radius = 12 + (i % 6) * 7.5 + (i % 2) * 4.0;
      let x = Math.cos(angle) * radius;
      let z = Math.sin(angle) * radius;

      // Keep trees out of river channel (x ≈ 5 * sin(z * 0.06))
      const riverX = 5 * Math.sin(z * 0.06);
      if (Math.abs(x - riverX) < 6.0) {
        x += x > riverX ? 5.5 : -5.5;
      }

      const y = collisionManager.getTerrainHeight(x, z);
      const scale = 0.85 + (i % 5) * 0.25;
      const treeType = i % 2 === 0 ? 'OAK' : 'PINE';

      trees.push({ id: `tree_${i}`, x, y, z, scale, treeType });

      // Register solid physical cylinder collider for tree trunk
      collisionManager.registerCollider(`tree_${i}`, 'CYLINDER', x, z, 0.75 * scale);
    }

    // 12 Weathered Granite Boulders along mountain foothills
    for (let b = 0; b < 14; b++) {
      const angle = (b / 14) * Math.PI * 2 + 0.3;
      const radius = 24 + (b % 4) * 8.0;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = collisionManager.getTerrainHeight(x, z);
      const scale = 1.0 + (b % 3) * 0.6;

      boulders.push({ id: `boulder_${b}`, x, y, z, scale });

      // Register solid physical collider for boulder
      collisionManager.registerCollider(`boulder_${b}`, 'CYLINDER', x, z, 1.2 * scale);
    }

    // 5 High Mountain Peaks around island perimeter
    for (let m = 0; m < 6; m++) {
      const angle = (m / 6) * Math.PI * 2;
      const radius = 48 + (m % 2) * 6;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      peaks.push({ x, z, height: 16 + (m % 3) * 5, radius: 15 + (m % 2) * 4 });

      // Register mountain boundaries
      collisionManager.registerCollider(`mountain_${m}`, 'CYLINDER', x, z, 12.0);
    }

    return { treeInstances: trees, boulderInstances: boulders, mountainPeaks: peaks };
  }, []);

  // Frame animation for flowing river currents & foliage wind sway
  useFrame((state, delta) => {
    if (waterNormalTex) {
      waterNormalTex.offset.x += delta * 0.06; // River current flow
      waterNormalTex.offset.y += delta * 0.03;
    }

    // Gentle wind swaying of tree canopies
    if (treeFoliageGroupRef.current) {
      const windSway = Math.sin(state.clock.elapsedTime * 1.8) * 0.04;
      treeFoliageGroupRef.current.rotation.z = windSway;
    }
  });

  return (
    <group>
      {/* ================= 1. PROCEDURAL MOUNTAINOUS LANDMASS ================= */}
      <group position={[0, -0.1, 0]}>
        {/* Main Grassy & Rocky Island Continent */}
        <mesh receiveShadow>
          <cylinderGeometry args={[65, 72, 1.2, 64]} />
          <meshStandardMaterial
            color="#14532d"
            roughness={0.75}
            metalness={0.15}
            map={barkTex}
          />
        </mesh>

        {/* Sandy Shore & Riverbank Rim */}
        <mesh position={[0, -0.2, 0]} receiveShadow>
          <cylinderGeometry args={[74, 80, 0.8, 64]} />
          <meshStandardMaterial color="#78350f" roughness={0.85} />
        </mesh>
      </group>

      {/* ================= 2. MOUNTAIN RANGES & CRAGGY PEAKS ================= */}
      {mountainPeaks.map((peak, idx) => (
        <group key={idx} position={[peak.x, 0, peak.z]}>
          <mesh castShadow receiveShadow>
            <coneGeometry args={[peak.radius, peak.height, 8]} />
            <meshStandardMaterial
              map={stoneTex}
              color="#334155"
              roughness={0.85}
              metalness={0.3}
            />
          </mesh>
          {/* Snowy / Crystalline Peak Cap */}
          <mesh position={[0, peak.height * 0.45, 0]}>
            <coneGeometry args={[peak.radius * 0.35, peak.height * 0.3, 8]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} metalness={0.2} />
          </mesh>
        </group>
      ))}

      {/* ================= 3. FLOWING VALLEY RIVER & GRAND LINE OCEAN ================= */}
      {/* Flowing Valley Riverbed */}
      <mesh position={[2, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0.2]} receiveShadow>
        <planeGeometry args={[14, 110, 32, 32]} />
        <meshStandardMaterial
          color="#0284c7"
          normalMap={waterNormalTex}
          roughness={0.12}
          metalness={0.85}
          emissive="#0369a1"
          emissiveIntensity={0.6}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Grand Line Surrounding Ocean */}
      <mesh ref={oceanWaterRef} position={[0, -0.4, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[450, 450, 48, 48]} />
        <meshStandardMaterial
          color="#042f4e"
          normalMap={waterNormalTex}
          roughness={0.15}
          metalness={0.85}
          emissive="#023b61"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* ================= 4. REALISTIC 3D TREES & FOLIAGE CLUSTERS ================= */}
      <group ref={treeFoliageGroupRef}>
        {treeInstances.map((tree) => (
          <RealisticTree3D key={tree.id} tree={tree} barkTex={barkTex} />
        ))}
      </group>

      {/* ================= 5. WEATHERED GRANITE BOULDERS ================= */}
      {boulderInstances.map((boulder) => (
        <group key={boulder.id} position={[boulder.x, boulder.y + boulder.scale * 0.5, boulder.z]} scale={[boulder.scale, boulder.scale, boulder.scale]}>
          <mesh castShadow receiveShadow>
            <dodecahedronGeometry args={[1.1, 1]} />
            <meshStandardMaterial map={stoneTex} color="#475569" roughness={0.8} metalness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * High-Detail Organic 3D Tree (Oak & Pine Forest Varieties)
 */
function RealisticTree3D({ tree, barkTex }) {
  const { x, y, z, scale, treeType } = tree;

  return (
    <group position={[x, y, z]} scale={[scale, scale, scale]}>
      {/* Realistic Organic Trunk */}
      <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.7, 4.4, 10]} />
        <meshStandardMaterial map={barkTex} color="#3e2723" roughness={0.9} />
      </mesh>

      {/* Root Flares / Buttresses */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <coneGeometry args={[1.0, 0.9, 6]} />
        <meshStandardMaterial map={barkTex} color="#271c19" roughness={0.95} />
      </mesh>

      {treeType === 'OAK' ? (
        /* Multi-Tiered Deciduous Leafy Canopy Domes */
        <group position={[0, 4.8, 0]}>
          <mesh position={[0, 0, 0]} castShadow>
            <dodecahedronGeometry args={[2.4, 2]} />
            <meshStandardMaterial color="#166534" roughness={0.6} emissive="#14532d" emissiveIntensity={0.2} />
          </mesh>
          <mesh position={[0.9, 0.8, 0.6]} castShadow>
            <dodecahedronGeometry args={[1.6, 2]} />
            <meshStandardMaterial color="#15803d" roughness={0.55} emissive="#166534" emissiveIntensity={0.3} />
          </mesh>
          <mesh position={[-0.8, 0.9, -0.6]} castShadow>
            <dodecahedronGeometry args={[1.7, 2]} />
            <meshStandardMaterial color="#16a34a" roughness={0.55} />
          </mesh>
          <mesh position={[0, 1.8, 0]} castShadow>
            <dodecahedronGeometry args={[1.4, 2]} />
            <meshStandardMaterial color="#22c55e" roughness={0.5} />
          </mesh>
        </group>
      ) : (
        /* Layered Mountain Pine Tree Foliage Cones */
        <group position={[0, 3.5, 0]}>
          <mesh position={[0, 0, 0]} castShadow>
            <coneGeometry args={[2.5, 2.2, 8]} />
            <meshStandardMaterial color="#064e3b" roughness={0.65} />
          </mesh>
          <mesh position={[0, 1.4, 0]} castShadow>
            <coneGeometry args={[2.0, 2.0, 8]} />
            <meshStandardMaterial color="#047857" roughness={0.6} />
          </mesh>
          <mesh position={[0, 2.8, 0]} castShadow>
            <coneGeometry args={[1.4, 1.8, 8]} />
            <meshStandardMaterial color="#10b981" roughness={0.55} />
          </mesh>
        </group>
      )}
    </group>
  );
}
