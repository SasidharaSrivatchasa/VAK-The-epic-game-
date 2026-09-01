import React, { useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/* ═══════════════════════════════════════════════════════════════
   CINEMATIC HERO & FAIRY COMPANION (Reference Image Match)
   Features:
     - Ornate dark steel plate armor with embossed gold filigree trim
     - Dual-Element Magic Staff (Cyan core + leaping orange fire flame)
     - Animated VANI Oracle Fairy Companion with fluttering translucent wings
     - Flowing deep blue cape & sheathed broadsword with blue pommel gem
   ═══════════════════════════════════════════════════════════════ */

const ARMOR_DARK = '#2d3748';     // Visible dark steel plate (catches light)
const GOLD_TRIM = '#d4af37';      // Royal gold embossed filigree
const LEATHER_BROWN = '#6b3410';  // Belt & leather straps (warmer, visible)
const CAPE_NAVY = '#1a2550';      // Flowing visible navy cloak
const FLAME_CYAN = '#00f7ff';     // Inner magical blue flame
const FLAME_ORANGE = '#ff7700';   // Outer roaring orange flame
const SKIN_TONE = '#e8be96';      // Warmer, visible skin

export function CinematicHeroPlayer3D({ isAttacking, lastAttackType, activeVehicle }) {
  const rootRef = useRef();
  const spineRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const capeRef = useRef();
  const flameCyanRef = useRef();
  const flameOrangeRef = useRef();
  const fairyRef = useRef();
  const fairyLeftWingRef = useRef();
  const fairyRightWingRef = useRef();

  const { camera } = useThree();

  const [position, setPosition] = useState(new THREE.Vector3(0, 5, 0));
  const velocity = useRef(new THREE.Vector3(0, 0, 0));
  const isMoving = useRef(false);
  const runTime = useRef(0);

  // Physics constants
  const MOVEMENT_SPEED = 14.0;
  const GRAVITY = 35.0;
  const JUMP_FORCE = 12.0;

  const keys = useRef({ w: false, a: false, s: false, d: false, space: false });

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activeVehicle) return;
      const k = e.key.toLowerCase();
      if (k === 'w') keys.current.w = true;
      if (k === 'a') keys.current.a = true;
      if (k === 's') keys.current.s = true;
      if (k === 'd') keys.current.d = true;
      if (k === ' ' && Math.abs(velocity.current.y) < 0.1) {
        velocity.current.y = JUMP_FORCE;
      }
    };
    const handleKeyUp = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'w') keys.current.w = false;
      if (k === 'a') keys.current.a = false;
      if (k === 's') keys.current.s = false;
      if (k === 'd') keys.current.d = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [position, activeVehicle]);

  useEffect(() => {
    if (activeVehicle) {
      setPosition(new THREE.Vector3(1000, 1000, 1000));
    } else {
      setPosition(new THREE.Vector3(0, 5, 0));
    }
  }, [activeVehicle]);

  const getTerrainHeight = (x, z) => {
    let h = (Math.sin(x * 0.02) * Math.cos(z * 0.025) * 15.0)
          + (-Math.abs(Math.sin(x * 0.05 + 1.2) * Math.cos(z * 0.06 + 0.5)) * 8.0)
          + (Math.sin(x * 0.15 + 3.0) * Math.cos(z * 0.12 + 1.5) * 2.0)
          + (Math.sin(x * 0.4) * Math.cos(z * 0.4) * 0.5);
    const dist = Math.sqrt(x * x + z * z);
    const clear = Math.max(0, 1.0 - dist / 40.0);
    return THREE.MathUtils.lerp(h, (Math.sin(x * 0.1) * 0.5 - 2.0), Math.pow(clear, 1.5));
  };

  useFrame((state, delta) => {
    if (activeVehicle) return;
    const t = state.clock.elapsedTime;

    // Movement relative to camera
    let moveZ = 0;
    let moveX = 0;
    if (keys.current.w) moveZ -= 1;
    if (keys.current.s) moveZ += 1;
    if (keys.current.a) moveX -= 1;
    if (keys.current.d) moveX += 1;

    isMoving.current = moveZ !== 0 || moveX !== 0;

    if (isMoving.current) {
      runTime.current += delta * 15;
      const camEuler = new THREE.Euler(0, camera.rotation.y, 0, 'YXZ');
      const inputVector = new THREE.Vector3(moveX, 0, moveZ).normalize();
      inputVector.applyEuler(camEuler);

      velocity.current.x = inputVector.x * MOVEMENT_SPEED;
      velocity.current.z = inputVector.z * MOVEMENT_SPEED;

      const targetAngle = Math.atan2(inputVector.x, inputVector.z);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetAngle, 0.2);
    } else {
      velocity.current.x *= 0.8;
      velocity.current.z *= 0.8;
    }

    // Gravity & Terrain Collision
    velocity.current.y -= GRAVITY * delta;
    const nextPos = position.clone().add(velocity.current.clone().multiplyScalar(delta));
    const floorH = getTerrainHeight(nextPos.x, nextPos.z) + 0.1;

    if (nextPos.y <= floorH) {
      nextPos.y = floorH;
      velocity.current.y = 0;
    }

    setPosition(nextPos);
    if (rootRef.current) {
      rootRef.current.position.copy(nextPos);
    }

    // Flame Flicker Animation
    if (flameCyanRef.current) {
      const fScale = 1.0 + Math.sin(t * 12.0) * 0.15;
      flameCyanRef.current.scale.set(fScale, fScale * 1.2, fScale);
    }
    if (flameOrangeRef.current) {
      const oScale = 1.0 + Math.cos(t * 14.0) * 0.2;
      flameOrangeRef.current.scale.set(oScale, oScale * 1.3, oScale);
      flameOrangeRef.current.rotation.y += delta * 3.0;
    }

    // Fairy Companion Flutter & Float Animation
    if (fairyRef.current) {
      fairyRef.current.position.y = 2.2 + Math.sin(t * 3.0) * 0.12;
      fairyRef.current.position.x = 0.8 + Math.cos(t * 2.0) * 0.08;
      fairyRef.current.position.z = 0.3 + Math.sin(t * 2.5) * 0.08;

      const wingFlap = Math.sin(t * 28.0) * 0.7;
      if (fairyLeftWingRef.current) fairyLeftWingRef.current.rotation.y = wingFlap;
      if (fairyRightWingRef.current) fairyRightWingRef.current.rotation.y = -wingFlap;
    }

    // Character Locomotion Animation
    const stride = isMoving.current ? 0.75 : 0.05;
    const animT = isMoving.current ? runTime.current : t * 2;

    if (isMoving.current) {
      spineRef.current.position.y = 1.1 + Math.abs(Math.sin(animT)) * 0.1;
      leftArmRef.current.rotation.x = Math.sin(animT) * stride;
      rightArmRef.current.rotation.x = -Math.sin(animT) * stride - 0.4;
      leftLegRef.current.rotation.x = -Math.sin(animT) * stride;
      rightLegRef.current.rotation.x = Math.sin(animT) * stride;
      capeRef.current.rotation.x = 0.4 + Math.sin(animT * 0.5) * 0.25;
    } else {
      spineRef.current.position.y = 1.1;
      spineRef.current.rotation.x = Math.sin(t * 1.8) * 0.02;
      leftArmRef.current.rotation.x = 0.1;
      rightArmRef.current.rotation.x = -0.15;
      leftLegRef.current.rotation.x = 0;
      rightLegRef.current.rotation.x = 0;
      capeRef.current.rotation.x = 0.1 + Math.sin(t * 1.5) * 0.05;
    }

    // Over-the-shoulder Cinematic Camera Follow
    const idealOffset = new THREE.Vector3(0.6, 2.4, 4.8).applyQuaternion(rootRef.current.quaternion);
    idealOffset.add(position);
    const idealLookat = new THREE.Vector3(0, 1.6, -6).applyQuaternion(rootRef.current.quaternion);
    idealLookat.add(position);

    camera.position.lerp(idealOffset, 0.1);
    camera.lookAt(idealLookat);
  });

  if (activeVehicle) return null;

  return (
    <group ref={rootRef}>
      {/* ═══ VANI ORACLE (FAIRY COMPANION) ═══ */}
      <group ref={fairyRef} position={[0.8, 2.2, 0.3]}>
        {/* Fairy Body — brighter, larger glow */}
        <mesh>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color="#ffffff" emissive={FLAME_CYAN} emissiveIntensity={5.0} />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshStandardMaterial color="#ffffff" emissive={FLAME_CYAN} emissiveIntensity={4.0} />
        </mesh>

        <group ref={fairyLeftWingRef} position={[-0.04, 0.02, -0.02]}>
          <mesh position={[-0.14, 0.08, 0]} rotation={[0, 0, 0.4]}>
            <planeGeometry args={[0.22, 0.12]} />
            <meshStandardMaterial color={FLAME_CYAN} transparent opacity={0.7} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[-0.1, -0.06, 0]} rotation={[0, 0, -0.3]}>
            <planeGeometry args={[0.16, 0.08]} />
            <meshStandardMaterial color={FLAME_CYAN} transparent opacity={0.6} side={THREE.DoubleSide} />
          </mesh>
        </group>

        <group ref={fairyRightWingRef} position={[0.04, 0.02, -0.02]}>
          <mesh position={[0.14, 0.08, 0]} rotation={[0, 0, -0.4]}>
            <planeGeometry args={[0.22, 0.12]} />
            <meshStandardMaterial color={FLAME_CYAN} transparent opacity={0.7} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.1, -0.06, 0]} rotation={[0, 0, 0.3]}>
            <planeGeometry args={[0.16, 0.08]} />
            <meshStandardMaterial color={FLAME_CYAN} transparent opacity={0.6} side={THREE.DoubleSide} />
          </mesh>
        </group>

        <pointLight color={FLAME_CYAN} intensity={4.0} distance={12} decay={2} />
      </group>

      {/* ═══ HERO CHARACTER MESH ═══ */}
      <group ref={spineRef} position={[0, 1.1, 0]}>
        <mesh position={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[0.62, 0.72, 0.42]} />
          <meshStandardMaterial color={ARMOR_DARK} metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.45, 0.22]}>
          <ringGeometry args={[0.06, 0.12, 16]} />
          <meshStandardMaterial color={GOLD_TRIM} emissive={GOLD_TRIM} emissiveIntensity={0.3} metalness={0.95} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.05, 0.22]}>
          <boxGeometry args={[0.55, 0.06, 0.02]} />
          <meshStandardMaterial color={GOLD_TRIM} emissive={GOLD_TRIM} emissiveIntensity={0.3} metalness={0.95} roughness={0.15} />
        </mesh>

        <group position={[0.42, 0.65, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.24, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={ARMOR_DARK} metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.02, 0]}>
            <ringGeometry args={[0.2, 0.24, 16]} />
            <meshStandardMaterial color={GOLD_TRIM} emissive={GOLD_TRIM} emissiveIntensity={0.25} metalness={0.95} roughness={0.15} side={THREE.DoubleSide} />
          </mesh>
        </group>
        <group position={[-0.42, 0.65, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.24, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={ARMOR_DARK} metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.02, 0]}>
            <ringGeometry args={[0.2, 0.24, 16]} />
            <meshStandardMaterial color={GOLD_TRIM} emissive={GOLD_TRIM} emissiveIntensity={0.25} metalness={0.95} roughness={0.15} side={THREE.DoubleSide} />
          </mesh>
        </group>

        <mesh position={[0, 0.86, 0]} castShadow>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial color={SKIN_TONE} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.96, -0.04]} castShadow>
          <boxGeometry args={[0.42, 0.22, 0.42]} />
          <meshStandardMaterial color="#090d16" roughness={0.9} />
        </mesh>
        <mesh position={[-0.12, 0.98, 0.12]} rotation={[0.2, 0, 0.3]} castShadow>
          <coneGeometry args={[0.08, 0.22, 5]} />
          <meshStandardMaterial color="#090d16" roughness={0.9} />
        </mesh>

        <mesh ref={capeRef} position={[0, 0.62, 0.24]} castShadow>
          <planeGeometry args={[0.7, 1.3, 8, 8]} />
          <meshStandardMaterial color={CAPE_NAVY} roughness={0.85} side={THREE.DoubleSide} />
        </mesh>

        <group position={[-0.15, 0.35, 0.28]} rotation={[0, 0, -Math.PI / 5]}>
          <mesh castShadow>
            <boxGeometry args={[0.1, 1.2, 0.05]} />
            <meshStandardMaterial color={ARMOR_DARK} metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[0.32, 0.06, 0.08]} />
            <meshStandardMaterial color={GOLD_TRIM} metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <octahedronGeometry args={[0.06, 0]} />
            <meshStandardMaterial color={FLAME_CYAN} emissive={FLAME_CYAN} emissiveIntensity={2.5} />
          </mesh>
        </group>

        <group ref={rightArmRef} position={[0.42, 0.6, 0]}>
          <mesh position={[0, -0.3, 0]} castShadow>
            <boxGeometry args={[0.18, 0.58, 0.18]} />
            <meshStandardMaterial color={ARMOR_DARK} metalness={0.75} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.55, 0]}>
            <boxGeometry args={[0.2, 0.1, 0.2]} />
            <meshStandardMaterial color={GOLD_TRIM} metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0, -0.65, 0]} castShadow>
            <boxGeometry args={[0.16, 0.18, 0.16]} />
            <meshStandardMaterial color={LEATHER_BROWN} roughness={0.8} />
          </mesh>

          <group position={[0, -0.7, 0.45]} rotation={[Math.PI / 2.2, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.035, 0.045, 2.4, 8]} />
              <meshStandardMaterial color="#271c14" roughness={0.7} />
            </mesh>
            <mesh position={[0, 1.2, 0]}>
              <torusGeometry args={[0.16, 0.03, 12, 24]} />
              <meshStandardMaterial color={GOLD_TRIM} metalness={0.95} roughness={0.15} />
            </mesh>
            <mesh ref={flameCyanRef} position={[0, 1.25, 0]}>
              <dodecahedronGeometry args={[0.16, 1]} />
              <meshStandardMaterial color="#ffffff" emissive={FLAME_CYAN} emissiveIntensity={3.5} />
            </mesh>
            <mesh ref={flameOrangeRef} position={[0, 1.35, 0]}>
              <coneGeometry args={[0.22, 0.45, 7]} />
              <meshStandardMaterial
                color={FLAME_ORANGE}
                emissive={FLAME_ORANGE}
                emissiveIntensity={2.5}
                transparent
                opacity={0.85}
              />
            </mesh>
            <pointLight position={[0, 1.3, 0]} color={FLAME_CYAN} intensity={5.0} distance={25} decay={2} />
            <pointLight position={[0, 1.5, 0]} color={FLAME_ORANGE} intensity={4.0} distance={20} decay={2} />
          </group>
        </group>

        <group ref={leftArmRef} position={[-0.42, 0.6, 0]}>
          <mesh position={[0, -0.3, 0]} castShadow>
            <boxGeometry args={[0.18, 0.58, 0.18]} />
            <meshStandardMaterial color={ARMOR_DARK} metalness={0.75} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.55, 0]}>
            <boxGeometry args={[0.2, 0.1, 0.2]} />
            <meshStandardMaterial color={GOLD_TRIM} metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0, -0.65, 0]} castShadow>
            <boxGeometry args={[0.16, 0.18, 0.16]} />
            <meshStandardMaterial color={LEATHER_BROWN} roughness={0.8} />
          </mesh>
        </group>
      </group>

      <group position={[0, 1.1, 0]}>
        <group ref={leftLegRef} position={[-0.2, -0.05, 0]}>
          <mesh position={[0, -0.4, 0]} castShadow>
            <boxGeometry args={[0.22, 0.8, 0.22]} />
            <meshStandardMaterial color={ARMOR_DARK} metalness={0.75} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.35, 0.12]}>
            <boxGeometry args={[0.18, 0.35, 0.02]} />
            <meshStandardMaterial color={GOLD_TRIM} metalness={0.95} roughness={0.15} />
          </mesh>
        </group>
        <group ref={rightLegRef} position={[0.2, -0.05, 0]}>
          <mesh position={[0, -0.4, 0]} castShadow>
            <boxGeometry args={[0.22, 0.8, 0.22]} />
            <meshStandardMaterial color={ARMOR_DARK} metalness={0.75} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.35, 0.12]}>
            <boxGeometry args={[0.18, 0.35, 0.02]} />
            <meshStandardMaterial color={GOLD_TRIM} metalness={0.95} roughness={0.15} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
