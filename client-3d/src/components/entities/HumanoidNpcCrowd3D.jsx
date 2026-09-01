import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { collisionManager } from '../../services/collisionManager';

const NPC_DATA = [
  { id: 'npc_1', name: 'Elder Scholar Kaito', role: 'SOLARIA_SAGE', startPos: [-6, 0, 8], color: '#f59e0b', tunicColor: '#d97706', radius: 5 },
  { id: 'npc_2', name: 'River Merchant Alya', role: 'TRADER', startPos: [4, 0, -4], color: '#38bdf8', tunicColor: '#0284c7', radius: 6 },
  { id: 'npc_3', name: 'Tempest Scout Ronan', role: 'SCOUT', startPos: [-18, 0, 14], color: '#06b6d4', tunicColor: '#0891b2', radius: 7 },
  { id: 'npc_4', name: 'Shadow Monarch Herald', role: 'SHADOW_WARRIOR', startPos: [20, 0, 18], color: '#a855f7', tunicColor: '#7c3aed', radius: 5 }
];

export function HumanoidNpcCrowd3D({ heatStars = 0 }) {
  return (
    <group>
      {NPC_DATA.map((npc) => (
        <LivingHumanoidNpc key={npc.id} npc={npc} isAlerted={heatStars > 0} />
      ))}
    </group>
  );
}

function LivingHumanoidNpc({ npc, isAlerted }) {
  const rootRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();

  useFrame((state, delta) => {
    if (!rootRef.current) return;

    const speed = isAlerted ? 1.4 : 0.6;
    const time = state.clock.elapsedTime * speed + parseInt(npc.id.slice(-1));
    const x = npc.startPos[0] + Math.sin(time) * npc.radius;
    const z = npc.startPos[2] + Math.cos(time) * npc.radius;
    const y = collisionManager.getTerrainHeight(x, z);

    rootRef.current.position.set(x, y + 0.9, z);
    rootRef.current.rotation.y = time + Math.PI / 2;

    // Register NPC physical collider
    collisionManager.registerCollider(npc.id, 'CYLINDER', x, z, 0.6);

    // Humanoid walking stride animation
    const stride = Math.sin(time * 5) * 0.6;
    if (leftLegRef.current) leftLegRef.current.rotation.x = stride;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -stride;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -stride * 0.7;
    if (rightArmRef.current) rightArmRef.current.rotation.x = stride * 0.7;
  });

  return (
    <group ref={rootRef} position={npc.startPos}>
      {/* ================= REALISTIC HUMANOID NPC RIG ================= */}
      {/* Torso & Robe/Tunic */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.28, 0.7, 10]} />
        <meshStandardMaterial color={npc.tunicColor} roughness={0.6} />
      </mesh>

      {/* Belt / Sash */}
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.26, 0.26, 0.08, 10]} />
        <meshStandardMaterial color="#78350f" roughness={0.7} />
      </mesh>

      {/* Head & Face */}
      <group position={[0, 0.95, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.18, 14, 14]} />
          <meshStandardMaterial color="#fcd34d" roughness={0.4} />
        </mesh>
        {/* Hair */}
        <mesh position={[0, 0.08, -0.04]}>
          <sphereGeometry args={[0.19, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        {/* Eyes */}
        <mesh position={[0, 0.02, 0.16]}>
          <boxGeometry args={[0.14, 0.03, 0.02]} />
          <meshStandardMaterial color={npc.color} emissive={npc.color} emissiveIntensity={1.8} />
        </mesh>
      </group>

      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.3, 0.65, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.05, 0.45, 8]} />
          <meshStandardMaterial color={npc.tunicColor} roughness={0.6} />
        </mesh>
      </group>

      {/* Right Arm */}
      <group ref={rightArmRef} position={[0.3, 0.65, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.05, 0.45, 8]} />
          <meshStandardMaterial color={npc.tunicColor} roughness={0.6} />
        </mesh>
      </group>

      {/* Left Leg & Boot */}
      <group ref={leftLegRef} position={[-0.12, 0.05, 0]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.06, 0.55, 8]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
      </group>

      {/* Right Leg & Boot */}
      <group ref={rightLegRef} position={[0.12, 0.05, 0]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.06, 0.55, 8]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
      </group>

      {/* Overhead NPC Name & Role Tag */}
      <Text
        position={[0, 1.45, 0]}
        fontSize={0.28}
        color={npc.color}
        anchorX="center"
        anchorY="middle"
      >
        {npc.name}
      </Text>
    </group>
  );
}
