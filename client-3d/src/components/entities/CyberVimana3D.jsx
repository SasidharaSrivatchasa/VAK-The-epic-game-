import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { gameState } from '../../services/gameState';

export function CyberVimana3D({ position = [8, 0, 6], isHijacked = false }) {
  const vimanaRef = useRef();
  const ringRef = useRef();
  const thrusterRef = useRef();

  useFrame((state, delta) => {
    if (vimanaRef.current) {
      vimanaRef.current.position.y = 1.0 + Math.sin(state.clock.elapsedTime * 2.5) * 0.28;
      vimanaRef.current.rotation.y += delta * 0.35;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 2.5;
    }
    if (thrusterRef.current) {
      thrusterRef.current.material.emissiveIntensity = 2.0 + Math.sin(state.clock.elapsedTime * 6) * 1.0;
    }
  });

  const handleHijack = (e) => {
    e.stopPropagation();
    gameState.toggleVehicle('CYBER_VIMANA');
  };

  if (isHijacked) return null;

  return (
    <group position={position} onClick={handleHijack}>
      <group ref={vimanaRef}>
        {/* Sleek Aerodynamic Fuselage */}
        <mesh castShadow>
          <coneGeometry args={[1.8, 2.4, 8]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.9} />
        </mesh>

        {/* Golden Solar Swept Wings */}
        <mesh position={[1.4, 0, 0]} rotation={[0, -Math.PI / 6, 0]} castShadow>
          <boxGeometry args={[1.8, 0.08, 0.8]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.2} metalness={0.8} />
        </mesh>
        <mesh position={[-1.4, 0, 0]} rotation={[0, Math.PI / 6, 0]} castShadow>
          <boxGeometry args={[1.8, 0.08, 0.8]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.2} metalness={0.8} />
        </mesh>

        {/* Cockpit Canopy */}
        <mesh position={[0, 0.35, 0.2]}>
          <sphereGeometry args={[0.55, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.1} metalness={0.95} emissive="#0284c7" emissiveIntensity={1.5} />
        </mesh>

        {/* Anti-Gravity Energy Propulsion Rings */}
        <group ref={ringRef} position={[0, -0.3, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.0, 0.09, 16, 32]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        </group>

        {/* Plasma Thruster Core */}
        <mesh ref={thrusterRef} position={[0, 0, -1.2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.1, 0.4, 12]} />
          <meshStandardMaterial color="#38bdf8" emissive="#00f0ff" emissiveIntensity={3.0} />
        </mesh>

        {/* 3D Prompt Label */}
        <Text
          position={[0, 2.2, 0]}
          fontSize={0.42}
          color="#38bdf8"
          anchorX="center"
          anchorY="middle"
        >
          ✦ [F] COMMANDEER CYBER-VIMANA AIRCRAFT
        </Text>
      </group>
    </group>
  );
}
