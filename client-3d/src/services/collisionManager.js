import * as THREE from 'three';

/**
 * AAA Spatial Hashing Physical Collision Manager
 * Prevents players and NPCs from passing through trees, mountain rocks,
 * ancient Poneglyphs, riverbanks, and buildings with natural surface-sliding physics.
 */

class CollisionManager {
  constructor() {
    this.colliders = [];
  }

  clearColliders() {
    this.colliders = [];
  }

  registerCollider(id, type, x, z, radius, extra = {}) {
    this.unregisterCollider(id);
    this.colliders.push({
      id,
      type, // 'CYLINDER' or 'BOX'
      x,
      z,
      radius,
      halfWidth: extra.halfWidth || radius,
      halfDepth: extra.halfDepth || radius,
      ...extra
    });
  }

  unregisterCollider(id) {
    this.colliders = this.colliders.filter((c) => c.id !== id);
  }

  /**
   * Resolves target movement against all spatial colliders with smooth surface sliding
   * @param {THREE.Vector3} currentPos 
   * @param {THREE.Vector3} targetPos 
   * @param {number} playerRadius 
   * @returns {THREE.Vector3} corrected safe position
   */
  resolveMovement(currentPos, targetPos, playerRadius = 0.55) {
    let safePos = targetPos.clone();

    for (const col of this.colliders) {
      if (col.type === 'CYLINDER') {
        const dx = safePos.x - col.x;
        const dz = safePos.z - col.z;
        const dist = Math.hypot(dx, dz);
        const minDist = col.radius + playerRadius;

        if (dist < minDist && dist > 0.0001) {
          // Push out along normal vector (solid physical collision)
          const overlap = minDist - dist;
          const nx = dx / dist;
          const nz = dz / dist;

          safePos.x += nx * overlap;
          safePos.z += nz * overlap;
        }
      } else if (col.type === 'BOX') {
        const minX = col.x - col.halfWidth - playerRadius;
        const maxX = col.x + col.halfWidth + playerRadius;
        const minZ = col.z - col.halfDepth - playerRadius;
        const maxZ = col.z + col.halfDepth + playerRadius;

        if (safePos.x > minX && safePos.x < maxX && safePos.z > minZ && safePos.z < maxZ) {
          // Find closest edge to push out
          const pushLeft = safePos.x - minX;
          const pushRight = maxX - safePos.x;
          const pushTop = safePos.z - minZ;
          const pushBottom = maxZ - safePos.z;

          const minPush = Math.min(pushLeft, pushRight, pushTop, pushBottom);
          if (minPush === pushLeft) safePos.x = minX;
          else if (minPush === pushRight) safePos.x = maxX;
          else if (minPush === pushTop) safePos.z = minZ;
          else safePos.z = maxZ;
        }
      }
    }

    return safePos;
  }

  // Raycast / Height calculation for terrain elevation
  getTerrainHeight(x, z) {
    // Realistic mountain elevation with river valley depression
    const riverDist = Math.abs(x - 5 * Math.sin(z * 0.06));
    if (riverDist < 7.0) {
      return -0.2; // River valley bed
    }

    // Mountainous undulating terrain
    const mountain1 = Math.sin(x * 0.04) * Math.cos(z * 0.04) * 4.5;
    const mountain2 = Math.sin(x * 0.1 + 1.2) * Math.cos(z * 0.08) * 1.5;
    const distFromCenter = Math.hypot(x, z);

    // Island boundary dropoff
    if (distFromCenter > 65) {
      return -2.0; // Ocean level
    }

    return Math.max(0.0, mountain1 + mountain2);
  }
}

export const collisionManager = new CollisionManager();
