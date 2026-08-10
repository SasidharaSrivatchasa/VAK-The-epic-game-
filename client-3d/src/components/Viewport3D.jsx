import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { ShrineMonument } from './ShrineMonument';

function HeroPlayer() {
  return (
    <group position={[0, -0.1, 4.2]}>
      {/* Hero Body Mesh */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <capsuleGeometry args={[0.35, 0.9, 8, 16]} />
        <meshStandardMaterial color="#475569" roughness={0.4} metalness={0.6} />
      </mesh>

      {/* Glowing Cape / Aura */}
      <mesh position={[0, 0.8, -0.2]}>
        <boxGeometry args={[0.7, 1.1, 0.1]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.8} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.65, 0]} castShadow>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
    </group>
  );
}

export function Viewport3D({ activeRune, onShrineClick }) {
  return (
    <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, zIndex: 0 }}>
      <Canvas camera={{ position: [0, 5, 10], fov: 50 }}>
        <color attach="background" args={['#050814']} />
        <fog attach="fog" args={['#050814', 12, 35]} />

        <ambientLight intensity={0.6} />
        <directionalLight position={[12, 20, 10]} intensity={1.5} color="#bae6fd" castShadow />
        <directionalLight position={[-10, 10, -10]} intensity={0.5} color="#a855f7" />

        <Stars radius={80} depth={50} count={4000} factor={4} saturation={0} fade speed={1.5} />

        {/* Ground Grid Terrain */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
          <planeGeometry args={[100, 100]} />
          <meshStandardMaterial color="#091325" roughness={0.8} metalness={0.2} />
        </mesh>

        <gridHelper args={[80, 40, '#38bdf8', '#1e293b']} position={[0, -0.49, 0]} />

        {/* 3D Shrine Monument */}
        <ShrineMonument activeRune={activeRune} onClick={onShrineClick} />

        {/* 3D Hero Character */}
        <HeroPlayer />

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          maxPolarAngle={Math.PI / 2 - 0.02}
          minDistance={4}
          maxDistance={22}
          target={[0, 2, 0]}
        />
      </Canvas>
    </div>
  );
}
