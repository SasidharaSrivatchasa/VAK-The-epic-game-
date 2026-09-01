import React, { useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { gameState } from '../../services/gameState';
import { collisionManager } from '../../services/collisionManager';

export function RealisticHeroPlayer3D({ activeSkin, isAttacking, lastAttackType, activeVehicle }) {
  const rootRef = useRef();

  // Rig joint references
  const spineRef = useRef();
  const headRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const leftKneeRef = useRef();
  const rightKneeRef = useRef();
  const swordRef = useRef();
  const capeRef = useRef();
  const eyesRef = useRef();
  const flameVfxRef = useRef();

  const { camera } = useThree();

  const [keys, setKeys] = useState({
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false,
    jump: false
  });

  const positionRef = useRef(new THREE.Vector3(0, 0.95, 10));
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
            velocityRef.current.y = 9.5;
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

  // Frame Loop: Physics, Movement & Spatial Collision Resolution
  useFrame((state, delta) => {
    if (!rootRef.current) return;

    const isMoving = keys.forward || keys.backward || keys.left || keys.right;
    const baseSpeed = activeVehicle ? 22.0 : (keys.sprint ? 10.5 : 5.4);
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

      rotationRef.current = THREE.MathUtils.lerp(rotationRef.current, angle, 0.28);
      
      const speed = baseSpeed * delta;
      const targetPos = positionRef.current.clone();
      targetPos.x += Math.sin(angle) * speed;
      targetPos.z += Math.cos(angle) * speed;

      // ================= PHYSICAL COLLISION RESOLUTION =================
      // Resolves swept-cylinder against trees, rocks, monoliths & NPCs with sliding physics
      const safePos = collisionManager.resolveMovement(positionRef.current, targetPos, 0.6);
      positionRef.current.x = safePos.x;
      positionRef.current.z = safePos.z;

      animTimeRef.current += delta * (keys.sprint ? 15 : 9.5);
    } else {
      animTimeRef.current += delta * 2.2;
    }

    // Terrain Elevation Follow
    const groundHeight = collisionManager.getTerrainHeight(positionRef.current.x, positionRef.current.z) + 0.95;

    if (!activeVehicle) {
      if (!isGroundedRef.current) {
        velocityRef.current.y -= 25 * delta;
        positionRef.current.y += velocityRef.current.y * delta;
        if (positionRef.current.y <= groundHeight) {
          positionRef.current.y = groundHeight;
          velocityRef.current.y = 0;
          isGroundedRef.current = true;
        }
      } else {
        positionRef.current.y = THREE.MathUtils.lerp(positionRef.current.y, groundHeight, 0.2);
      }
    } else {
      positionRef.current.y = THREE.MathUtils.lerp(positionRef.current.y, groundHeight + 3.0 + Math.sin(state.clock.elapsedTime * 3) * 0.4, 0.1);
    }

    // Apply Position and Rotation to Character
    rootRef.current.position.copy(positionRef.current);
    rootRef.current.rotation.y = rotationRef.current;

    // Synchronize Mini-Map Radar
    gameState.setPlayerPosition([positionRef.current.x, positionRef.current.y, positionRef.current.z]);

    // GTA Third-Person Over-the-Shoulder Camera Tracking
    const camOffsetDistance = keys.sprint ? 8.5 : 7.0;
    const targetCamX = positionRef.current.x + Math.sin(rotationRef.current + Math.PI) * camOffsetDistance;
    const targetCamZ = positionRef.current.z + Math.cos(rotationRef.current + Math.PI) * camOffsetDistance;
    const targetCamY = positionRef.current.y + 3.8;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.09);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.09);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.09);
    camera.lookAt(positionRef.current.x, positionRef.current.y + 1.2, positionRef.current.z);

    // ================= SKELETAL PROCEDURAL INVERSE KINEMATICS =================
    const t = animTimeRef.current;

    if (attackProgressRef.current > 0) {
      attackProgressRef.current = Math.max(0, attackProgressRef.current - delta * 3.8);
      const swing = Math.sin(attackProgressRef.current * Math.PI);
      
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = -Math.PI / 2 + swing * 2.4;
        rightArmRef.current.rotation.z = -swing * 1.6;
      }
      if (spineRef.current) spineRef.current.rotation.y = swing * 0.7;
    } else if (isMoving) {
      const stride = Math.sin(t) * 0.8;
      const armSwing = Math.sin(t) * 0.7;

      if (leftLegRef.current) leftLegRef.current.rotation.x = stride;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -stride;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -armSwing;
      if (rightArmRef.current) rightArmRef.current.rotation.x = armSwing;

      if (leftKneeRef.current) leftKneeRef.current.rotation.x = Math.max(0, -stride * 0.9);
      if (rightKneeRef.current) rightKneeRef.current.rotation.x = Math.max(0, stride * 0.9);

      if (spineRef.current) {
        spineRef.current.position.y = 0.95 + Math.abs(Math.sin(t * 2)) * 0.1;
        spineRef.current.rotation.x = keys.sprint ? 0.25 : 0.08;
      }
      if (capeRef.current) {
        capeRef.current.rotation.x = 0.45 + (keys.sprint ? 0.55 : 0.25) + Math.sin(t * 2) * 0.15;
      }
    } else {
      const breath = Math.sin(t) * 0.035;
      if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
      if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
      if (leftKneeRef.current) leftKneeRef.current.rotation.x = 0;
      if (rightKneeRef.current) rightKneeRef.current.rotation.x = 0;
      if (leftArmRef.current) leftArmRef.current.rotation.x = breath;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -breath;
      if (spineRef.current) {
        spineRef.current.position.y = 0.95 + breath;
        spineRef.current.rotation.x = 0;
      }
      if (capeRef.current) capeRef.current.rotation.x = 0.15 + breath;
    }

    if (eyesRef.current) {
      eyesRef.current.material.emissiveIntensity = 3.0 + Math.sin(state.clock.elapsedTime * 6) * 1.5;
    }

    if (flameVfxRef.current && isAttacking) {
      flameVfxRef.current.rotation.z += delta * 22;
    }
  });

  const skin = activeSkin || {
    primaryColor: '#38bdf8',
    auraColor: '#7dd3fc',
    capeColor: '#0369a1'
  };

  return (
    <group ref={rootRef} position={[0, 0.95, 10]}>
      {/* Thunder Sprint Sparks */}
      {keys.sprint && (
        <Sparkles count={50} scale={[2.0, 3.0, 2.0]} size={4.5} speed={2.5} color={skin.auraColor} opacity={0.9} />
      )}

      {/* ================= DETAILED REALISTIC HUMANOID RIG ================= */}
      <group>
        {/* Armored Waist & Scabbard Belt */}
        <mesh position={[0, 0.58, 0]} castShadow>
          <boxGeometry args={[0.54, 0.14, 0.32]} />
          <meshStandardMaterial color="#78350f" roughness={0.4} metalness={0.6} />
        </mesh>
        {/* Kotodama Katana Scabbard */}
        <mesh position={[-0.34, 0.48, 0]} rotation={[0, 0, -Math.PI / 6]}>
          <boxGeometry args={[0.06, 0.85, 0.08]} />
          <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.9} />
        </mesh>

        {/* Torso & Spine */}
        <group ref={spineRef} position={[0, 0.95, 0]}>
          {/* Layered Breastplate */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.58, 0.68, 0.34]} />
            <meshStandardMaterial color="#1e293b" roughness={0.25} metalness={0.85} />
          </mesh>

          {/* Emissive VAK Heart Core Gem */}
          <mesh position={[0, 0.12, 0.18]}>
            <octahedronGeometry args={[0.11]} />
            <meshStandardMaterial color={skin.auraColor} emissive={skin.auraColor} emissiveIntensity={4.0} />
          </mesh>

          {/* Pauldrons (Shoulder Guards) */}
          <mesh position={[0.38, 0.32, 0]} castShadow>
            <boxGeometry args={[0.22, 0.2, 0.26]} />
            <meshStandardMaterial color={skin.primaryColor} roughness={0.15} metalness={0.95} />
          </mesh>
          <mesh position={[-0.38, 0.32, 0]} castShadow>
            <boxGeometry args={[0.22, 0.2, 0.26]} />
            <meshStandardMaterial color={skin.primaryColor} roughness={0.15} metalness={0.95} />
          </mesh>

          {/* Flowing Silk Cape */}
          <group ref={capeRef} position={[0, 0.3, -0.18]}>
            <mesh position={[0, -0.7, 0]} castShadow>
              <boxGeometry args={[0.72, 1.4, 0.03]} />
              <meshStandardMaterial
                color={skin.capeColor}
                roughness={0.4}
                metalness={0.4}
                emissive={skin.auraColor}
                emissiveIntensity={0.4}
              />
            </mesh>
          </group>

          {/* Head & Face */}
          <group ref={headRef} position={[0, 0.5, 0]}>
            <mesh position={[0, -0.08, 0]}>
              <cylinderGeometry args={[0.085, 0.11, 0.14, 12]} />
              <meshStandardMaterial color="#fcd34d" roughness={0.4} />
            </mesh>

            <mesh position={[0, 0.14, 0]} castShadow>
              <boxGeometry args={[0.32, 0.34, 0.32]} />
              <meshStandardMaterial color="#fef08a" roughness={0.4} />
            </mesh>

            <mesh position={[0, 0.22, 0.02]}>
              <boxGeometry args={[0.34, 0.08, 0.34]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.2} metalness={0.9} />
            </mesh>

            <mesh position={[0, 0.3, -0.02]} castShadow>
              <coneGeometry args={[0.26, 0.35, 6]} rotation={[0.25, 0, 0]} />
              <meshStandardMaterial color="#0f172a" roughness={0.3} />
            </mesh>

            <mesh ref={eyesRef} position={[0, 0.14, 0.17]}>
              <boxGeometry args={[0.24, 0.06, 0.02]} />
              <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={3.5} />
            </mesh>
          </group>

          {/* Left Arm */}
          <group ref={leftArmRef} position={[-0.4, 0.28, 0]}>
            <mesh position={[0, -0.22, 0]} castShadow>
              <cylinderGeometry args={[0.075, 0.065, 0.42, 8]} />
              <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.8} />
            </mesh>
            <mesh position={[0, -0.44, 0]} castShadow>
              <boxGeometry args={[0.11, 0.14, 0.11]} />
              <meshStandardMaterial color={skin.primaryColor} roughness={0.2} metalness={0.9} />
            </mesh>
          </group>

          {/* Right Arm & Kotodama Katana */}
          <group ref={rightArmRef} position={[0.4, 0.28, 0]}>
            <mesh position={[0, -0.22, 0]} castShadow>
              <cylinderGeometry args={[0.075, 0.065, 0.42, 8]} />
              <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.8} />
            </mesh>
            <group position={[0, -0.44, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.11, 0.14, 0.11]} />
                <meshStandardMaterial color={skin.primaryColor} roughness={0.2} metalness={0.9} />
              </mesh>

              {/* Steel Kotodama Katana Blade */}
              <group ref={swordRef} position={[0, -0.06, 0.15]} rotation={[Math.PI / 4, 0, 0]}>
                <mesh position={[0, -0.12, 0]}>
                  <cylinderGeometry args={[0.026, 0.026, 0.24, 8]} />
                  <meshStandardMaterial color="#78350f" roughness={0.5} />
                </mesh>
                <mesh position={[0, 0.02, 0]}>
                  <boxGeometry args={[0.14, 0.025, 0.09]} />
                  <meshStandardMaterial color="#fbbf24" metalness={0.95} roughness={0.1} />
                </mesh>
                <mesh position={[0, 0.65, 0]} castShadow>
                  <boxGeometry args={[0.035, 1.25, 0.07]} />
                  <meshStandardMaterial
                    color="#ffffff"
                    roughness={0.08}
                    metalness={0.98}
                    emissive={skin.auraColor}
                    emissiveIntensity={1.8}
                  />
                </mesh>
              </group>
            </group>
          </group>
        </group>

        {/* Legs & Knees */}
        <group ref={leftLegRef} position={[-0.18, 0.55, 0]}>
          <mesh position={[0, -0.32, 0]} castShadow>
            <cylinderGeometry args={[0.095, 0.085, 0.62, 8]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
          <group ref={leftKneeRef} position={[0, -0.62, 0.02]}>
            <mesh castShadow>
              <boxGeometry args={[0.13, 0.18, 0.2]} />
              <meshStandardMaterial color="#1e293b" roughness={0.25} metalness={0.85} />
            </mesh>
          </group>
        </group>

        <group ref={rightLegRef} position={[0.18, 0.55, 0]}>
          <mesh position={[0, -0.32, 0]} castShadow>
            <cylinderGeometry args={[0.095, 0.085, 0.62, 8]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
          <group ref={rightKneeRef} position={[0, -0.62, 0.02]}>
            <mesh castShadow>
              <boxGeometry args={[0.13, 0.18, 0.2]} />
              <meshStandardMaterial color="#1e293b" roughness={0.25} metalness={0.85} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Runic Ground Sound Ring */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 1.2, 32]} />
        <meshBasicMaterial color={skin.auraColor} transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>

      {/* Demon Slayer Flame Arc & Vak Shockwave VFX */}
      {isAttacking && (
        <group ref={flameVfxRef} position={[0, 1.2, 1.0]}>
          {lastAttackType === 'VAK_BLAST' ? (
            <group>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[1.8, 4.2, 32]} />
                <meshBasicMaterial color="#38bdf8" transparent opacity={0.9} side={THREE.DoubleSide} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.8, 2.2, 32]} />
                <meshBasicMaterial color="#c084fc" transparent opacity={0.95} side={THREE.DoubleSide} />
              </mesh>
            </group>
          ) : (
            <mesh rotation={[0, 0, Math.PI / 4]}>
              <torusGeometry args={[1.8, 0.2, 16, 32, Math.PI * 1.4]} />
              <meshStandardMaterial
                color="#f59e0b"
                emissive="#ef4444"
                emissiveIntensity={3.8}
                transparent
                opacity={0.95}
              />
            </mesh>
          )}
        </group>
      )}

      {/* Commandeered Cyber-Vimana Aircraft Mesh */}
      {activeVehicle && (
        <group position={[0, -0.4, 0]}>
          <mesh castShadow>
            <coneGeometry args={[2.4, 0.9, 8]} rotation={[0, Math.PI, Math.PI]} />
            <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.9} emissive="#0284c7" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0, -0.3, 0]}>
            <ringGeometry args={[1.6, 2.1, 24]} rotation={[-Math.PI / 2, 0, 0]} />
            <meshBasicMaterial color="#38bdf8" side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  );
}
