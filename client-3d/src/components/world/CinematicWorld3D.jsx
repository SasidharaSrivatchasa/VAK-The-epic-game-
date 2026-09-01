import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';

/* ═══════════════════════════════════════════════════════════════
   CINEMATIC DARK FANTASY WORLD — LUSH & VIBRANT
   Complete rebuild for reference-image-matching aesthetic:
     - Bright emerald terrain with visible depth
     - Dense lush forest canopy (80+ trees)
     - Gothic castles within fog visibility
     - Floating islands with glowing waterfalls (closer)
     - Vibrant cyan crystals (5x emissive)
     - Wildflower ground cover, mossy boulders
     - Dual moons in visible aurora sky
     - Volumetric god rays from moons
   ═══════════════════════════════════════════════════════════════ */

// ──────────────────────── GLSL AURORA BOREALIS SHADER ────────────────────────
const AuroraShader = {
  uniforms: {
    uTime: { value: 0 },
    uColorBase: { value: new THREE.Color('#0c1a3a') },
    uColorAurora1: { value: new THREE.Color('#00f0ff') },
    uColorAurora2: { value: new THREE.Color('#05ffa1') }
  },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vWorldPosition;
    void main() {
      vUv = uv;
      vec4 worldPosition = modelMatrix * vec4(position, 1.0);
      vWorldPosition = worldPosition.xyz;
      gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uColorBase;
    uniform vec3 uColorAurora1;
    uniform vec3 uColorAurora2;
    varying vec2 vUv;
    varying vec3 vWorldPosition;

    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

    float snoise(vec3 v) {
      const vec2 C = vec2(1.0/6.0, 1.0/3.0);
      const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
      vec3 i  = floor(v + dot(v, C.yyy));
      vec3 x0 = v - i + dot(i, C.xxx);
      vec3 g = step(x0.yzx, x0.xyz);
      vec3 l = 1.0 - g;
      vec3 i1 = min(g.xyz, l.zxy);
      vec3 i2 = max(g.xyz, l.zxy);
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy;
      vec3 x3 = x0 - D.yyy;
      i = mod289(i);
      vec4 p = permute(permute(permute(
                 i.z + vec4(0.0, i1.z, i2.z, 1.0))
               + i.y + vec4(0.0, i1.y, i2.y, 1.0))
               + i.x + vec4(0.0, i1.x, i2.x, 1.0));
      float n_ = 0.142857142857;
      vec3 ns = n_ * D.wyz - D.xzx;
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_);
      vec4 x = x_ * ns.x + ns.yyyy;
      vec4 y = y_ * ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);
      vec4 b0 = vec4(x.xy, y.xy);
      vec4 b1 = vec4(x.zw, y.zw);
      vec4 s0 = floor(b0)*2.0 + 1.0;
      vec4 s1 = floor(b1)*2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
      vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
      vec3 p0 = vec3(a0.xy, h.x);
      vec3 p1 = vec3(a0.zw, h.y);
      vec3 p2 = vec3(a1.xy, h.z);
      vec3 p3 = vec3(a1.zw, h.w);
      vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
      p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
      vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
      m = m * m;
      return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
    }

    void main() {
      float elevation = normalize(vWorldPosition).y;

      // Richer base sky — visible dark blue gradient, NOT black
      vec3 horizonColor = vec3(0.06, 0.10, 0.22);  // Dark blue at horizon
      vec3 zenithColor = uColorBase;                 // Deep sky blue at top
      vec3 skyCol = mix(horizonColor, zenithColor, clamp(elevation * 1.5 + 0.3, 0.0, 1.0));

      // Subtle warm glow at bottom horizon
      float horizonGlow = 1.0 - smoothstep(-0.05, 0.2, elevation);
      skyCol += vec3(0.08, 0.04, 0.02) * horizonGlow;

      vec2 st = normalize(vWorldPosition).xz;
      float time = uTime * 0.12;
      float n1 = snoise(vec3(st * 3.5, time));
      float n2 = snoise(vec3(st * 7.0 + n1, time * 1.4));

      // Brighter, wider aurora bands (3x previous intensity)
      float auroraBand = smoothstep(0.25, 0.8, sin(st.x * 6.0 + n2 * 3.5 + time * 2.5));
      auroraBand *= smoothstep(0.1, 0.45, elevation) * smoothstep(0.9, 0.55, elevation);

      // Second aurora layer for depth
      float auroraBand2 = smoothstep(0.3, 0.75, sin(st.x * 9.0 + n1 * 2.0 + time * 1.8));
      auroraBand2 *= smoothstep(0.2, 0.5, elevation) * smoothstep(0.85, 0.6, elevation) * 0.4;

      vec3 auroraCol = mix(uColorAurora1, uColorAurora2, snoise(vec3(st * 2.0, time * 0.5)) * 0.5 + 0.5);
      vec3 finalColor = skyCol + (auroraCol * (auroraBand + auroraBand2) * 3.0);

      // Subtle scattered stars
      float starNoise = snoise(vec3(st * 80.0, 0.0));
      float stars = smoothstep(0.92, 0.95, starNoise) * smoothstep(0.2, 0.5, elevation);
      finalColor += vec3(stars * 0.8);

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};

// ──────────────────────── LUSH PROCEDURAL TERRAIN ────────────────────────
function generateCinematicTerrain(size, segments, themeData = {}) {
  const geo = new THREE.PlaneGeometry(size, size, segments, segments);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  // VIVID GREENS — visible emerald, not dark murk
  const cGrass = new THREE.Color(themeData.terrainMossColor || '#2d6b3a');
  const cCliff = new THREE.Color(themeData.terrainRockColor || '#4a5568');
  const cStone = new THREE.Color(themeData.terrainPeakColor || '#6b7280');

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getY(i);

    let h = 0;
    let n1 = Math.sin(x * 0.02) * Math.cos(z * 0.025) * 15.0;
    let n2 = -Math.abs(Math.sin(x * 0.05 + 1.2) * Math.cos(z * 0.06 + 0.5)) * 8.0;
    let n3 = Math.sin(x * 0.15 + 3.0) * Math.cos(z * 0.12 + 1.5) * 2.0;
    let n4 = Math.sin(x * 0.4) * Math.cos(z * 0.4) * 0.5;
    h = n1 + n2 + n3 + n4;

    const distFromCenter = Math.sqrt(x * x + z * z);
    const clearingFactor = Math.max(0, 1.0 - distFromCenter / 40.0);
    h = THREE.MathUtils.lerp(h, (Math.sin(x * 0.1) * 0.5 - 2.0), Math.pow(clearingFactor, 1.5));
    pos.setZ(i, h);

    let finalColor;
    if (h < 1.0) {
      // Lush grass with rich variation
      finalColor = cGrass.clone();
      const v = (Math.sin(x * 0.4) * Math.cos(z * 0.4)) * 0.06;
      finalColor.r += v * 0.5;
      finalColor.g += v * 2.0;
      finalColor.b += v * 0.3;
      // Warm moss patches
      const mossNoise = Math.sin(x * 0.8 + z * 0.6) * 0.5 + 0.5;
      if (mossNoise > 0.7) {
        finalColor.r += 0.02;
        finalColor.g += 0.06;
      }
    } else if (h < 7.0) {
      finalColor = cCliff.clone();
      // Add subtle green moss on cliffs
      const mossAmount = Math.max(0, 1.0 - (h - 1.0) / 3.0) * 0.15;
      finalColor.g += mossAmount;
    } else {
      finalColor = cStone.clone();
    }

    colors[i * 3] = THREE.MathUtils.clamp(finalColor.r, 0, 1);
    colors[i * 3 + 1] = THREE.MathUtils.clamp(finalColor.g, 0, 1);
    colors[i * 3 + 2] = THREE.MathUtils.clamp(finalColor.b, 0, 1);
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

// ──────────────────────── GOTHIC CASTLE CITADEL SPIRES ────────────────────────
function GothicCitadelComplex({ position, scale = 1 }) {
  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Central Grand Spire */}
      <mesh position={[0, 20, 0]} castShadow>
        <cylinderGeometry args={[1.5, 4.5, 40, 12]} />
        <meshStandardMaterial color="#2d3748" roughness={0.7} metalness={0.3} />
      </mesh>
      {/* Sharp Spire Cone */}
      <mesh position={[0, 48, 0]} castShadow>
        <coneGeometry args={[2.0, 16, 12]} />
        <meshStandardMaterial color="#1a2332" roughness={0.5} metalness={0.6} />
      </mesh>
      {/* Beacon Fire at Spire Peak */}
      <pointLight position={[0, 56, 0]} color="#ff8833" intensity={3.0} distance={40} decay={2} />
      <mesh position={[0, 56, 0]}>
        <sphereGeometry args={[0.8, 8, 8]} />
        <meshStandardMaterial color="#ff8833" emissive="#ff6600" emissiveIntensity={4.0} />
      </mesh>

      {/* Flanking Secondary Towers */}
      {[-8, 8].map((xOff, i) => (
        <group key={`tower_${i}`} position={[xOff, 12, (i === 0 ? -4 : 4)]}>
          <mesh castShadow>
            <cylinderGeometry args={[1.2, 2.8, 26, 8]} />
            <meshStandardMaterial color="#3d4a5e" roughness={0.75} metalness={0.25} />
          </mesh>
          <mesh position={[0, 18, 0]} castShadow>
            <coneGeometry args={[1.6, 10, 8]} />
            <meshStandardMaterial color="#1a2332" roughness={0.5} metalness={0.6} />
          </mesh>
          {/* Glowing Cathedral Windows — bright warm */}
          {[2, 6, 10].map((wy, wi) => (
            <mesh key={`win_${wi}`} position={[0, wy, 1.3]}>
              <boxGeometry args={[0.5, 1.4, 0.1]} />
              <meshStandardMaterial color="#ffdd88" emissive="#ffaa44" emissiveIntensity={3.0} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Massive Castle Bastion / Wall Base */}
      <mesh position={[0, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[26, 10, 16]} />
        <meshStandardMaterial color="#2d3748" roughness={0.85} metalness={0.2} />
      </mesh>
      {/* Crenellations */}
      {[-11, -7, -3, 1, 5, 9].map((cx, idx) => (
        <mesh key={`cren_${idx}`} position={[cx, 9.6, 8.1]} castShadow>
          <boxGeometry args={[1.4, 1.2, 0.6]} />
          <meshStandardMaterial color="#3d4a5e" roughness={0.8} />
        </mesh>
      ))}
      {/* Gate Arch */}
      <mesh position={[0, 2, 8.1]}>
        <boxGeometry args={[4, 5, 0.3]} />
        <meshStandardMaterial color="#1a2332" roughness={0.9} />
      </mesh>
      {/* Gate Warm Interior Glow */}
      <pointLight position={[0, 3, 9]} color="#ff9944" intensity={2.0} distance={15} decay={2} />
    </group>
  );
}

// ──────────────────────── CASCADING VOLUMETRIC WATERFALL ────────────────────────
function CascadingWaterfall({ position, height = 30, width = 6 }) {
  const waterRef = useRef();

  useFrame((state, delta) => {
    if (waterRef.current) {
      waterRef.current.material.map.offset.y -= delta * 1.8;
    }
  });

  const waterTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 128, 256);
    grad.addColorStop(0, '#66ddff');
    grad.addColorStop(0.3, '#ffffff');
    grad.addColorStop(0.6, '#88eeff');
    grad.addColorStop(1, '#44bbdd');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);

    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillRect(Math.random() * 128, Math.random() * 256, 3, 25);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 3);
    return tex;
  }, []);

  return (
    <group position={position}>
      {/* Waterfall Vertical Ribbon — bright & glowing */}
      <mesh ref={waterRef} position={[0, -height / 2, 0]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={waterTexture}
          color="#ccffff"
          emissive="#22aacc"
          emissiveIntensity={1.2}
          transparent
          opacity={0.92}
          roughness={0.05}
          metalness={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Bright Cyan Glow Light from Waterfall */}
      <pointLight position={[0, -height / 2, 2]} color="#00ddff" intensity={3.0} distance={20} decay={2} />
      {/* Foam Mist Pool at Base */}
      <mesh position={[0, -height + 0.5, 1]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[width * 1.2, 16]} />
        <meshStandardMaterial color="#ccffff" emissive="#44ddff" emissiveIntensity={0.5} transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

// ──────────────────────── LUSH CANOPY FANTASY TREE ────────────────────────
function LushFantasyTree({ position, scale = 1, variant = 0 }) {
  // Rich visible greens with variation
  const leafColors = ['#2d8a4e', '#3ba55d', '#228b22', '#2e7d32', '#1b5e20'];
  const c1 = leafColors[variant % leafColors.length];
  const c2 = leafColors[(variant + 1) % leafColors.length];
  const c3 = leafColors[(variant + 2) % leafColors.length];

  return (
    <group position={position} scale={[scale, scale, scale]} rotation={[0, Math.random() * Math.PI * 2, 0]}>
      {/* Root Flare */}
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.5, 0.9, 0.6, 8]} />
        <meshStandardMaterial color="#5c3d1e" roughness={0.92} />
      </mesh>
      {/* Gnarled Ancient Trunk — warm brown, visible */}
      <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.25, 0.55, 5.0, 8]} />
        <meshStandardMaterial color="#5c3d1e" roughness={0.9} />
      </mesh>
      {/* Major Branch */}
      <mesh position={[0.6, 4.0, 0.3]} rotation={[0.3, 0, 0.5]} castShadow>
        <cylinderGeometry args={[0.08, 0.15, 2.0, 6]} />
        <meshStandardMaterial color="#4a3015" roughness={0.9} />
      </mesh>

      {/* Lush Green Leaf Canopies (Multi-layered, bright visible greens) */}
      <mesh position={[0, 5.5, 0]} castShadow>
        <dodecahedronGeometry args={[2.5, 1]} />
        <meshStandardMaterial color={c1} roughness={0.75} />
      </mesh>
      <mesh position={[0.9, 6.5, 0.5]} castShadow>
        <dodecahedronGeometry args={[1.8, 1]} />
        <meshStandardMaterial color={c2} roughness={0.75} />
      </mesh>
      <mesh position={[-0.8, 6.2, -0.6]} castShadow>
        <dodecahedronGeometry args={[1.7, 1]} />
        <meshStandardMaterial color={c3} roughness={0.75} />
      </mesh>
      <mesh position={[0.2, 7.0, -0.3]} castShadow>
        <dodecahedronGeometry args={[1.3, 1]} />
        <meshStandardMaterial color={c1} roughness={0.75} />
      </mesh>

      {/* Hanging Vines — multiple strands */}
      {[-0.9, -0.3, 0.5, 0.8].map((vx, vi) => (
        <mesh key={`vine_${vi}`} position={[vx, 3.5, 0.4 * (vi % 2 === 0 ? 1 : -1)]}>
          <cylinderGeometry args={[0.03, 0.015, 2.2 + vi * 0.3, 4]} />
          <meshStandardMaterial color="#2e6b38" roughness={0.95} />
        </mesh>
      ))}

      {/* Bioluminescent Flowers on Branches */}
      {variant % 3 === 0 && (
        <>
          <mesh position={[-0.6, 5.0, 0.8]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial color="#ff69b4" emissive="#ff69b4" emissiveIntensity={2.0} />
          </mesh>
          <mesh position={[0.7, 5.5, -0.5]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#da70d6" emissive="#da70d6" emissiveIntensity={2.0} />
          </mesh>
        </>
      )}
    </group>
  );
}

// ──────────────────────── GLOWING CYAN CRYSTAL CLUSTER ────────────────────────
function GlowingCrystalCluster({ position, scale = 1, color = '#00f7ff' }) {
  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Central Large Crystal Spire */}
      <mesh position={[0, 1.0, 0]} rotation={[0.1, 0.2, -0.05]} castShadow>
        <octahedronGeometry args={[0.5, 0]} scale={[0.8, 2.6, 0.8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={5.0}
          roughness={0.05}
          metalness={0.9}
        />
      </mesh>
      {/* Flanking Shards */}
      <mesh position={[-0.4, 0.6, 0.2]} rotation={[-0.3, 0.1, 0.4]} castShadow>
        <octahedronGeometry args={[0.35, 0]} scale={[0.7, 1.8, 0.7]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={4.0} roughness={0.05} metalness={0.9} />
      </mesh>
      <mesh position={[0.4, 0.5, -0.2]} rotation={[0.3, -0.2, -0.35]} castShadow>
        <octahedronGeometry args={[0.3, 0]} scale={[0.7, 1.6, 0.7]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={3.5} roughness={0.05} metalness={0.9} />
      </mesh>
      <mesh position={[0.15, 0.3, 0.35]} rotation={[0.2, 0.4, 0.15]} castShadow>
        <octahedronGeometry args={[0.22, 0]} scale={[0.6, 1.4, 0.6]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={3.0} roughness={0.05} metalness={0.9} />
      </mesh>
      {/* Bright Point Light from Crystal Core */}
      <pointLight color={color} intensity={4.0} distance={18} decay={2} />
    </group>
  );
}

// ──────────────────────── WILDFLOWER PATCH ────────────────────────
function WildflowerPatch({ position }) {
  const flowerColors = ['#ec4899', '#a855f7', '#f43f5e', '#fb923c', '#e879f9', '#f9a8d4'];
  return (
    <group position={position}>
      {Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        const r = 0.2 + Math.random() * 0.4;
        return (
          <group key={`fl_${i}`} position={[Math.cos(angle) * r, 0.05, Math.sin(angle) * r]}>
            {/* Stem */}
            <mesh position={[0, 0.08, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.16, 4]} />
              <meshStandardMaterial color="#2e6b38" />
            </mesh>
            {/* Bloom */}
            <mesh position={[0, 0.18, 0]}>
              <sphereGeometry args={[0.04 + Math.random() * 0.03, 8, 8]} />
              <meshStandardMaterial
                color={flowerColors[i % flowerColors.length]}
                emissive={flowerColors[i % flowerColors.length]}
                emissiveIntensity={0.5}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// ──────────────────────── MOSSY BOULDER ────────────────────────
function MossyBoulder({ position, scale = 1 }) {
  return (
    <group position={position} scale={[scale, scale, scale]}>
      <mesh castShadow receiveShadow>
        <dodecahedronGeometry args={[0.6, 0]} />
        <meshStandardMaterial color="#4a5e52" roughness={0.92} />
      </mesh>
      {/* Moss Cap */}
      <mesh position={[0, 0.35, 0]}>
        <sphereGeometry args={[0.45, 8, 4, 0, Math.PI * 2, 0, Math.PI / 3]} />
        <meshStandardMaterial color="#3a7a4a" roughness={0.95} />
      </mesh>
    </group>
  );
}

// ──────────────────────── MOUNTAIN RIDGE SILHOUETTE ────────────────────────
function MountainRidge({ position, width = 80, height = 35 }) {
  const ridgeGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const segments = 20;
    shape.moveTo(-width / 2, 0);
    for (let i = 0; i <= segments; i++) {
      const x = -width / 2 + (width * i) / segments;
      const h = height * (0.5 + 0.5 * Math.sin(i * 0.8 + 1.2))
              * (0.6 + 0.4 * Math.cos(i * 0.5 + 0.7))
              + Math.sin(i * 2.3) * height * 0.15;
      shape.lineTo(x, Math.max(h, 2));
    }
    shape.lineTo(width / 2, 0);
    shape.lineTo(-width / 2, 0);
    const extrudeSettings = { depth: 8, bevelEnabled: false };
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }, [width, height]);

  return (
    <mesh geometry={ridgeGeo} position={position} castShadow>
      <meshStandardMaterial color="#1a2d40" roughness={0.9} metalness={0.1} />
    </mesh>
  );
}

// ──────────────────────── VOLUMETRIC GOD RAY ────────────────────────
function GodRay({ position, color = '#88ccff', height = 60, radius = 8 }) {
  return (
    <mesh position={position} rotation={[0, 0, 0]}>
      <coneGeometry args={[radius, height, 16, 1, true]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.04}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

// ──────────────────────── MAIN CINEMATIC WORLD COMPONENT ────────────────────────
export function CinematicWorld3D({ activeTheme, activeThemeData = {} }) {
  const skyMatRef = useRef();

  const terrainGeo = useMemo(() => generateCinematicTerrain(250, 256, activeThemeData), [activeThemeData]);

  // Dense scatter — 80+ trees, 35+ crystals, many flowers, mossy boulders
  const environmentAssets = useMemo(() => {
    const crystals = [];
    const trees = [];
    const flowers = [];
    const boulders = [];

    const rng = (seed) => {
      let s = seed;
      return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
    };
    const rand = rng(9999);

    // Dense tree forest — 85 trees
    for (let i = 0; i < 85; i++) {
      const x = (rand() - 0.5) * 140;
      const z = (rand() - 0.5) * 140;
      const dist = Math.sqrt(x * x + z * z);
      if (dist > 8) {
        trees.push({ pos: [x, 0, z], scale: 0.9 + rand() * 1.0, variant: i });
      }
    }

    // Dense crystals — 38 clusters
    for (let i = 0; i < 38; i++) {
      const x = (rand() - 0.5) * 120;
      const z = (rand() - 0.5) * 120;
      const dist = Math.sqrt(x * x + z * z);
      if (dist > 6) {
        crystals.push({ pos: [x, 0.2, z], scale: 0.5 + rand() * 1.0 });
      }
    }

    // Wildflower patches — 50 clusters
    for (let i = 0; i < 50; i++) {
      const x = (rand() - 0.5) * 100;
      const z = (rand() - 0.5) * 100;
      const dist = Math.sqrt(x * x + z * z);
      if (dist > 5) {
        flowers.push({ pos: [x, 0, z] });
      }
    }

    // Mossy boulders — 25
    for (let i = 0; i < 25; i++) {
      const x = (rand() - 0.5) * 110;
      const z = (rand() - 0.5) * 110;
      const dist = Math.sqrt(x * x + z * z);
      if (dist > 7) {
        boulders.push({ pos: [x, 0.2, z], scale: 0.6 + rand() * 1.2 });
      }
    }

    return { crystals, trees, flowers, boulders };
  }, []);

  useFrame((state) => {
    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  useEffect(() => {
    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uColorBase.value.set(activeThemeData.ambientLightColor || '#0c1a3a');
      skyMatRef.current.uniforms.uColorAurora1.value.set(activeThemeData.auroraColor1 || '#00f0ff');
      skyMatRef.current.uniforms.uColorAurora2.value.set(activeThemeData.auroraColor2 || '#05ffa1');
    }
  }, [activeThemeData]);

  return (
    <group>
      {/* ═══ 1. GLSL AURORA SKYBOX — BRIGHT & VISIBLE ═══ */}
      <mesh scale={[-220, -220, -220]}>
        <sphereGeometry args={[1, 32, 32]} />
        <shaderMaterial
          ref={skyMatRef}
          attach="material"
          args={[AuroraShader]}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* ═══ 2. ATMOSPHERIC FOG — REDUCED DENSITY (4x farther visibility) ═══ */}
      <fogExp2 attach="fog" args={[activeThemeData.fogColor || '#1a2844', 0.003]} />

      {/* ═══ 3. DUAL CELESTIAL MOONS (Bright & Visible) ═══ */}
      {/* Primary Massive Pale Moon with Crater Shading */}
      <group position={[-50, 75, -120]}>
        <mesh>
          <sphereGeometry args={[16, 32, 32]} />
          <meshStandardMaterial
            color="#e8edf5"
            emissive="#b8c4d8"
            emissiveIntensity={1.2}
            roughness={0.7}
          />
        </mesh>
        <pointLight color="#d4dff0" intensity={4.0} distance={200} />
      </group>

      {/* Secondary Smaller Moon */}
      <mesh position={[-15, 55, -140]}>
        <sphereGeometry args={[7, 24, 24]} />
        <meshStandardMaterial
          color="#a8d8ff"
          emissive="#60a5fa"
          emissiveIntensity={1.5}
          roughness={0.5}
        />
      </mesh>

      {/* ═══ 4. VOLUMETRIC GOD RAYS FROM MOONS ═══ */}
      <GodRay position={[-50, 45, -80]} color="#88bbff" height={80} radius={15} />
      <GodRay position={[-20, 40, -90]} color="#66ddff" height={60} radius={10} />

      {/* ═══ 5. BACKGROUND MOUNTAIN RIDGES (Silhouette Depth) ═══ */}
      <MountainRidge position={[-60, 0, -70]} width={100} height={30} />
      <MountainRidge position={[40, 0, -65]} width={80} height={25} />
      <MountainRidge position={[0, 0, -80]} width={120} height={40} />

      {/* ═══ 6. DISTANT GOTHIC CASTLE CITADEL & SPIRES (within fog visibility) ═══ */}
      <GothicCitadelComplex position={[30, 0, -45]} scale={1.3} />
      <GothicCitadelComplex position={[-55, 8, -55]} scale={1.0} />
      <GothicCitadelComplex position={[70, 5, -50]} scale={0.85} />

      {/* ═══ 7. FLOATING SKY ISLANDS & CASCADING WATERFALLS (closer) ═══ */}
      {[
        { p: [-45, 28, -35], s: 12, wf: true },
        { p: [40, 34, -40], s: 10, wf: true },
        { p: [5, 42, -50], s: 8, wf: false }
      ].map((island, idx) => (
        <group key={`float_island_${idx}`} position={island.p}>
          {/* Rocky Upper Island Base */}
          <mesh castShadow receiveShadow>
            <dodecahedronGeometry args={[island.s, 1]} />
            <meshStandardMaterial color="#2d3a4d" roughness={0.8} />
          </mesh>
          {/* Lush Green Top Soil — bright emerald */}
          <mesh position={[0, island.s * 0.5, 0]}>
            <cylinderGeometry args={[island.s * 0.8, island.s * 0.9, 1.2, 12]} />
            <meshStandardMaterial color="#2d8a4e" roughness={0.85} />
          </mesh>
          {/* Small Trees on Top of Island */}
          <LushFantasyTree position={[island.s * 0.3, island.s * 0.5 + 0.5, 0]} scale={0.5} variant={idx * 3} />
          <LushFantasyTree position={[-island.s * 0.2, island.s * 0.5 + 0.5, island.s * 0.2]} scale={0.4} variant={idx * 3 + 1} />
          {/* Hanging Roots & Vines — lighter */}
          <mesh position={[0, -island.s * 0.8, 0]}>
            <coneGeometry args={[island.s * 0.4, island.s * 1.6, 6]} />
            <meshStandardMaterial color="#2a3d2a" roughness={1.0} />
          </mesh>
          {/* Cascading Waterfall — glowing */}
          {island.wf && (
            <CascadingWaterfall position={[island.s * 0.4, 0, island.s * 0.3]} height={35} width={4.5} />
          )}
        </group>
      ))}

      {/* ═══ 8. PROCEDURAL JAGGED LUSH OVERLOOK TERRAIN ═══ */}
      <mesh geometry={terrainGeo} rotation={[-Math.PI / 2, 0, 0]} receiveShadow castShadow>
        <meshStandardMaterial vertexColors roughness={0.7} metalness={0.1} />
      </mesh>

      {/* ═══ 9. REALISTIC WATER BASIN / OCEAN — visible dark teal ═══ */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]} receiveShadow>
        <planeGeometry args={[250, 250]} />
        <MeshReflectorMaterial
          blur={[300, 100]}
          resolution={1024}
          mixBlur={1}
          mixStrength={40}
          roughness={0.06}
          depthScale={1.2}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color={activeThemeData.fogColor || '#0a2540'}
          metalness={0.6}
        />
      </mesh>

      {/* ═══ 10. DENSE LUSH VEGETATION ═══ */}
      {environmentAssets.trees.map((t, i) => (
        <LushFantasyTree key={`lt_${i}`} position={t.pos} scale={t.scale} variant={t.variant} />
      ))}
      {environmentAssets.crystals.map((c, i) => (
        <GlowingCrystalCluster key={`gc_${i}`} position={c.pos} scale={c.scale} color={activeThemeData.crystalColor || '#00f7ff'} />
      ))}
      {environmentAssets.flowers.map((f, i) => (
        <WildflowerPatch key={`wf_${i}`} position={f.pos} />
      ))}
      {environmentAssets.boulders.map((b, i) => (
        <MossyBoulder key={`mb_${i}`} position={b.pos} scale={b.scale} />
      ))}
    </group>
  );
}
