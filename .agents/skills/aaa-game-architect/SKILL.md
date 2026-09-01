---
name: aaa-game-architect
description: >-
  Master-level architecture, C++ engineering, and production workflows for AAA open-world RPGs
  and photorealistic games. Use when designing game engine architecture, Unreal Engine 5
  rendering pipelines (Lumen, Nanite, Substrate, VSM), Mass AI entity systems, procedural
  world generation (PCG/Houdini), physics simulations (Chaos), motion matching locomotion,
  or seamless cinematic camera transitions for PC, PS5, and Xbox Series X.
---

# AAA Game Architect

Master technical director and engine architecture guidelines for building photorealistic, physically simulated AAA open-world RPGs on PC, PlayStation 5, and Xbox Series X.

## When to Use
Use this skill when:
- Designing core game engine architecture, multi-subsystem C++ frameworks, and data-oriented pipelines.
- Implementing Unreal Engine 5 rendering and lighting setups (Lumen Hardware Ray Tracing, Substrate multi-layer materials, Nanite geometry, Virtual Shadow Maps).
- Building large-scale Mass AI entity ecosystems and crowd/fauna simulations using ECS patterns.
- Developing procedural world generation pipelines (PCG Framework, Houdini terrain erosion, World Partition).
- Architecting responsive character controllers using Motion Matching, Pose Search, Full-Body IK, and physical animation.
- Creating seamless in-engine cinematic transitions without camera cuts or screen fades.
- Optimizing frame budgets (60 FPS on consoles, high-refresh on PC) across CPU, GPU, and memory bandwidth.

---

## Core Architectural Workflows

### 1. Rendering and Physical Shading Pipeline
- **Substrate Multi-Layer Materials:** Construct materials using layered physical slabs (dielectric base, subsurface scattering absorption, dual-roughness specular lobes, dynamic wetness coatings) rather than legacy single-layer PBR shaders.
- **Lumen Hardware Ray Tracing (HWRT):** Configure BVH mesh distance fields and inline ray tracing targeting 60 FPS console budgets with Variable Rate Shading (VRS) and TSR/DLSS/FSR upscaling.
- **Dynamic Atmosphere:** Drive Rayleigh/Mie atmospheric scattering, volumetric clouds, and heterogeneous fog volumes dynamically through centralized weather parameter collections.

### 2. Mass AI Ecosystem and ECS Framework
- **Data-Oriented Entity Component System (ECS):** Implement Mass Framework (`MassEntity`) to decouple state data from execution logic:
  - Store entity attributes in packed memory fragments (`FMassFragment`) such as vitals, velocities, and perception tags.
  - Execute behavior in parallel, SIMD-friendly worker processors (`UMassProcessor`) over entity chunks.
- **Hierarchical LOD Processing:**
  - **LOD 0 (Near):** Full skeletal mesh actor with facial rigs, ragdoll physics, and StateTree AI.
  - **LOD 1 (Mid):** Vertex Animation Textures (VAT) on instanced static meshes with simplified collision.
  - **LOD 2 (Far):** Pure mathematical vector simulation ticking at reduced frequencies.
- **Smart Objects:** Define environment interaction anchors (feeding grounds, perches, workbenches) reserved dynamically by Mass AI agents via spatial hashing.

### 3. Procedural World Generation (PCG) & Streaming
- **World Partitioning:** Divide open worlds into dynamic streaming cells (64m to 256m) managed through runtime data layers and hierarchical LOD (HLOD) meshes.
- **PCG Graph Rules:**
  - Sample terrain heightmaps and slope angles with Poisson 2D spatial samplers to avoid mesh interpenetration.
  - Modulate point density and mesh selection via slope angles, moisture maps, and proximity splines (roads, rivers, structures).
  - Pack static geometry into Nanite Hierarchical Instanced Static Meshes (HISM).

### 4. Player Kinematics, Motion Matching & Physics
- **Motion Matching & Pose Search:** Sample user input trajectory vectors against a pre-indexed mocap pose database every frame to select continuous locomotion poses without transition blend artifacts.
- **Full-Body IK (FBIK) & Control Rig:** Dynamically align feet, knees, spine, and hands to terrain slopes, stairs, and adjacent physical obstacles.
- **Physical Animation & Active Ragdoll:** Layer physics motors (`UPhysicalAnimationComponent`) beneath skeletal animations so impacts, recoil, and explosions realistically deflect character bones before easing back to target keyframes.

### 5. Seamless In-Engine Cinematic Director
- **No-Cut Transitions:** Blend active gameplay cameras into Level Sequences using cubic interpolation curves (`SetViewTargetWithBlend`) on an intermediary transition camera.
- **Actor State Preservation:** Retain dynamic character states (attachments, surface dirt/blood masks, cloth simulation velocities, weapon sockets) during cinematic handoffs.
- **Time and Lighting Synchronization:** Synchronize weather state, sun elevation, and light directional vectors between Sequencer tracks and runtime environmental managers.

---

## Hardware Budgets and Targets

| Platform | Target Resolution & Frame Rate | GPU Frame Budget | CPU Game Thread Budget | Key Rendering Features |
| :--- | :--- | :--- | :--- | :--- |
| **PS5 & Xbox Series X** | Dynamic 1440p–1800p upscaled to 4K @ 60 FPS (TSR / FSR) | $\le 16.0\text{ ms}$ | $\le 12.0\text{ ms}$ | Lumen HWRT, Nanite Meshes, VSM, Substrate SSS |
| **High-End PC** | Native 4K @ 90–120+ FPS (DLSS 3.5 Frame Gen) | Custom | Multithreaded TaskGraph | Max Nanite Draw Distances, Full Ray Tracing, Max Volumetrics |

---

## Gotchas and Best Practices
- Avoid placing heavy game logic on tick functions in actor classes; move repetitive calculations to C++ Mass processors or asynchronous task graphs.
- Never use complex skeletal meshes for distant background crowds; enforce Mass LOD representation transitions early in development.
- Ensure all collision geometry uses explicit Chaos physical materials to avoid ungrounded physics behaviors.
- Validate that all Substrate material graphs are compiled with appropriate complexity caps to stay within ray tracing performance thresholds.
