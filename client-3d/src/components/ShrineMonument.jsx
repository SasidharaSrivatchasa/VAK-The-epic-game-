import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial } from '@react-three/drei';

export function ShrineMonument({ activeRune, onClick }) {
  const crystalRef = useRef();
  const ringRef = useRef();
  const outerRingRef = useRef();

  useFrame((state, delta) => {
    if (crystalRef.current) {
      crystalRef.current.rotation.y += delta * 0.8;
      crystalRef.current.rotation.x += delta * 0.3;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.6;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.x += delta * 0.4;
      outerRingRef.current.rotation.y += delta * 0.2;
    }
  });

  return (
    <group position={[0, -0.5, 0]} onClick={onClick} style={{ cursor: 'pointer' }}>
      {/* Ancient Shrine Stone Base Pedestal */}
      <mesh position={[0, 0.4, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.8, 3.5, 0.8, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} metalness={0.3} />
      </mesh>

      <mesh position={[0, 1.1, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.0, 2.5, 0.6, 8]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} metalness={0.4} />
      </mesh>

      {/* Ancient Obelisk Pillars around Shrine */}
      {[0, 1, 2, 3].map((i) => {
        const angle = (i * Math.PI) / 2;
        const radius = 3.8;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        return (
          <group key={i} position={[x, 1.8, z]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.6, 3.2, 0.6]} />
              <meshStandardMaterial color="#1e1b4b" roughness={0.5} metalness={0.5} />
            </mesh>
            {/* Glowing Runes on Pillars */}
            <mesh position={[0, 0.8, 0.31]}>
              <planeGeometry args={[0.3, 0.8]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
          </group>
        );
      })}

      {/* Floating Glowing Rune Core (Crystal) */}
      <Float speed={2.5} rotationIntensity={0.6} floatIntensity={1.2}>
        <mesh ref={crystalRef} position={[0, 3.5, 0]} castShadow>
          <octahedronGeometry args={[1.2, 0]} />
          <MeshDistortMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={2.0}
            distort={0.25}
            speed={3}
            roughness={0.1}
            metalness={0.9}
          />
        </mesh>
      </Float>

      {/* Inner Rotating Gold Rune Ring */}
      <group ref={ringRef} position={[0, 3.5, 0]} rotation={[Math.PI / 3, 0, 0]}>
        <mesh>
          <torusGeometry args={[2.0, 0.06, 16, 64]} />
          <meshStandardMaterial color="#f6ad55" emissive="#d97706" emissiveIntensity={2.5} />
        </mesh>
      </group>

      {/* Outer Cyan Energy Ring */}
      <group ref={outerRingRef} position={[0, 3.5, 0]}>
        <mesh>
          <torusGeometry args={[2.6, 0.04, 16, 64]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={2} />
        </mesh>
      </group>

      {/* Dynamic Point Light Sources */}
      <pointLight position={[0, 3.5, 0]} color="#38bdf8" intensity={6} distance={12} />
      <pointLight position={[0, 1.0, 0]} color="#f6ad55" intensity={3} distance={8} />
    </group>
  );
}
