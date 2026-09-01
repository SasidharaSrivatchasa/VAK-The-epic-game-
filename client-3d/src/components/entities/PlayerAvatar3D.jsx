import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { gameState } from '../../services/gameState';

export function PlayerAvatar3D({ activeSkin, isAttacking, lastAttackType, activeVehicle }) {
  const rootGroup = useRef();
  
  // Limbs and Joint References for Real Humanoid Animation
  const torsoRef = useRef();
  const headRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const swordRef = useRef();
  const capeRef = useRef();
  const eyesRef = useRef();
  const attackVfxRef = useRef();

  const { camera } = useThree();

  const [keys, setKeys] = useState({
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false,
    jump: false
  });

  const positionRef = useRef(new THREE.Vector3(0, 0.9, 8));
  const velocityRef = useRef(new THREE.Vector3(0, 0, 0));
  const rotationRef = useRef(0);
  const isGroundedRef = useRef(true);
  const animTimeRef = useRef(0);
  const attackProgressRef = useRef(0);

  // Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT') return;
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          setKeys((k) => ({ ...k, forward: true }));
          break;
        case 'KeyS':
        case 'ArrowDown':
          setKeys((k) => ({ ...k, backward: true }));
          break;
        case 'KeyA':
        case 'ArrowLeft':
          setKeys((k) => ({ ...k, left: true }));
          break;
        case 'KeyD':
        case 'ArrowRight':
          setKeys((k) => ({ ...k, right: true }));
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          setKeys((k) => ({ ...k, sprint: true }));
          break;
        case 'Space':
          if (isGroundedRef.current) {
            velocityRef.current.y = 8.5;
            isGroundedRef.current = false;
          }
          break;
        case 'KeyJ':
          gameState.triggerAttack('LIGHT');
          attackProgressRef.current = 1.0;
          break;
        case 'KeyK':
          gameState.triggerAttack('VAK_BLAST');
          attackProgressRef.current = 1.0;
          break;
        case 'KeyF':
          gameState.toggleVehicle('CYBER_VIMANA');
          break;
        default:
          break;
      }
    };

    const handleKeyUp = (e) => {
      if (e.target.tagName === 'INPUT') return;
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          setKeys((k) => ({ ...k, forward: false }));
          break;
        case 'KeyS':
        case 'ArrowDown':
          setKeys((k) => ({ ...k, backward: false }));
          break;
        case 'KeyA':
        case 'ArrowLeft':
          setKeys((k) => ({ ...k, left: false }));
          break;
        case 'KeyD':
        case 'ArrowRight':
          setKeys((k) => ({ ...k, right: false }));
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          setKeys((k) => ({ ...k, sprint: false }));
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Main Animation & Physics Frame Loop
  useFrame((state, delta) => {
    if (!rootGroup.current) return;

    const isMoving = keys.forward || keys.backward || keys.left || keys.right;
    const baseSpeed = activeVehicle ? 20.0 : (keys.sprint ? 9.5 : 5.0);
    const moveDir = new THREE.Vector3(0, 0, 0);

    if (keys.forward) moveDir.z -= 1;
    if (keys.backward) moveDir.z += 1;
    if (keys.left) moveDir.x -= 1;
    if (keys.right) moveDir.x += 1;

    if (moveDir.lengthSq() > 0) {
      moveDir.normalize();

      // Camera-relative navigation angle
      const cameraAngle = Math.atan2(camera.position.x - positionRef.current.x, camera.position.z - positionRef.current.z);
      const angle = Math.atan2(moveDir.x, moveDir.z) + cameraAngle + Math.PI;

      rotationRef.current = THREE.MathUtils.lerp(rotationRef.current, angle, 0.25);
      
      const speed = baseSpeed * delta;
      positionRef.current.x += Math.sin(angle) * speed;
      positionRef.current.z += Math.cos(angle) * speed;
      animTimeRef.current += delta * (keys.sprint ? 14 : 9);
    } else {
      animTimeRef.current += delta * 2; // Idle breathing rhythm
    }

    // Gravity & Ground Physics
    if (!activeVehicle) {
      if (!isGroundedRef.current) {
        velocityRef.current.y -= 24 * delta;
        positionRef.current.y += velocityRef.current.y * delta;
        if (positionRef.current.y <= 0.9) {
          positionRef.current.y = 0.9;
          velocityRef.current.y = 0;
          isGroundedRef.current = true;
        }
      }
    } else {
      positionRef.current.y = THREE.MathUtils.lerp(positionRef.current.y, 3.2 + Math.sin(state.clock.elapsedTime * 3) * 0.4, 0.1);
    }

    // Apply Position and Rotation to Character
    rootGroup.current.position.copy(positionRef.current);
    rootGroup.current.rotation.y = rotationRef.current;

    // Synchronize Mini-Map Radar
    gameState.setPlayerPosition([positionRef.current.x, positionRef.current.y, positionRef.current.z]);

    // Camera Third-Person Follow System (GTA Over-the-Shoulder Tracking)
    const targetCamX = positionRef.current.x + Math.sin(rotationRef.current + Math.PI) * 7.5;
    const targetCamZ = positionRef.current.z + Math.cos(rotationRef.current + Math.PI) * 7.5;
    const targetCamY = positionRef.current.y + 4.2;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.08);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.08);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.08);
    camera.lookAt(positionRef.current.x, positionRef.current.y + 1.2, positionRef.current.z);

    // ================= SKELETAL HUMANOID PROCEDURAL ANIMATIONS =================
    const t = animTimeRef.current;

    if (attackProgressRef.current > 0) {
      // Dynamic Attack Swing
      attackProgressRef.current = Math.max(0, attackProgressRef.current - delta * 3.5);
      const swing = Math.sin(attackProgressRef.current * Math.PI);
      
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = -Math.PI / 2 + swing * 2.2;
        rightArmRef.current.rotation.z = -swing * 1.5;
      }
      if (torsoRef.current) torsoRef.current.rotation.y = swing * 0.6;
    } else if (isMoving) {
      // Realistic Striding Leg & Arm Counter-Swings
      const legStride = Math.sin(t) * 0.75;
      const armSwing = Math.sin(t) * 0.65;

      if (leftLegRef.current) leftLegRef.current.rotation.x = legStride;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -legStride;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -armSwing;
      if (rightArmRef.current) rightArmRef.current.rotation.x = armSwing;

      // Vertical Torso Bobbing & Cape Sway
      if (torsoRef.current) torsoRef.current.position.y = 0.9 + Math.abs(Math.sin(t * 2)) * 0.08;
      if (capeRef.current) {
        capeRef.current.rotation.x = 0.45 + (keys.sprint ? 0.4 : 0.2) + Math.sin(t * 2) * 0.15;
      }
    } else {
      // Idle Breathing & Neutral Pose
      const breath = Math.sin(t) * 0.03;
      if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
      if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
      if (leftArmRef.current) leftArmRef.current.rotation.x = breath;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -breath;
      if (torsoRef.current) torsoRef.current.position.y = 0.9 + breath;
      if (capeRef.current) capeRef.current.rotation.x = 0.15 + breath;
    }

    // Solo Leveling Glowing Monarch Eye Pulse
    if (eyesRef.current) {
      eyesRef.current.material.emissiveIntensity = 2.5 + Math.sin(state.clock.elapsedTime * 6) * 1.2;
    }

    // Slash VFX Rotation
    if (attackVfxRef.current && isAttacking) {
      attackVfxRef.current.rotation.z += delta * 20;
    }
  });

  const skin = activeSkin || {
    primaryColor: '#38bdf8',
    auraColor: '#7dd3fc',
    capeColor: '#0369a1'
  };

  return (
    <group ref={rootGroup} position={[0, 0.9, 8]}>
      {/* Thunder / Solar Sprint Particles */}
      {keys.sprint && (
        <Sparkles count={40} scale={[1.8, 2.5, 1.8]} size={4} speed={2} color={skin.auraColor} opacity={0.85} />
      )}

      {/* ================= REALISTIC HUMANOID ANATOMICAL RIG ================= */}
      <group ref={torsoRef} position={[0, 0.9, 0]}>
        
        {/* Chest Armor & Torso */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.55, 0.65, 0.3]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.8} />
        </mesh>

        {/* Emissive Solar / Sound Core on Chest */}
        <mesh position={[0, 0.1, 0.16]}>
          <octahedronGeometry args={[0.09]} />
          <meshStandardMaterial color={skin.auraColor} emissive={skin.auraColor} emissiveIntensity={3.5} />
        </mesh>

        {/* Armored Shoulder Pauldrons */}
        <mesh position={[0.36, 0.3, 0]} castShadow>
          <boxGeometry args={[0.2, 0.18, 0.24]} />
          <meshStandardMaterial color={skin.primaryColor} roughness={0.2} metalness={0.9} />
        </mesh>
        <mesh position={[-0.36, 0.3, 0]} castShadow>
          <boxGeometry args={[0.2, 0.18, 0.24]} />
          <meshStandardMaterial color={skin.primaryColor} roughness={0.2} metalness={0.9} />
        </mesh>

        {/* Waist Belt & Scabbard */}
        <mesh position={[0, -0.32, 0]}>
          <boxGeometry args={[0.52, 0.08, 0.32]} />
          <meshStandardMaterial color="#b45309" roughness={0.6} />
        </mesh>
        <mesh position={[-0.32, -0.25, 0]} rotation={[0, 0, -Math.PI / 6]}>
          <boxGeometry args={[0.06, 0.7, 0.06]} />
          <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.8} />
        </mesh>

        {/* Flowing Cloth Cape */}
        <group ref={capeRef} position={[0, 0.28, -0.16]}>
          <mesh position={[0, -0.6, 0]} castShadow>
            <boxGeometry args={[0.65, 1.25, 0.04]} />
            <meshStandardMaterial
              color={skin.capeColor}
              roughness={0.5}
              metalness={0.3}
              emissive={skin.auraColor}
              emissiveIntensity={0.3}
            />
          </mesh>
        </group>

        {/* Neck & Detailed Anime/Human Head */}
        <group ref={headRef} position={[0, 0.45, 0]}>
          {/* Neck */}
          <mesh position={[0, -0.06, 0]}>
            <cylinderGeometry args={[0.08, 0.1, 0.12, 12]} />
            <meshStandardMaterial color="#fcd34d" roughness={0.4} />
          </mesh>

          {/* Head & Face */}
          <mesh position={[0, 0.12, 0]} castShadow>
            <boxGeometry args={[0.3, 0.32, 0.3]} />
            <meshStandardMaterial color="#fef08a" roughness={0.4} />
          </mesh>

          {/* Sculpted Anime Hair Locks */}
          <mesh position={[0, 0.26, -0.02]} castShadow>
            <coneGeometry args={[0.24, 0.3, 5]} rotation={[0.2, 0, 0]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} />
          </mesh>
          <mesh position={[0.12, 0.22, 0.08]}>
            <coneGeometry args={[0.1, 0.25, 4]} rotation={[-0.2, 0, 0.3]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} />
          </mesh>
          <mesh position={[-0.12, 0.22, 0.08]}>
            <coneGeometry args={[0.1, 0.25, 4]} rotation={[-0.2, 0, -0.3]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} />
          </mesh>

          {/* Solo Leveling Glowing Monarch Eyes */}
          <mesh ref={eyesRef} position={[0, 0.12, 0.16]}>
            <boxGeometry args={[0.22, 0.05, 0.02]} />
            <meshStandardMaterial color="#38bdf8" emissive="#00f0ff" emissiveIntensity={3.0} />
          </mesh>
        </group>

        {/* LEFT ARM (Shoulder -> Forearm -> Gauntlet) */}
        <group ref={leftArmRef} position={[-0.38, 0.25, 0]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.06, 0.38, 8]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh position={[0, -0.42, 0]} castShadow>
            <boxGeometry args={[0.1, 0.12, 0.1]} />
            <meshStandardMaterial color={skin.primaryColor} roughness={0.2} metalness={0.9} />
          </mesh>
        </group>

        {/* RIGHT ARM & GLOWING KOTODAMA KATANA */}
        <group ref={rightArmRef} position={[0.38, 0.25, 0]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.06, 0.38, 8]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh position={[0, -0.42, 0]} castShadow>
            <boxGeometry args={[0.1, 0.12, 0.1]} />
            <meshStandardMaterial color={skin.primaryColor} roughness={0.2} metalness={0.9} />
          </mesh>

          {/* Kotodama Katana Blade */}
          <group ref={swordRef} position={[0, -0.46, 0.15]} rotation={[Math.PI / 4, 0, 0]}>
            {/* Hilt */}
            <mesh position={[0, -0.1, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.22, 8]} />
              <meshStandardMaterial color="#b45309" roughness={0.6} />
            </mesh>
            {/* Tsuba Guard */}
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[0.12, 0.02, 0.08]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.1} />
            </mesh>
            {/* Sharp Glowing Steel Blade */}
            <mesh position={[0, 0.6, 0]} castShadow>
              <boxGeometry args={[0.03, 1.15, 0.06]} />
              <meshStandardMaterial
                color="#ffffff"
                roughness={0.1}
                metalness={0.95}
                emissive={skin.auraColor}
                emissiveIntensity={1.5}
              />
            </mesh>
          </group>
        </group>
      </group>

      {/* LEFT LEG (Hip -> Knee Guard -> Boot) */}
      <group ref={leftLegRef} position={[-0.16, 0.55, 0]}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.08, 0.6, 8]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.55, 0.02]} castShadow>
          <boxGeometry args={[0.12, 0.16, 0.18]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.8} />
        </mesh>
      </group>

      {/* RIGHT LEG (Hip -> Knee Guard -> Boot) */}
      <group ref={rightLegRef} position={[0.16, 0.55, 0]}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.08, 0.6, 8]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.55, 0.02]} castShadow>
          <boxGeometry args={[0.12, 0.16, 0.18]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.8} />
        </mesh>
      </group>

      {/* Ground Aura & Sound Frequency Ring */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 1.1, 32]} />
        <meshBasicMaterial color={skin.auraColor} transparent opacity={0.65} side={THREE.DoubleSide} />
      </mesh>

      {/* Dynamic Sword Slash Arc with Demon Slayer Flame Ribbon */}
      {isAttacking && (
        <group ref={attackVfxRef} position={[0, 1.1, 0.9]}>
          {lastAttackType === 'VAK_BLAST' ? (
            /* Concentrated Acoustic Shock Rings */
            <group>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[1.5, 3.8, 32]} />
                <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} side={THREE.DoubleSide} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.6, 1.8, 32]} />
                <meshBasicMaterial color="#c084fc" transparent opacity={0.9} side={THREE.DoubleSide} />
              </mesh>
            </group>
          ) : (
            /* Demon Slayer Sun Breathing Fiery Arc */
            <mesh rotation={[0, 0, Math.PI / 4]}>
              <torusGeometry args={[1.6, 0.18, 16, 32, Math.PI * 1.3]} />
              <meshStandardMaterial
                color="#f59e0b"
                emissive="#ef4444"
                emissiveIntensity={3.5}
                transparent
                opacity={0.95}
              />
            </mesh>
          )}
        </group>
      )}

      {/* Commandeered Cyber-Vimana Aircraft Mesh if Piloting */}
      {activeVehicle && (
        <group position={[0, -0.4, 0]}>
          <mesh castShadow>
            <coneGeometry args={[2.2, 0.8, 8]} rotation={[0, Math.PI, Math.PI]} />
            <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.9} emissive="#0284c7" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0, -0.25, 0]}>
            <ringGeometry args={[1.5, 1.9, 24]} rotation={[-Math.PI / 2, 0, 0]} />
            <meshBasicMaterial color="#38bdf8" side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  );
}
