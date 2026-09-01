import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const AGENT_DATA = [
  { id: 1, name: 'Narayani Sena Sentinel #1', kingdom: 'SOLARIA', basePos: [-8, 0, 4], color: '#f59e0b', radius: 6 },
  { id: 2, name: 'Solar High Priest Scholar', kingdom: 'SOLARIA', basePos: [6, 0, -6], color: '#fbbf24', radius: 4 },
  { id: 3, name: 'Storm Abyss Inquisitor', kingdom: 'TEMPEST', basePos: [-24, 0, 12], color: '#06b6d4', radius: 8 },
  { id: 4, name: 'Shadow Monarch Wraith Guard', kingdom: 'SHADOW', basePos: [24, 0, 16], color: '#a855f7', radius: 6 }
];

export function StreetAgents3D({ heatStars = 0 }) {
  return (
    <group>
      {AGENT_DATA.map((agent) => (
        <HumanoidSentinel key={agent.id} agent={agent} isAlerted={heatStars > 0} />
      ))}
    </group>
  );
}

function HumanoidSentinel({ agent, isAlerted }) {
  const rootRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const spearRef = useRef();

  useFrame((state, delta) => {
    if (!rootRef.current) return;

    const speedMult = isAlerted ? 1.8 : 0.7;
    const time = state.clock.elapsedTime * speedMult;
    const x = agent.basePos[0] + Math.sin(time + agent.id) * agent.radius;
    const z = agent.basePos[2] + Math.cos(time + agent.id) * agent.radius;

    rootRef.current.position.x = x;
    rootRef.current.position.z = z;
    rootRef.current.rotation.y = time + Math.PI / 2;

    // Striding leg animation
    const stride = Math.sin(time * 6) * 0.6;
    if (leftLegRef.current) leftLegRef.current.rotation.x = stride;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -stride;

    // Spear vertical bobbing
    if (spearRef.current) {
      spearRef.current.position.y = 0.9 + Math.abs(Math.sin(time * 6)) * 0.05;
    }
  });

  const armorColor = isAlerted ? '#ef4444' : agent.color;

  return (
    <group ref={rootRef} position={agent.basePos}>
      {/* ================= HUMANOID ARMORED GUARD RIG ================= */}
      <group position={[0, 0.9, 0]}>
        {/* Armored Torso */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.5, 0.6, 0.28]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.8} />
        </mesh>

        {/* Chest Faction Inscription */}
        <mesh position={[0, 0.08, 0.15]}>
          <octahedronGeometry args={[0.07]} />
          <meshStandardMaterial color={armorColor} emissive={armorColor} emissiveIntensity={2.5} />
        </mesh>

        {/* Armored Pauldrons */}
        <mesh position={[0.34, 0.26, 0]}>
          <boxGeometry args={[0.18, 0.16, 0.22]} />
          <meshStandardMaterial color={armorColor} roughness={0.2} metalness={0.9} />
        </mesh>
        <mesh position={[-0.34, 0.26, 0]}>
          <boxGeometry args={[0.18, 0.16, 0.22]} />
          <meshStandardMaterial color={armorColor} roughness={0.2} metalness={0.9} />
        </mesh>

        {/* Head & Armored Helmet with Glowing Visor */}
        <group position={[0, 0.44, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.26, 0.28, 0.26]} />
            <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.9} />
          </mesh>
          <mesh position={[0, 0.02, 0.14]}>
            <boxGeometry args={[0.2, 0.05, 0.02]} />
            <meshStandardMaterial color={armorColor} emissive={armorColor} emissiveIntensity={3.5} />
          </mesh>
        </group>

        {/* Energy Round Shield (Left Arm) */}
        <group position={[-0.38, 0.05, 0.1]}>
          <mesh rotation={[0, -Math.PI / 2, 0]}>
            <cylinderGeometry args={[0.32, 0.32, 0.04, 16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.9} />
          </mesh>
          <mesh position={[-0.03, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <ringGeometry args={[0.15, 0.28, 16]} />
            <meshBasicMaterial color={armorColor} side={THREE.DoubleSide} />
          </mesh>
        </group>

        {/* Runic Sound Spear (Right Arm) */}
        <group ref={spearRef} position={[0.38, 0.1, 0.1]}>
          {/* Spear Shaft */}
          <mesh>
            <cylinderGeometry args={[0.025, 0.025, 1.9, 8]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.8} />
          </mesh>
          {/* Glowing Spear Tip */}
          <mesh position={[0, 1.05, 0]}>
            <coneGeometry args={[0.08, 0.35, 6]} />
            <meshStandardMaterial color={armorColor} emissive={armorColor} emissiveIntensity={3.0} />
          </mesh>
        </group>
      </group>

      {/* Armored Legs */}
      <group ref={leftLegRef} position={[-0.14, 0.5, 0]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.07, 0.55, 8]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
      </group>

      <group ref={rightLegRef} position={[0.14, 0.5, 0]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.07, 0.55, 8]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
      </group>

      {/* Overhead Status Tag */}
      <Text
        position={[0, 2.3, 0]}
        fontSize={0.34}
        color={armorColor}
        anchorX="center"
        anchorY="middle"
      >
        {isAlerted ? `⚠️ [INQUISITOR PURSUIT] ${agent.name}` : agent.name}
      </Text>
    </group>
  );
}
