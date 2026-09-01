import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { gameState } from '../../services/gameState';

/* ═══════════════════════════════════════════════════════════════
   ANCIENT RUNESTONE DAIS & HOODED COMPANION (Reference Image Match)
   Features:
     - Arched ancient weathered runestone with glowing glyphs & crest
     - Tiered circular mossy stone dais
     - Flanking ancient runic monoliths
     - Hooded scholar companion in cowl & travel robes
   ═══════════════════════════════════════════════════════════════ */

export function PoneglyphMonolith3D({ poneglyph, onInteract }) {
  const glowRef = useRef();
  const beaconRef = useRef();
  const glyphLightRef = useRef();
  const hoodedRef = useRef();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (glowRef.current) {
      const pulse = 1.6 + Math.sin(t * 2.5) * 0.6;
      glowRef.current.emissiveIntensity = poneglyph.deciphered ? 3.0 : pulse;
    }
    if (glyphLightRef.current) {
      glyphLightRef.current.intensity = 2.5 + Math.sin(t * 2.5) * 0.8;
    }
    if (beaconRef.current) {
      beaconRef.current.material.opacity = 0.35 + Math.sin(t * 2.0) * 0.15;
    }
    if (hoodedRef.current) {
      hoodedRef.current.position.y = Math.sin(t * 1.5) * 0.03;
    }
  });

  const handleClick = (e) => {
    e.stopPropagation();
    gameState.openPoneglyphDecryption(poneglyph);
    if (onInteract) onInteract(poneglyph);
  };

  const primaryColor = poneglyph.color || '#00e5ff';

  return (
    <group position={poneglyph.location} onClick={handleClick}>
      {/* ═══ 1. SKY-BEAM BEACON ═══ */}
      <mesh ref={beaconRef} position={[0, 25, 0]}>
        <cylinderGeometry args={[0.2, 0.8, 50, 16]} />
        <meshBasicMaterial
          color={primaryColor}
          transparent
          opacity={0.4}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* ═══ 2. TIERED CIRCULAR MOSSY STONE DAIS ═══ */}
      {/* Base Layer */}
      <mesh position={[0, 0.15, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[3.6, 3.8, 0.3, 24]} />
        <meshStandardMaterial color="#3d4a5e" roughness={0.85} metalness={0.15} />
      </mesh>
      {/* Middle Stepped Layer */}
      <mesh position={[0, 0.45, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.8, 3.0, 0.3, 24]} />
        <meshStandardMaterial color="#4a5568" roughness={0.82} metalness={0.15} />
      </mesh>
      {/* Top Raised Platform */}
      <mesh position={[0, 0.75, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.0, 2.2, 0.3, 24]} />
        <meshStandardMaterial color="#556270" roughness={0.8} metalness={0.18} />
      </mesh>

      {/* Moss & Foliage Trim on Dais */}
      <mesh position={[0, 0.92, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[1.2, 2.1, 24]} />
        <meshStandardMaterial color="#2d8a4e" roughness={0.9} />
      </mesh>

      {/* ═══ 3. MAIN ANCIENT WEATHERED RUNESTONE (Arched Slab) ═══ */}
      <group position={[0, 1.0, 0]}>
        {/* Main Monolith Body */}
        <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.8, 3.6, 0.6]} />
          <meshStandardMaterial color="#2d3748" roughness={0.75} metalness={0.25} />
        </mesh>
        {/* Arched Top Dome */}
        <mesh position={[0, 3.6, 0]} rotation={[0, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.9, 0.9, 0.6, 24, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#2d3748" roughness={0.75} metalness={0.25} />
        </mesh>

        {/* Glowing Ancient Emblem / Circle at Top */}
        <mesh position={[0, 3.2, 0.32]}>
          <ringGeometry args={[0.22, 0.34, 24]} />
          <meshStandardMaterial
            ref={glowRef}
            color={primaryColor}
            emissive={primaryColor}
            emissiveIntensity={3.5}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, 3.2, 0.32]}>
          <circleGeometry args={[0.12, 16]} />
          <meshStandardMaterial color="#ffffff" emissive={primaryColor} emissiveIntensity={5.0} />
        </mesh>

        {/* Carved Glowing Runes (Horizontal Runic Lines) */}
        {[-0.6, -0.2, 0.2, 0.6, 1.0, 1.4, 1.8, 2.2].map((yOffset, i) => (
          <group key={`rune_${i}`} position={[0, yOffset + 0.4, 0.32]}>
            <mesh position={[-0.4, 0, 0]}>
              <planeGeometry args={[0.3, 0.08]} />
              <meshBasicMaterial color={primaryColor} />
            </mesh>
            <mesh position={[0, 0, 0]}>
              <planeGeometry args={[0.35, 0.08]} />
              <meshBasicMaterial color={primaryColor} />
            </mesh>
            <mesh position={[0.4, 0, 0]}>
              <planeGeometry args={[0.28, 0.08]} />
              <meshBasicMaterial color={primaryColor} />
            </mesh>
          </group>
        ))}

        {/* Localized Point Light Casting Glow on Surrounding Dais */}
        <pointLight
          ref={glyphLightRef}
          position={[0, 2.2, 0.8]}
          color={primaryColor}
          intensity={5.0}
          distance={20}
          decay={2}
        />
      </group>

      {/* ═══ 4. FLANKING RUNIC STONES ═══ */}
      {/* Left Leaning Runestone */}
      <group position={[-1.6, 0.9, 0.5]} rotation={[0.1, 0.3, 0.2]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.6, 1.8, 0.35]} />
          <meshStandardMaterial color="#4a5568" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.2, 0.19]}>
          <planeGeometry args={[0.18, 1.0]} />
          <meshBasicMaterial color={primaryColor} />
        </mesh>
      </group>

      {/* Right Small Runic Fragment */}
      <group position={[1.5, 0.9, -0.4]} rotation={[-0.15, -0.4, -0.1]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.5, 1.3, 0.3]} />
          <meshStandardMaterial color="#4a5568" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.1, 0.16]}>
          <planeGeometry args={[0.15, 0.6]} />
          <meshBasicMaterial color={primaryColor} />
        </mesh>
      </group>

      {/* ═══ 5. HOODED SCHOLAR COMPANION (Standing at Dais) ═══ */}
      <group ref={hoodedRef} position={[-2.4, 0.4, 1.0]} rotation={[0, Math.PI / 4, 0]}>
        {/* Robe Lower Body */}
        <mesh position={[0, 0.65, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.38, 1.3, 12]} />
          <meshStandardMaterial color="#2d3748" roughness={0.75} />
        </mesh>
        {/* Cloak & Torso */}
        <mesh position={[0, 1.35, 0]} castShadow>
          <boxGeometry args={[0.42, 0.55, 0.28]} />
          <meshStandardMaterial color="#4a5568" roughness={0.65} />
        </mesh>
        {/* Leather Straps & Belt */}
        <mesh position={[0, 1.1, 0]}>
          <boxGeometry args={[0.44, 0.1, 0.3]} />
          <meshStandardMaterial color="#78350f" roughness={0.9} />
        </mesh>
        {/* Hood / Cowl */}
        <mesh position={[0, 1.75, 0.05]} castShadow>
          <sphereGeometry args={[0.22, 16, 16]} />
          <meshStandardMaterial color="#2d3748" roughness={0.75} />
        </mesh>
        {/* Shadowed Face within Hood */}
        <mesh position={[0, 1.72, 0.18]}>
          <sphereGeometry args={[0.12, 12, 12]} />
          <meshStandardMaterial color="#1a2332" roughness={0.85} />
        </mesh>
        {/* Side Cloak Drapes */}
        <mesh position={[-0.24, 1.1, 0]} rotation={[0, 0, 0.1]} castShadow>
          <boxGeometry args={[0.14, 0.7, 0.2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.8} />
        </mesh>
        <mesh position={[0.24, 1.1, 0]} rotation={[0, 0, -0.1]} castShadow>
          <boxGeometry args={[0.14, 0.7, 0.2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.8} />
        </mesh>
      </group>

      {/* ═══ 6. 3D WORLD-SPACE LABELS ═══ */}
      <Text
        position={[0, 5.8, 0]}
        fontSize={0.48}
        color={primaryColor}
        anchorX="center"
        anchorY="middle"
        font="https://fonts.gstatic.com/s/cinzel/v11/8vIU7ww63mVu7gtR-TrK.woff"
      >
        {poneglyph.name}
      </Text>

      <Text
        position={[0, 5.2, 0]}
        fontSize={0.32}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        {poneglyph.deciphered ? '✓ [ANCIENT LORE DECIPHERED]' : '✦ [APPROACH TO DECIPHER WITH VANI]'}
      </Text>
    </group>
  );
}

