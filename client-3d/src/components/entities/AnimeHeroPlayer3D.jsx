import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { gameState } from '../../services/gameState';
import { collisionManager } from '../../services/collisionManager';

/* ═══════════════════════════════════════════════════════════════
   ANIME HERO CHARACTER — Stylized Third-Person Player
   Inspired by: Solo Leveling, Demon Slayer, Genshin Impact
   Features:
     - Proportioned anime humanoid with armored torso & cape
     - Smooth walk/run/idle procedural animation
     - GTA-style over-the-shoulder camera
     - Physical collision against terrain objects
     - Terrain height following
   ═══════════════════════════════════════════════════════════════ */

// Skin color palette
const SKIN = '#ffe0bd';
const SKIN_DARK = '#dbb896';
const HAIR = '#1a1a2e';
const ARMOR_DARK = '#0f172a';
const ARMOR_ACCENT = '#1e40af';

export function AnimeHeroPlayer3D({ activeSkin, isAttacking, lastAttackType, activeVehicle }) {
  const rootRef = useRef();
  const spineRef = useRef();
  const headRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const leftForearmRef = useRef();
  const rightForearmRef = useRef();
  const leftShinRef = useRef();
  const rightShinRef = useRef();
  const capeRef = useRef();
  const katanaRef = useRef();
  const eyeGlowRef = useRef();

  const { camera } = useThree();
  
  const [keys, setKeys] = useState({
    forward: false, backward: false, left: false, right: false, sprint: false
  });

  const pos = useRef(new THREE.Vector3(0, 0, 10));
  const vel = useRef(new THREE.Vector3(0, 0, 0));
  const rot = useRef(0);
  const grounded = useRef(true);
  const animT = useRef(0);
  const atkT = useRef(0);
  const cameraAngleRef = useRef(Math.PI);

  useEffect(() => {
    const onDown = (e) => {
      if (e.target.tagName === 'INPUT') return;
      const map = { KeyW: 'forward', KeyS: 'backward', KeyA: 'left', KeyD: 'right',
                     ArrowUp: 'forward', ArrowDown: 'backward', ArrowLeft: 'left', ArrowRight: 'right' };
      if (map[e.code]) setKeys(k => ({ ...k, [map[e.code]]: true }));
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') setKeys(k => ({ ...k, sprint: true }));
      if (e.code === 'Space' && grounded.current) { vel.current.y = 8.5; grounded.current = false; }
      if (e.code === 'KeyJ') { gameState.triggerAttack('LIGHT'); atkT.current = 1.0; }
      if (e.code === 'KeyK') { gameState.triggerAttack('VAK_BLAST'); atkT.current = 1.0; }
      if (e.code === 'KeyF') gameState.toggleVehicle('CYBER_VIMANA');
    };
    const onUp = (e) => {
      if (e.target.tagName === 'INPUT') return;
      const map = { KeyW: 'forward', KeyS: 'backward', KeyA: 'left', KeyD: 'right',
                     ArrowUp: 'forward', ArrowDown: 'backward', ArrowLeft: 'left', ArrowRight: 'right' };
      if (map[e.code]) setKeys(k => ({ ...k, [map[e.code]]: false }));
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') setKeys(k => ({ ...k, sprint: false }));
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => { window.removeEventListener('keydown', onDown); window.removeEventListener('keyup', onUp); };
  }, []);

  useFrame((state, delta) => {
    if (!rootRef.current) return;
    const dt = Math.min(delta, 0.05);

    const moving = keys.forward || keys.backward || keys.left || keys.right;
    const speed = activeVehicle ? 22 : (keys.sprint ? 11 : 5.2);
    const dir = new THREE.Vector3(0, 0, 0);

    if (keys.forward) dir.z -= 1;
    if (keys.backward) dir.z += 1;
    if (keys.left) dir.x -= 1;
    if (keys.right) dir.x += 1;

    if (dir.lengthSq() > 0) {
      dir.normalize();
      const camAngle = Math.atan2(
        camera.position.x - pos.current.x,
        camera.position.z - pos.current.z
      );
      const angle = Math.atan2(dir.x, dir.z) + camAngle + Math.PI;
      rot.current = THREE.MathUtils.lerp(rot.current, angle, 0.18);

      const target = pos.current.clone();
      target.x += Math.sin(angle) * speed * dt;
      target.z += Math.cos(angle) * speed * dt;

      // Collision resolution
      const safe = collisionManager.resolveMovement(pos.current, target, 0.5);
      pos.current.x = safe.x;
      pos.current.z = safe.z;

      animT.current += dt * (keys.sprint ? 14 : 9);
    } else {
      animT.current += dt * 2;
    }

    // Terrain height
    const terrainH = getTerrainHeight(pos.current.x, pos.current.z);
    const groundY = terrainH + 0.95;

    if (!activeVehicle) {
      if (!grounded.current) {
        vel.current.y -= 22 * dt;
        pos.current.y += vel.current.y * dt;
        if (pos.current.y <= groundY) {
          pos.current.y = groundY;
          vel.current.y = 0;
          grounded.current = true;
        }
      } else {
        pos.current.y = THREE.MathUtils.lerp(pos.current.y, groundY, 0.15);
      }
    } else {
      pos.current.y = THREE.MathUtils.lerp(pos.current.y, groundY + 4 + Math.sin(state.clock.elapsedTime * 2.5) * 0.5, 0.08);
    }

    rootRef.current.position.copy(pos.current);
    rootRef.current.rotation.y = rot.current;
    gameState.setPlayerPosition([pos.current.x, pos.current.y, pos.current.z]);

    // ─── Camera ───
    const camDist = keys.sprint ? 9 : 7;
    const camTargetX = pos.current.x + Math.sin(rot.current + Math.PI) * camDist;
    const camTargetZ = pos.current.z + Math.cos(rot.current + Math.PI) * camDist;
    const camTargetY = pos.current.y + 3.5;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, camTargetX, 0.07);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camTargetY, 0.07);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camTargetZ, 0.07);
    camera.lookAt(pos.current.x, pos.current.y + 1.0, pos.current.z);

    // ─── Animation ───
    const t = animT.current;

    // Attack
    if (atkT.current > 0) {
      atkT.current = Math.max(0, atkT.current - dt * 3.5);
      const s = Math.sin(atkT.current * Math.PI);
      if (rightArmRef.current) { rightArmRef.current.rotation.x = -Math.PI * 0.6 * s; rightArmRef.current.rotation.z = -s * 0.8; }
      if (rightForearmRef.current) rightForearmRef.current.rotation.x = -s * 1.2;
      if (spineRef.current) spineRef.current.rotation.y = s * 0.4;
    } else if (moving) {
      const stride = Math.sin(t) * 0.7;
      const arm = Math.sin(t) * 0.6;
      if (leftLegRef.current) leftLegRef.current.rotation.x = stride;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -stride;
      if (leftShinRef.current) leftShinRef.current.rotation.x = Math.max(0, -stride * 0.7);
      if (rightShinRef.current) rightShinRef.current.rotation.x = Math.max(0, stride * 0.7);
      if (leftArmRef.current) leftArmRef.current.rotation.x = -arm;
      if (rightArmRef.current) { rightArmRef.current.rotation.x = arm; rightArmRef.current.rotation.z = 0; }
      if (rightForearmRef.current) rightForearmRef.current.rotation.x = -0.3;
      if (spineRef.current) { spineRef.current.rotation.x = keys.sprint ? 0.2 : 0.05; spineRef.current.rotation.y = 0; }
      if (capeRef.current) capeRef.current.rotation.x = 0.3 + (keys.sprint ? 0.5 : 0.2) + Math.sin(t * 1.5) * 0.1;
    } else {
      const b = Math.sin(t) * 0.02;
      if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
      if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
      if (leftShinRef.current) leftShinRef.current.rotation.x = 0;
      if (rightShinRef.current) rightShinRef.current.rotation.x = 0;
      if (leftArmRef.current) leftArmRef.current.rotation.x = b;
      if (rightArmRef.current) { rightArmRef.current.rotation.x = -b; rightArmRef.current.rotation.z = 0; }
      if (rightForearmRef.current) rightForearmRef.current.rotation.x = -0.2;
      if (spineRef.current) { spineRef.current.rotation.x = 0; spineRef.current.rotation.y = 0; }
      if (capeRef.current) capeRef.current.rotation.x = 0.1 + b;
    }

    if (eyeGlowRef.current) {
      eyeGlowRef.current.material.emissiveIntensity = 2.5 + Math.sin(state.clock.elapsedTime * 5) * 1.0;
    }
  });

  const skin = activeSkin || { primaryColor: '#3b82f6', auraColor: '#60a5fa', capeColor: '#1e3a5f' };

  return (
    <group ref={rootRef} position={[0, 0.95, 10]}>
      {/* ═══ HUMANOID RIG ═══ */}
      <group>
        {/* ─ PELVIS / HIP ─ */}
        <mesh position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[0.48, 0.18, 0.28]} />
          <meshStandardMaterial color={ARMOR_DARK} roughness={0.3} metalness={0.7} />
        </mesh>

        {/* ─ TORSO (SPINE) ─ */}
        <group ref={spineRef} position={[0, 0.9, 0]}>
          {/* Chest armor */}
          <mesh castShadow>
            <boxGeometry args={[0.52, 0.6, 0.3]} />
            <meshStandardMaterial color={ARMOR_DARK} roughness={0.2} metalness={0.85} />
          </mesh>
          {/* Center diamond emblem */}
          <mesh position={[0, 0.08, 0.16]}>
            <octahedronGeometry args={[0.08]} />
            <meshStandardMaterial color={skin.auraColor} emissive={skin.auraColor} emissiveIntensity={4} />
          </mesh>
          {/* Collar / Neck guard */}
          <mesh position={[0, 0.32, 0]}>
            <boxGeometry args={[0.36, 0.08, 0.24]} />
            <meshStandardMaterial color={skin.primaryColor} roughness={0.15} metalness={0.9} />
          </mesh>

          {/* ─ PAULDRONS (Shoulder armor plates) ─ */}
          <mesh position={[0.34, 0.25, 0]} castShadow>
            <sphereGeometry args={[0.12, 8, 6]} />
            <meshStandardMaterial color={skin.primaryColor} roughness={0.15} metalness={0.9} />
          </mesh>
          <mesh position={[-0.34, 0.25, 0]} castShadow>
            <sphereGeometry args={[0.12, 8, 6]} />
            <meshStandardMaterial color={skin.primaryColor} roughness={0.15} metalness={0.9} />
          </mesh>

          {/* ─ CAPE ─ */}
          <group ref={capeRef} position={[0, 0.25, -0.16]}>
            <mesh position={[0, -0.65, 0]} castShadow>
              <boxGeometry args={[0.65, 1.3, 0.03]} />
              <meshStandardMaterial
                color={skin.capeColor}
                roughness={0.5}
                emissive={skin.auraColor}
                emissiveIntensity={0.25}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>

          {/* ─ HEAD ─ */}
          <group ref={headRef} position={[0, 0.52, 0]}>
            {/* Neck */}
            <mesh position={[0, -0.12, 0]}>
              <cylinderGeometry args={[0.07, 0.09, 0.12, 8]} />
              <meshStandardMaterial color={SKIN} roughness={0.6} />
            </mesh>
            {/* Head shape — anime slightly elongated */}
            <mesh castShadow>
              <sphereGeometry args={[0.18, 12, 10]} />
              <meshStandardMaterial color={SKIN} roughness={0.55} />
            </mesh>
            {/* Hair — spiky anime style */}
            <mesh position={[0, 0.08, -0.02]}>
              <sphereGeometry args={[0.19, 10, 8]} />
              <meshStandardMaterial color={HAIR} roughness={0.3} />
            </mesh>
            {/* Hair spikes */}
            {[-0.12, -0.04, 0.04, 0.12].map((x, i) => (
              <mesh key={`spike_${i}`} position={[x, 0.18 + i % 2 * 0.06, -0.08]} rotation={[-0.3, 0, (i - 1.5) * 0.15]}>
                <coneGeometry args={[0.04, 0.18, 4]} />
                <meshStandardMaterial color={HAIR} roughness={0.3} />
              </mesh>
            ))}
            {/* Eyes — glowing anime cyan */}
            <mesh ref={eyeGlowRef} position={[0, -0.02, 0.16]}>
              <boxGeometry args={[0.2, 0.05, 0.01]} />
              <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={3} />
            </mesh>
            {/* Headband */}
            <mesh position={[0, 0.04, 0.01]}>
              <torusGeometry args={[0.185, 0.015, 8, 16]} />
              <meshStandardMaterial color={skin.primaryColor} metalness={0.9} roughness={0.1} />
            </mesh>
          </group>

          {/* ─ LEFT ARM ─ */}
          <group ref={leftArmRef} position={[-0.36, 0.2, 0]}>
            {/* Upper arm */}
            <mesh position={[0, -0.18, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.055, 0.35, 8]} />
              <meshStandardMaterial color={ARMOR_DARK} roughness={0.3} metalness={0.7} />
            </mesh>
            {/* Forearm */}
            <group ref={leftForearmRef} position={[0, -0.36, 0]}>
              <mesh position={[0, -0.15, 0]}>
                <cylinderGeometry args={[0.055, 0.05, 0.3, 8]} />
                <meshStandardMaterial color={ARMOR_DARK} roughness={0.3} metalness={0.7} />
              </mesh>
              {/* Hand */}
              <mesh position={[0, -0.32, 0]}>
                <sphereGeometry args={[0.05, 6, 6]} />
                <meshStandardMaterial color={SKIN} roughness={0.6} />
              </mesh>
            </group>
          </group>

          {/* ─ RIGHT ARM + KATANA ─ */}
          <group ref={rightArmRef} position={[0.36, 0.2, 0]}>
            <mesh position={[0, -0.18, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.055, 0.35, 8]} />
              <meshStandardMaterial color={ARMOR_DARK} roughness={0.3} metalness={0.7} />
            </mesh>
            <group ref={rightForearmRef} position={[0, -0.36, 0]}>
              <mesh position={[0, -0.15, 0]}>
                <cylinderGeometry args={[0.055, 0.05, 0.3, 8]} />
                <meshStandardMaterial color={ARMOR_DARK} roughness={0.3} metalness={0.7} />
              </mesh>
              {/* Hand */}
              <mesh position={[0, -0.32, 0]}>
                <sphereGeometry args={[0.05, 6, 6]} />
                <meshStandardMaterial color={SKIN} roughness={0.6} />
              </mesh>
              {/* KOTODAMA KATANA */}
              <group ref={katanaRef} position={[0, -0.3, 0.08]} rotation={[0.5, 0, 0]}>
                {/* Handle */}
                <mesh position={[0, -0.12, 0]}>
                  <cylinderGeometry args={[0.02, 0.022, 0.22, 8]} />
                  <meshStandardMaterial color="#5d4037" roughness={0.6} />
                </mesh>
                {/* Guard */}
                <mesh position={[0, 0.0, 0]}>
                  <boxGeometry args={[0.1, 0.02, 0.06]} />
                  <meshStandardMaterial color="#ffd700" metalness={0.95} roughness={0.05} />
                </mesh>
                {/* Blade */}
                <mesh position={[0, 0.55, 0]} castShadow>
                  <boxGeometry args={[0.025, 1.05, 0.05]} />
                  <meshStandardMaterial
                    color="#e0e0e0"
                    metalness={0.98}
                    roughness={0.05}
                    emissive={skin.auraColor}
                    emissiveIntensity={1.5}
                  />
                </mesh>
              </group>
            </group>
          </group>
        </group>

        {/* ─ LEFT LEG ─ */}
        <group ref={leftLegRef} position={[-0.15, 0.52, 0]}>
          <mesh position={[0, -0.25, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.07, 0.48, 8]} />
            <meshStandardMaterial color={ARMOR_DARK} roughness={0.35} />
          </mesh>
          <group ref={leftShinRef} position={[0, -0.5, 0]}>
            <mesh position={[0, -0.2, 0]}>
              <cylinderGeometry args={[0.065, 0.06, 0.4, 8]} />
              <meshStandardMaterial color={ARMOR_DARK} roughness={0.35} />
            </mesh>
            {/* Boot */}
            <mesh position={[0, -0.42, 0.02]}>
              <boxGeometry args={[0.09, 0.06, 0.14]} />
              <meshStandardMaterial color="#37474f" roughness={0.4} metalness={0.5} />
            </mesh>
          </group>
        </group>

        {/* ─ RIGHT LEG ─ */}
        <group ref={rightLegRef} position={[0.15, 0.52, 0]}>
          <mesh position={[0, -0.25, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.07, 0.48, 8]} />
            <meshStandardMaterial color={ARMOR_DARK} roughness={0.35} />
          </mesh>
          <group ref={rightShinRef} position={[0, -0.5, 0]}>
            <mesh position={[0, -0.2, 0]}>
              <cylinderGeometry args={[0.065, 0.06, 0.4, 8]} />
              <meshStandardMaterial color={ARMOR_DARK} roughness={0.35} />
            </mesh>
            <mesh position={[0, -0.42, 0.02]}>
              <boxGeometry args={[0.09, 0.06, 0.14]} />
              <meshStandardMaterial color="#37474f" roughness={0.4} metalness={0.5} />
            </mesh>
          </group>
        </group>
      </group>

      {/* ─ GROUND AURA RING ─ */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 0.9, 32]} />
        <meshBasicMaterial color={skin.auraColor} transparent opacity={0.3} side={THREE.DoubleSide} />
      </mesh>

      {/* ─ ATTACK VFX ─ */}
      {isAttacking && (
        <group position={[0, 1.2, 1.0]}>
          {lastAttackType === 'VAK_BLAST' ? (
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[1.5, 3.5, 32]} />
              <meshBasicMaterial color="#38bdf8" transparent opacity={0.8} side={THREE.DoubleSide} />
            </mesh>
          ) : (
            <mesh rotation={[0, 0, Math.PI / 4]}>
              <torusGeometry args={[1.5, 0.15, 12, 24, Math.PI * 1.3]} />
              <meshStandardMaterial color="#f59e0b" emissive="#ef4444" emissiveIntensity={4} transparent opacity={0.9} />
            </mesh>
          )}
        </group>
      )}

      {/* ─ CYBER VIMANA ─ */}
      {activeVehicle && (
        <group position={[0, -0.5, 0]}>
          <mesh castShadow>
            <coneGeometry args={[2, 0.7, 8]} />
            <meshStandardMaterial color={ARMOR_DARK} roughness={0.15} metalness={0.9} emissive="#0ea5e9" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0, -0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.4, 1.8, 20]} />
            <meshBasicMaterial color="#38bdf8" side={THREE.DoubleSide} transparent opacity={0.7} />
          </mesh>
        </group>
      )}
    </group>
  );
}

// Terrain height calculation — must match AnimeOpenWorld3D
function getTerrainHeight(x, z) {
  let h = 0;
  h += Math.sin(x * 0.04) * Math.cos(z * 0.035) * 6.0;
  h += Math.sin(x * 0.08 + 1.0) * Math.cos(z * 0.07 + 2.0) * 3.0;
  h += Math.sin(x * 0.15 + 3.0) * Math.cos(z * 0.12 + 1.5) * 1.5;
  h += Math.sin(x * 0.3 + 0.5) * Math.cos(z * 0.25 + 0.8) * 0.6;
  
  const dist = Math.sqrt(x * x + z * z) / 100;
  const mountainFactor = Math.pow(Math.max(0, dist - 0.45), 2.0) * 80.0;
  h += mountainFactor;
  
  const riverDist = Math.abs(z - Math.sin(x * 0.06) * 8.0);
  const riverCarve = Math.max(0, 1.0 - riverDist / 12.0);
  h -= riverCarve * 4.0;
  h = Math.max(h, -1.5);
  
  return h;
}
