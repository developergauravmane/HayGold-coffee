import * as THREE from 'three';

/**
 * Generates a soft circular radial sprite texture for coffee powder & golden aroma particles.
 */
export function createSoftParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.55)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a seamless procedural crema swirl texture for the liquid espresso surface.
 */
function createCremaTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
    grad.addColorStop(0, '#c88c42');
    grad.addColorStop(0.35, '#9b6226');
    grad.addColorStop(0.72, '#5a3114');
    grad.addColorStop(1, '#2a1509');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle tiger-striping crema swirls
    ctx.strokeStyle = 'rgba(230, 199, 122, 0.25)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.arc(128, 128, 20 + i * 7.5, i * 0.4, i * 0.4 + Math.PI * 0.85);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface CoffeeEnvironmentRig {
  group: THREE.Group;
  cremaDisc: THREE.Mesh;
  pourStream: THREE.Mesh;
  steamPoints: THREE.Points;
  update: (elapsed: number) => void;
  dispose: () => void;
}

/**
 * Builds the 3D Virtual Coffee Environment:
 * - Matte obsidian ceramic espresso cup (LatheGeometry) with gold rim accent
 * - Ceramic saucer & brushed dark basalt stone plinth
 * - Animated golden-crema espresso surface
 * - Flowing liquid coffee pouring stream (TubeGeometry)
 * - Scattered roasted coffee powder ring & rising warm aroma steam particles
 */
export function buildCoffeeEnvironment(particleSprite: THREE.Texture): CoffeeEnvironmentRig {
  const group = new THREE.Group();
  group.name = 'HAYGOLD_Coffee_Environment';

  const ceramicMat = new THREE.MeshPhysicalMaterial({
    color: 0x151210,
    roughness: 0.36,
    metalness: 0.08,
    clearcoat: 0.55,
    clearcoatRoughness: 0.25,
  });

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xc9a34a,
    metalness: 0.92,
    roughness: 0.2,
    anisotropy: 0.75,
    envMapIntensity: 1.4,
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x141110,
    roughness: 0.84,
    metalness: 0.06,
  });

  // 1. Dark Basalt Stone Plinth
  const plinthGeo = new THREE.CylinderGeometry(1.75, 1.88, 0.18, 48);
  const plinth = new THREE.Mesh(plinthGeo, stoneMat);
  plinth.position.y = -1.32;
  plinth.receiveShadow = true;
  group.add(plinth);

  const plinthGoldRingGeo = new THREE.TorusGeometry(1.76, 0.016, 12, 64);
  const plinthGoldRing = new THREE.Mesh(plinthGoldRingGeo, goldMat);
  plinthGoldRing.rotation.x = Math.PI / 2;
  plinthGoldRing.position.y = -1.23;
  group.add(plinthGoldRing);

  // 2. Ceramic Saucer (LatheGeometry)
  const saucerPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.62, 0.0),
    new THREE.Vector2(0.95, 0.06),
    new THREE.Vector2(1.12, 0.15),
    new THREE.Vector2(1.12, 0.19),
    new THREE.Vector2(0.9, 0.11),
    new THREE.Vector2(0.55, 0.05),
    new THREE.Vector2(0.0, 0.05),
  ];
  const saucerGeo = new THREE.LatheGeometry(saucerPts, 48);
  const saucer = new THREE.Mesh(saucerGeo, ceramicMat);
  saucer.position.y = -1.21;
  saucer.castShadow = true;
  saucer.receiveShadow = true;
  group.add(saucer);

  // 3. Matte Espresso Cup (LatheGeometry) + Handle + Gold Rim
  const cupPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.36, 0.0),
    new THREE.Vector2(0.54, 0.24),
    new THREE.Vector2(0.66, 0.72),
    new THREE.Vector2(0.69, 0.96),
    new THREE.Vector2(0.63, 0.96),
    new THREE.Vector2(0.58, 0.68),
    new THREE.Vector2(0.47, 0.22),
    new THREE.Vector2(0.32, 0.08),
    new THREE.Vector2(0.0, 0.08),
  ];
  const cupGeo = new THREE.LatheGeometry(cupPts, 48);
  const cup = new THREE.Mesh(cupGeo, ceramicMat);
  cup.position.y = -1.14;
  cup.castShadow = true;
  cup.receiveShadow = true;
  group.add(cup);

  const cupRimGeo = new THREE.TorusGeometry(0.66, 0.016, 12, 48);
  const cupRim = new THREE.Mesh(cupRimGeo, goldMat);
  cupRim.rotation.x = Math.PI / 2;
  cupRim.position.y = -0.18;
  group.add(cupRim);

  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.64, -0.36, 0),
    new THREE.Vector3(0.95, -0.38, 0),
    new THREE.Vector3(0.94, -0.74, 0),
    new THREE.Vector3(0.56, -0.86, 0),
  ]);
  const handleGeo = new THREE.TubeGeometry(handleCurve, 24, 0.048, 12, false);
  const handle = new THREE.Mesh(handleGeo, ceramicMat);
  handle.castShadow = true;
  group.add(handle);

  // 4. Liquid Espresso Crema Surface
  const cremaTex = createCremaTexture();
  const cremaGeo = new THREE.CircleGeometry(0.6, 40);
  const cremaMat = new THREE.MeshStandardMaterial({
    map: cremaTex,
    roughness: 0.22,
    metalness: 0.1,
    envMapIntensity: 1.2,
  });
  const cremaDisc = new THREE.Mesh(cremaGeo, cremaMat);
  cremaDisc.rotation.x = -Math.PI / 2;
  cremaDisc.position.y = -0.28;
  group.add(cremaDisc);

  // 5. Silky Pouring Liquid Stream (TubeGeometry curving into cup)
  const pourCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.18, 2.2, -0.08),
    new THREE.Vector3(0.1, 1.35, -0.04),
    new THREE.Vector3(0.03, 0.55, 0.0),
    new THREE.Vector3(0.0, -0.28, 0.0),
  ]);
  const pourGeo = new THREE.TubeGeometry(pourCurve, 36, 0.042, 14, false);
  const pourMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b1c0b,
    emissive: 0x1e0c03,
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const pourStream = new THREE.Mesh(pourGeo, pourMat);
  group.add(pourStream);

  // 6. Coffee Powder Ring / Roasted Grounds around Saucer
  const powderCount = 320;
  const powderGeo = new THREE.BufferGeometry();
  const powderPos = new Float32Array(powderCount * 3);
  for (let i = 0; i < powderCount; i++) {
    const angle = (i / powderCount) * Math.PI * 2 + (i % 7) * 0.2;
    const rad = 1.15 + ((i * 37) % 100) / 180;
    powderPos[i * 3] = Math.cos(angle) * rad;
    powderPos[i * 3 + 1] = -1.21 + ((i * 13) % 10) * 0.002;
    powderPos[i * 3 + 2] = Math.sin(angle) * rad;
  }
  powderGeo.setAttribute('position', new THREE.BufferAttribute(powderPos, 3));
  const powderMat = new THREE.PointsMaterial({
    color: 0x4b2c1a,
    size: 0.045,
    map: particleSprite,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const powderPoints = new THREE.Points(powderGeo, powderMat);
  group.add(powderPoints);

  // 7. Rising Golden-Lit Aroma Steam Particles
  const steamCount = 64;
  const steamGeo = new THREE.BufferGeometry();
  const steamPos = new Float32Array(steamCount * 3);
  const steamSeeds = new Float32Array(steamCount);
  for (let i = 0; i < steamCount; i++) {
    steamSeeds[i] = Math.random();
    const ang = Math.random() * Math.PI * 2;
    const r = Math.random() * 0.38;
    steamPos[i * 3] = Math.cos(ang) * r;
    steamPos[i * 3 + 1] = -0.2 + Math.random() * 2.0;
    steamPos[i * 3 + 2] = Math.sin(ang) * r;
  }
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
  const steamMat = new THREE.PointsMaterial({
    color: 0xe6c77a,
    size: 0.16,
    map: particleSprite,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const steamPoints = new THREE.Points(steamGeo, steamMat);
  group.add(steamPoints);

  return {
    group,
    cremaDisc,
    pourStream,
    steamPoints,
    update: (elapsed: number) => {
      cremaDisc.rotation.z = elapsed * 0.18;
      // Subtle pour stream ripple
      const pulse = 1 + Math.sin(elapsed * 7.5) * 0.06;
      pourStream.scale.set(pulse, 1, pulse);

      // Animate rising steam wisps
      const posAttr = steamGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < steamCount; i++) {
        const seed = steamSeeds[i];
        const cycle = (elapsed * 0.32 + seed) % 1;
        const y = -0.22 + cycle * 2.15;
        const swirl = elapsed * 0.7 + seed * Math.PI * 4;
        const radius = 0.08 + cycle * 0.42;
        posAttr.setXYZ(i, Math.cos(swirl) * radius, y, Math.sin(swirl) * radius);
      }
      posAttr.needsUpdate = true;
    },
    dispose: () => {
      plinthGeo.dispose();
      plinthGoldRingGeo.dispose();
      saucerGeo.dispose();
      cupGeo.dispose();
      cupRimGeo.dispose();
      handleGeo.dispose();
      cremaGeo.dispose();
      pourGeo.dispose();
      powderGeo.dispose();
      steamGeo.dispose();
      ceramicMat.dispose();
      goldMat.dispose();
      stoneMat.dispose();
      cremaTex.dispose();
      cremaMat.dispose();
      pourMat.dispose();
      powderMat.dispose();
      steamMat.dispose();
    },
  };
}
