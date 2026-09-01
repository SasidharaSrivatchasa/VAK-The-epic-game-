import * as THREE from 'three';

/**
 * Creates high-detail procedural textures in memory using HTML5 Canvas
 * Generates realistic Stone, Water Normal, Glowing Rune, and Wood Bark maps.
 */

export function createAncientStoneTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Base dark granite
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 512);

  // Noise & stone grain
  for (let i = 0; i < 20000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const gray = Math.floor(Math.random() * 30 + 15);
    ctx.fillStyle = `rgb(${gray},${gray + 5},${gray + 15})`;
    ctx.fillRect(x, y, Math.random() * 3 + 1, Math.random() * 3 + 1);
  }

  // Stone fissures and ancient cracks
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
  ctx.lineWidth = 1.5;
  for (let c = 0; c < 12; c++) {
    ctx.beginPath();
    let cx = Math.random() * 512;
    let cy = Math.random() * 512;
    ctx.moveTo(cx, cy);
    for (let s = 0; s < 6; s++) {
      cx += (Math.random() - 0.5) * 60;
      cy += (Math.random() - 0.5) * 60;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createRuneEmissiveTexture(runeColor = '#38bdf8') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 512, 512);

  // Draw ancient glowing glyph grid
  ctx.fillStyle = runeColor;
  ctx.font = 'bold 24px monospace';
  ctx.textAlign = 'center';

  const glyphs = ['వాక్', '光', '嵐', '闇', '432Hz', 'Ω', 'Ψ', 'శక్తి', 'కైటో', '龍', '神', '魂'];
  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 6; col++) {
      const g = glyphs[(row * 6 + col) % glyphs.length];
      ctx.globalAlpha = Math.random() * 0.7 + 0.3;
      ctx.fillText(g, col * 85 + 45, row * 50 + 40);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createWaterNormalTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#8080ff';
  ctx.fillRect(0, 0, 256, 256);

  // Wave normal disturbance
  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = Math.floor(Math.random() * 60 + 90);
    const g = Math.floor(Math.random() * 60 + 90);
    ctx.fillStyle = `rgb(${r},${g},255)`;
    ctx.beginPath();
    ctx.arc(x, y, Math.random() * 6 + 2, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  return texture;
}

export function createBioluminescentBarkTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Dark organic wood bark
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(0, 0, 512, 512);

  // Bark grain lines
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 3;
  for (let x = 0; x < 512; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 20, 150, x - 20, 350, x, 512);
    ctx.stroke();
  }

  // Glowing moss veins
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
  ctx.lineWidth = 2;
  for (let v = 0; v < 8; v++) {
    ctx.beginPath();
    let vx = Math.random() * 512;
    ctx.moveTo(vx, 0);
    ctx.bezierCurveTo(vx + 40, 200, vx - 40, 350, vx + 10, 512);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
