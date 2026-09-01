import React, { useRef, useMemo } from 'react';
import { useFrame, extend } from '@react-three/fiber';
import * as THREE from 'three';
import { collisionManager } from '../../services/collisionManager';

/* ═══════════════════════════════════════════════════════════════
   ANIME OPEN WORLD — Stylized 3D Terrain, River, Trees & Rocks
   Inspired by: Genshin Impact, Breath of the Wild, Demon Slayer
   ═══════════════════════════════════════════════════════════════ */

// ──────────────────────── CUSTOM WATER SHADER ────────────────────────
const WaterMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uColor1: { value: new THREE.Color('#0e7490') },
    uColor2: { value: new THREE.Color('#06b6d4') },
    uFoamColor: { value: new THREE.Color('#cffafe') },
  },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vWorldPos;
    uniform float uTime;
    void main() {
      vUv = uv;
      vec3 pos = position;
      pos.y += sin(pos.x * 0.8 + uTime * 2.0) * 0.12;
      pos.y += sin(pos.z * 1.2 + uTime * 1.5) * 0.08;
      pos.y += sin((pos.x + pos.z) * 0.5 + uTime * 3.0) * 0.05;
      vWorldPos = (modelMatrix * vec4(pos, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uColor1;
    uniform vec3 uColor2;
    uniform vec3 uFoamColor;
    varying vec2 vUv;
    varying vec3 vWorldPos;
    void main() {
      float wave = sin(vWorldPos.x * 2.0 + uTime * 1.8) * 0.5 + 0.5;
      float wave2 = sin(vWorldPos.z * 3.0 + uTime * 2.2) * 0.5 + 0.5;
      vec3 waterCol = mix(uColor1, uColor2, wave * wave2);
      
      // Sparkle highlights
      float sparkle = pow(sin(vWorldPos.x * 8.0 + uTime * 4.0) * sin(vWorldPos.z * 6.0 + uTime * 3.0), 8.0);
      waterCol += uFoamColor * sparkle * 0.6;
      
      // Edge foam
      float edgeDist = smoothstep(0.0, 0.08, vUv.y) * smoothstep(0.0, 0.08, 1.0 - vUv.y);
      waterCol = mix(uFoamColor, waterCol, edgeDist);
      
      // Fresnel-like depth
      float alpha = 0.72 + wave * 0.15;
      gl_FragColor = vec4(waterCol, alpha);
    }
  `,
};

// ──────────────────────── TERRAIN HEIGHTMAP ────────────────────────
function generateTerrainGeometry(size, segments) {
  const geo = new THREE.PlaneGeometry(size, size, segments, segments);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getY(i); // plane is XY before rotation
    
    // Multi-octave noise for natural terrain
    let h = 0;
    h += Math.sin(x * 0.04) * Math.cos(z * 0.035) * 6.0;
    h += Math.sin(x * 0.08 + 1.0) * Math.cos(z * 0.07 + 2.0) * 3.0;
    h += Math.sin(x * 0.15 + 3.0) * Math.cos(z * 0.12 + 1.5) * 1.5;
    h += Math.sin(x * 0.3 + 0.5) * Math.cos(z * 0.25 + 0.8) * 0.6;
    
    // Mountain ranges on edges
    const distFromCenter = Math.sqrt(x * x + z * z) / (size * 0.5);
    const mountainFactor = Math.pow(Math.max(0, distFromCenter - 0.45), 2.0) * 80.0;
    h += mountainFactor;
    
    // River valley carved through center
    const riverDist = Math.abs(z - Math.sin(x * 0.06) * 8.0);
    const riverCarve = Math.max(0, 1.0 - riverDist / 12.0);
    h -= riverCarve * 4.0;
    h = Math.max(h, -1.5); // river floor
    
    pos.setZ(i, h);
    
    // Vertex colors based on height + slope
    let r, g, b;
    if (h < -0.5) {
      // River bed — dark sand
      r = 0.35; g = 0.30; b = 0.22;
    } else if (h < 1.5) {
      // Lush grass
      const grassVariation = Math.sin(x * 0.5) * 0.08;
      r = 0.18 + grassVariation; g = 0.55 + grassVariation; b = 0.15;
    } else if (h < 5.0) {
      // Forest floor — darker green
      r = 0.12; g = 0.38; b = 0.10;
    } else if (h < 12.0) {
      // Rocky slopes — grey-brown
      const t = (h - 5.0) / 7.0;
      r = THREE.MathUtils.lerp(0.12, 0.45, t);
      g = THREE.MathUtils.lerp(0.38, 0.42, t);
      b = THREE.MathUtils.lerp(0.10, 0.38, t);
    } else {
      // Snow caps
      const snowT = Math.min(1.0, (h - 12.0) / 8.0);
      r = THREE.MathUtils.lerp(0.45, 0.92, snowT);
      g = THREE.MathUtils.lerp(0.42, 0.95, snowT);
      b = THREE.MathUtils.lerp(0.38, 0.98, snowT);
    }
    
    colors[i * 3] = r;
    colors[i * 3 + 1] = g;
    colors[i * 3 + 2] = b;
  }
  
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

// ──────────────────────── STYLIZED ANIME TREE ────────────────────────
function AnimeTree({ position, scale = 1, type = 'oak' }) {
  const trunkColor = type === 'cherry' ? '#5c3317' : '#3e2723';
  const foliageColors = type === 'cherry' 
    ? ['#f48fb1', '#f06292', '#ec407a'] 
    : type === 'pine' 
      ? ['#1b5e20', '#2e7d32', '#388e3c']
      : ['#2e7d32', '#43a047', '#66bb6a'];
  
  const trunkHeight = (1.2 + Math.random() * 0.8) * scale;
  const crownRadius = (1.8 + Math.random() * 1.2) * scale;
  
  // Register collision
  useMemo(() => {
    collisionManager.registerCollider({
      type: 'cylinder',
      position: { x: position[0], z: position[2] },
      radius: 0.5 * scale,
      id: `tree_${position[0]}_${position[2]}`
    });
  }, []);
  
  return (
    <group position={position}>
      {/* Trunk with slight taper */}
      <mesh position={[0, trunkHeight * 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.12 * scale, 0.2 * scale, trunkHeight, 8]} />
        <meshStandardMaterial color={trunkColor} roughness={0.85} />
      </mesh>
      
      {/* Root flare */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.25 * scale, 0.35 * scale, 0.15, 8]} />
        <meshStandardMaterial color={trunkColor} roughness={0.9} />
      </mesh>
      
      {/* Multi-layer foliage crown — anime soft round style */}
      {type === 'pine' ? (
        // Pine: stacked cones
        <>
          {[0, 0.8, 1.4].map((yOff, i) => (
            <mesh key={i} position={[0, trunkHeight + yOff * scale, 0]} castShadow>
              <coneGeometry args={[crownRadius * (1 - i * 0.25), 1.6 * scale, 8]} />
              <meshStandardMaterial 
                color={foliageColors[i]} 
                roughness={0.7} 
                flatShading 
              />
            </mesh>
          ))}
        </>
      ) : (
        // Oak/Cherry: layered spheres for that anime puffy look
        <>
          <mesh position={[0, trunkHeight + crownRadius * 0.5, 0]} castShadow>
            <sphereGeometry args={[crownRadius, 12, 10]} />
            <meshStandardMaterial 
              color={foliageColors[0]} 
              roughness={0.65}
              flatShading
            />
          </mesh>
          <mesh position={[crownRadius * 0.4, trunkHeight + crownRadius * 0.7, crownRadius * 0.3]} castShadow>
            <sphereGeometry args={[crownRadius * 0.7, 10, 8]} />
            <meshStandardMaterial color={foliageColors[1]} roughness={0.65} flatShading />
          </mesh>
          <mesh position={[-crownRadius * 0.35, trunkHeight + crownRadius * 0.6, -crownRadius * 0.25]} castShadow>
            <sphereGeometry args={[crownRadius * 0.65, 10, 8]} />
            <meshStandardMaterial color={foliageColors[2]} roughness={0.65} flatShading />
          </mesh>
          <mesh position={[crownRadius * 0.15, trunkHeight + crownRadius * 1.0, -crownRadius * 0.1]} castShadow>
            <sphereGeometry args={[crownRadius * 0.55, 10, 8]} />
            <meshStandardMaterial color={foliageColors[1]} roughness={0.65} flatShading />
          </mesh>
        </>
      )}
    </group>
  );
}

// ──────────────────────── ROCK / BOULDER ────────────────────────
function StylizedRock({ position, scale = 1 }) {
  useMemo(() => {
    collisionManager.registerCollider({
      type: 'cylinder',
      position: { x: position[0], z: position[2] },
      radius: 0.8 * scale,
      id: `rock_${position[0]}_${position[2]}`
    });
  }, []);
  
  return (
    <group position={position}>
      <mesh castShadow receiveShadow rotation={[0, Math.random() * Math.PI, 0]}>
        <dodecahedronGeometry args={[1.0 * scale, 1]} />
        <meshStandardMaterial 
          color="#616161" 
          roughness={0.92} 
          metalness={0.05}
          flatShading 
        />
      </mesh>
      {/* Moss patch */}
      <mesh position={[0, 0.5 * scale, 0.3 * scale]} rotation={[-0.3, 0, 0]}>
        <sphereGeometry args={[0.5 * scale, 6, 4, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color="#4caf50" roughness={0.85} flatShading transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

// ──────────────────────── GRASS CLUSTERS ────────────────────────
function GrassCluster({ position }) {
  return (
    <group position={position}>
      {[0, 0.4, -0.3, 0.2, -0.15].map((offset, i) => (
        <mesh key={i} position={[offset, 0.15, offset * 0.7]} rotation={[0, i * 1.2, (Math.random() - 0.5) * 0.3]}>
          <planeGeometry args={[0.15, 0.35]} />
          <meshStandardMaterial 
            color={i % 2 === 0 ? '#4caf50' : '#66bb6a'} 
            side={THREE.DoubleSide} 
            roughness={0.8}
            alphaTest={0.1}
          />
        </mesh>
      ))}
    </group>
  );
}

// ──────────────────────── MAIN TERRAIN + RIVER COMPONENT ────────────────────────
export function AnimeOpenWorld3D({ activeTheme }) {
  const waterRef = useRef();
  
  // Generate terrain geometry once
  const terrainGeo = useMemo(() => generateTerrainGeometry(200, 128), []);
  
  // Tree positions — scattered naturally avoiding river
  const trees = useMemo(() => {
    const result = [];
    const rng = (seed) => {
      let s = seed;
      return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    };
    const rand = rng(42);
    
    for (let i = 0; i < 80; i++) {
      const x = (rand() - 0.5) * 160;
      const z = (rand() - 0.5) * 160;
      const riverDist = Math.abs(z - Math.sin(x * 0.06) * 8.0);
      if (riverDist < 6) continue; // Don't plant in river
      
      const distFromCenter = Math.sqrt(x * x + z * z);
      if (distFromCenter > 85) continue; // Don't plant on mountain peaks
      
      const type = rand() < 0.15 ? 'cherry' : rand() < 0.4 ? 'pine' : 'oak';
      const scale = 0.8 + rand() * 1.2;
      
      // Calculate terrain height at this position
      let h = 0;
      h += Math.sin(x * 0.04) * Math.cos(z * 0.035) * 6.0;
      h += Math.sin(x * 0.08 + 1.0) * Math.cos(z * 0.07 + 2.0) * 3.0;
      h += Math.sin(x * 0.15 + 3.0) * Math.cos(z * 0.12 + 1.5) * 1.5;
      h += Math.sin(x * 0.3 + 0.5) * Math.cos(z * 0.25 + 0.8) * 0.6;
      
      const mountainFactor = Math.pow(Math.max(0, distFromCenter / 100 - 0.45), 2.0) * 80.0;
      h += mountainFactor;
      
      if (h < -0.5 || h > 10) continue; // Don't plant underwater or on peaks
      
      result.push({ position: [x, h, z], scale, type, key: `tree_${i}` });
    }
    return result;
  }, []);
  
  // Rock positions
  const rocks = useMemo(() => {
    const result = [];
    const rng = (seed) => {
      let s = seed;
      return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    };
    const rand = rng(1337);
    
    for (let i = 0; i < 30; i++) {
      const x = (rand() - 0.5) * 140;
      const z = (rand() - 0.5) * 140;
      const scale = 0.5 + rand() * 1.5;
      
      let h = 0;
      h += Math.sin(x * 0.04) * Math.cos(z * 0.035) * 6.0;
      h += Math.sin(x * 0.08 + 1.0) * Math.cos(z * 0.07 + 2.0) * 3.0;
      h += Math.sin(x * 0.15 + 3.0) * Math.cos(z * 0.12 + 1.5) * 1.5;
      
      if (h < -0.3) continue;
      
      result.push({ position: [x, h, z], scale, key: `rock_${i}` });
    }
    return result;
  }, []);
  
  // Grass clusters
  const grassClusters = useMemo(() => {
    const result = [];
    const rng = (seed) => {
      let s = seed;
      return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    };
    const rand = rng(9999);
    
    for (let i = 0; i < 200; i++) {
      const x = (rand() - 0.5) * 120;
      const z = (rand() - 0.5) * 120;
      const riverDist = Math.abs(z - Math.sin(x * 0.06) * 8.0);
      if (riverDist < 5) continue;
      
      let h = 0;
      h += Math.sin(x * 0.04) * Math.cos(z * 0.035) * 6.0;
      h += Math.sin(x * 0.08 + 1.0) * Math.cos(z * 0.07 + 2.0) * 3.0;
      h += Math.sin(x * 0.15 + 3.0) * Math.cos(z * 0.12 + 1.5) * 1.5;
      
      if (h < 0 || h > 6) continue;
      
      result.push([x, h + 0.05, z]);
    }
    return result;
  }, []);

  // Animate water
  useFrame((state) => {
    if (waterRef.current) {
      waterRef.current.material.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  // Theme-based sky color
  let fogColor = '#1a1a2e';
  if (activeTheme === 'SOLAR_DAWN') fogColor = '#2d1b00';
  else if (activeTheme === 'TEMPEST_CYAN') fogColor = '#0a2a33';
  else if (activeTheme === 'SHADOW_VOID') fogColor = '#1a0033';

  return (
    <group>
      {/* ═══ FOG ═══ */}
      <fog attach="fog" args={[fogColor, 30, 150]} />
      
      {/* ═══ TERRAIN ═══ */}
      <mesh 
        geometry={terrainGeo} 
        rotation={[-Math.PI / 2, 0, 0]} 
        receiveShadow
      >
        <meshStandardMaterial 
          vertexColors 
          roughness={0.85} 
          metalness={0.02}
          flatShading
        />
      </mesh>
      
      {/* ═══ RIVER WATER ═══ */}
      <mesh 
        ref={waterRef}
        position={[0, -0.3, 0]} 
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[200, 12, 64, 16]} />
        <shaderMaterial
          attach="material"
          uniforms={WaterMaterial.uniforms}
          vertexShader={WaterMaterial.vertexShader}
          fragmentShader={WaterMaterial.fragmentShader}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* ═══ TREES ═══ */}
      {trees.map((t) => (
        <AnimeTree key={t.key} position={t.position} scale={t.scale} type={t.type} />
      ))}
      
      {/* ═══ ROCKS ═══ */}
      {rocks.map((r) => (
        <StylizedRock key={r.key} position={r.position} scale={r.scale} />
      ))}
      
      {/* ═══ GRASS CLUSTERS ═══ */}
      {grassClusters.map((pos, i) => (
        <GrassCluster key={`grass_${i}`} position={pos} />
      ))}
    </group>
  );
}
