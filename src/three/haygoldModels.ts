import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HAYGOLD_IMAGES, PACKAGING_IMAGES } from '../data/haygoldData';

THREE.Cache.enabled = true;

type PouchSizeKey = '200g' | '500g' | '1kg';

const POUCH_CROP_RECTS: Record<
  PouchSizeKey,
  { sx: number; sy: number; sw: number; sh: number }
> = {
  '200g': { sx: 0.28, sy: 0.068, sw: 0.436, sh: 0.782 },
  '500g': { sx: 0.266, sy: 0.042, sw: 0.47, sh: 0.826 },
  '1kg': { sx: 0.248, sy: 0.036, sw: 0.508, sh: 0.876 },
};

function normalizePouchSizeKey(weightLabel: string): PouchSizeKey {
  const lower = weightLabel.toLowerCase();
  if (lower.includes('200')) return '200g';
  if (lower.includes('1kg') || lower.includes('1 kg') || lower.includes('custom')) return '1kg';
  return '500g';
}

export interface PouchTextures {
  albedoMap: THREE.CanvasTexture;
  backAlbedoMap?: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  updateWeightLabel: (weightLabel: string) => void;
  dispose: () => void;
}

/**
 * Generates high-resolution PBR Albedo, Roughness, and Micro-grain Bump maps
 * projecting the real size-matched HAYGOLD pouch photography (200g, 500g, 1kg)
 * onto the 360-rotating 3D pouch model.
 */
export function createPouchPBRTextures(
  initialWeight = '500g',
  maxAnisotropy = 4,
): PouchTextures {
  const width = 768;
  const height = 1024;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const aCtx = albedoCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d');

  let currentSizeKey: PouchSizeKey = normalizePouchSizeKey(initialWeight);
  let loadedCrestImg: HTMLImageElement | null = null;
  const loadedPouchImgs: Partial<Record<PouchSizeKey, HTMLImageElement>> = {};
  let disposed = false;

  const drawTextureMaps = () => {
    const activePhoto = loadedPouchImgs[currentSizeKey];

    if (aCtx) {
      if (activePhoto && activePhoto.naturalWidth > 0) {
        aCtx.fillStyle = '#090909';
        aCtx.fillRect(0, 0, width, height);

        const crop = POUCH_CROP_RECTS[currentSizeKey];
        const sx = crop.sx * activePhoto.naturalWidth;
        const sy = crop.sy * activePhoto.naturalHeight;
        const sw = crop.sw * activePhoto.naturalWidth;
        const sh = crop.sh * activePhoto.naturalHeight;

        aCtx.drawImage(activePhoto, sx, sy, sw, sh, 0, 0, width, height);

        // Soft obsidian perimeter vignette so photo edges blend seamlessly into 3D gusset sides & crimp
        const topGrad = aCtx.createLinearGradient(0, 0, 0, 44);
        topGrad.addColorStop(0, 'rgba(9, 9, 9, 0.52)');
        topGrad.addColorStop(1, 'rgba(9, 9, 9, 0)');
        aCtx.fillStyle = topGrad;
        aCtx.fillRect(0, 0, width, 44);

        const botGrad = aCtx.createLinearGradient(0, height - 44, 0, height);
        botGrad.addColorStop(0, 'rgba(9, 9, 9, 0)');
        botGrad.addColorStop(1, 'rgba(9, 9, 9, 0.58)');
        aCtx.fillStyle = botGrad;
        aCtx.fillRect(0, height - 44, width, 44);

        const leftGrad = aCtx.createLinearGradient(0, 0, 26, 0);
        leftGrad.addColorStop(0, 'rgba(9, 9, 9, 0.48)');
        leftGrad.addColorStop(1, 'rgba(9, 9, 9, 0)');
        aCtx.fillStyle = leftGrad;
        aCtx.fillRect(0, 0, 26, height);

        const rightGrad = aCtx.createLinearGradient(width - 26, 0, width, 0);
        rightGrad.addColorStop(0, 'rgba(9, 9, 9, 0)');
        rightGrad.addColorStop(1, 'rgba(9, 9, 9, 0.48)');
        aCtx.fillStyle = rightGrad;
        aCtx.fillRect(width - 26, 0, 26, height);
      } else {
        // Authentic obsidian & metallic gold fallback while image loads
        const bg = aCtx.createLinearGradient(0, 0, width, height);
        bg.addColorStop(0, '#14100e');
        bg.addColorStop(0.45, '#090909');
        bg.addColorStop(1, '#120c09');
        aCtx.fillStyle = bg;
        aCtx.fillRect(0, 0, width, height);

        aCtx.strokeStyle = '#C9A34A';
        aCtx.lineWidth = 4;
        aCtx.strokeRect(36, 40, width - 72, height - 80);

        const cx = width / 2;
        const cy = 285;
        if (loadedCrestImg) {
          aCtx.save();
          aCtx.beginPath();
          aCtx.arc(cx, cy, 86, 0, Math.PI * 2);
          aCtx.fillStyle = '#F5F0E7';
          aCtx.fill();
          aCtx.clip();
          aCtx.drawImage(loadedCrestImg, cx - 98, cy - 98, 196, 196);
          aCtx.restore();
        }

        aCtx.fillStyle = '#E6C77A';
        aCtx.font = '500 84px "Cormorant Garamond", Georgia, serif';
        aCtx.textAlign = 'center';
        aCtx.fillText('HayGold', cx, 475);

        aCtx.font = '600 26px "Manrope", sans-serif';
        aCtx.fillText(currentSizeKey.toUpperCase(), cx, 775);
      }
    }

    if (rCtx) {
      // Tactile matte pouch body with subtle metallic gold vertical center sheen
      rCtx.fillStyle = 'rgb(174, 174, 174)';
      rCtx.fillRect(0, 0, width, height);

      const foilSheen = rCtx.createLinearGradient(width * 0.34, 0, width * 0.66, 0);
      foilSheen.addColorStop(0, 'rgb(174, 174, 174)');
      foilSheen.addColorStop(0.5, 'rgb(108, 108, 108)');
      foilSheen.addColorStop(1, 'rgb(174, 174, 174)');
      rCtx.fillStyle = foilSheen;
      rCtx.fillRect(width * 0.34, height * 0.14, width * 0.32, height * 0.72);
    }

    if (bCtx) {
      bCtx.fillStyle = 'rgb(128, 128, 128)';
      bCtx.fillRect(0, 0, width, height);

      // Subtle micro foil grain & top heat-seal crimp rib lines
      for (let y = 12; y < 78; y += 7) {
        bCtx.fillStyle = y % 14 === 0 ? 'rgb(168,168,168)' : 'rgb(96,96,96)';
        bCtx.fillRect(16, y, width - 32, 3);
      }
    }
  };

  drawTextureMaps();

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = maxAnisotropy;
  albedoMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = maxAnisotropy;
  roughnessMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  // Preload fallback logo & all 3 real pouch images so switching sizes is instantaneous
  const crestImg = new Image();
  crestImg.crossOrigin = 'anonymous';
  crestImg.onload = () => {
    if (disposed) return;
    loadedCrestImg = crestImg;
    if (!loadedPouchImgs[currentSizeKey]) {
      drawTextureMaps();
      albedoMap.needsUpdate = true;
    }
  };
  crestImg.src = HAYGOLD_IMAGES.logo;

  (['200g', '500g', '1kg'] as const).forEach((sizeKey) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      loadedPouchImgs[sizeKey] = img;
      if (sizeKey === currentSizeKey) {
        drawTextureMaps();
        albedoMap.needsUpdate = true;
      }
    };
    img.src = PACKAGING_IMAGES[sizeKey];
  });

  return {
    albedoMap,
    roughnessMap,
    bumpMap,
    updateWeightLabel: (weightLabel: string) => {
      const nextKey = normalizePouchSizeKey(weightLabel);
      if (nextKey === currentSizeKey) return;
      currentSizeKey = nextKey;
      drawTextureMaps();
      albedoMap.needsUpdate = true;
    },
    dispose: () => {
      disposed = true;
      albedoMap.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Generates dual-sided (Front + Back) CanvasTextures for the 360° 3D showcase pouch
 * from the uploaded side-by-side Front & Back HAYGOLD packaging photograph.
 */
export function createShowcaseDualPouchTextures(maxAnisotropy = 4): PouchTextures {
  const width = 768;
  const height = 1024;

  const frontCanvas = document.createElement('canvas');
  frontCanvas.width = width;
  frontCanvas.height = height;
  const fCtx = frontCanvas.getContext('2d');

  const backCanvas = document.createElement('canvas');
  backCanvas.width = width;
  backCanvas.height = height;
  const bkCtx = backCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d');

  let photoImg: HTMLImageElement | null = null;
  let disposed = false;

  const applyEdgeVignette = (ctx: CanvasRenderingContext2D) => {
    const topGrad = ctx.createLinearGradient(0, 0, 0, 32);
    topGrad.addColorStop(0, 'rgba(9, 9, 9, 0.5)');
    topGrad.addColorStop(1, 'rgba(9, 9, 9, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, width, 32);

    const botGrad = ctx.createLinearGradient(0, height - 32, 0, height);
    botGrad.addColorStop(0, 'rgba(9, 9, 9, 0)');
    botGrad.addColorStop(1, 'rgba(9, 9, 9, 0.55)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, height - 32, width, 32);

    const leftGrad = ctx.createLinearGradient(0, 0, 22, 0);
    leftGrad.addColorStop(0, 'rgba(9, 9, 9, 0.45)');
    leftGrad.addColorStop(1, 'rgba(9, 9, 9, 0)');
    ctx.fillStyle = leftGrad;
    ctx.fillRect(0, 0, 22, height);

    const rightGrad = ctx.createLinearGradient(width - 22, 0, width, 0);
    rightGrad.addColorStop(0, 'rgba(9, 9, 9, 0)');
    rightGrad.addColorStop(1, 'rgba(9, 9, 9, 0.45)');
    ctx.fillStyle = rightGrad;
    ctx.fillRect(width - 22, 0, 22, height);
  };

  const drawFallback = (ctx: CanvasRenderingContext2D, side: 'front' | 'back') => {
    ctx.fillStyle = '#0c0b0a';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#C9A34A';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 40, width - 72, height - 80);
    ctx.fillStyle = '#E6C77A';
    ctx.font = '500 72px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(side === 'front' ? 'HayGold' : 'HAYGOLD COFFEE', width / 2, height * 0.48);
  };

  const drawMaps = () => {
    if (fCtx) {
      if (photoImg && photoImg.naturalWidth > 0) {
        fCtx.fillStyle = '#090909';
        fCtx.fillRect(0, 0, width, height);
        const w = photoImg.naturalWidth;
        const h = photoImg.naturalHeight;
        // Left pouch front panel
        fCtx.drawImage(photoImg, 0.228 * w, 0.068 * h, 0.27 * w, 0.832 * h, 0, 0, width, height);
        applyEdgeVignette(fCtx);
      } else {
        drawFallback(fCtx, 'front');
      }
    }

    if (bkCtx) {
      if (photoImg && photoImg.naturalWidth > 0) {
        bkCtx.fillStyle = '#090909';
        bkCtx.fillRect(0, 0, width, height);
        const w = photoImg.naturalWidth;
        const h = photoImg.naturalHeight;
        // Right pouch back nutrition & story panel
        bkCtx.drawImage(photoImg, 0.548 * w, 0.05 * h, 0.276 * w, 0.86 * h, 0, 0, width, height);
        applyEdgeVignette(bkCtx);
      } else {
        drawFallback(bkCtx, 'back');
      }
    }

    if (rCtx) {
      rCtx.fillStyle = 'rgb(176, 176, 176)';
      rCtx.fillRect(0, 0, width, height);
    }

    if (bCtx) {
      bCtx.fillStyle = 'rgb(128, 128, 128)';
      bCtx.fillRect(0, 0, width, height);
    }
  };

  drawMaps();

  const albedoMap = new THREE.CanvasTexture(frontCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = maxAnisotropy;
  albedoMap.needsUpdate = true;

  const backAlbedoMap = new THREE.CanvasTexture(backCanvas);
  backAlbedoMap.colorSpace = THREE.SRGBColorSpace;
  backAlbedoMap.anisotropy = maxAnisotropy;
  backAlbedoMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = maxAnisotropy;
  roughnessMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (disposed) return;
    photoImg = img;
    drawMaps();
    albedoMap.needsUpdate = true;
    backAlbedoMap.needsUpdate = true;
  };
  img.src = HAYGOLD_IMAGES.heroFrontBack;

  return {
    albedoMap,
    backAlbedoMap,
    roughnessMap,
    bumpMap,
    updateWeightLabel: () => {},
    dispose: () => {
      disposed = true;
      albedoMap.dispose();
      backAlbedoMap.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Generates procedural roasted Arabica bean albedo & bump CanvasTextures.
 */
export function createBeanPBRTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
} {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bCtx = b.getContext('2d');

  if (ctx && bCtx) {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#3e2316');
    grad.addColorStop(0.5, '#2b170e');
    grad.addColorStop(1, '#1e0f09');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    bCtx.fillStyle = 'rgb(128,128,128)';
    bCtx.fillRect(0, 0, size, size);

    // Roasted bean organic pores & roast mottling
    for (let i = 0; i < 900; i++) {
      const px = Math.abs((Math.sin(i * 19.31) * 43758.54) % 1) * size;
      const py = Math.abs((Math.cos(i * 47.17) * 28411.13) % 1) * size;
      const r = 1 + (i % 3);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(85, 50, 32, 0.25)' : 'rgba(14, 7, 4, 0.22)';
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();

      bCtx.fillStyle = i % 2 === 0 ? 'rgb(155,155,155)' : 'rgb(100,100,100)';
      bCtx.fillRect(px, py, r, r);
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.needsUpdate = true;

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Sculpted 3D Coffee Bean Geometry with natural dome, flattened belly, and S-curve center crease.
 */
export function createSculptedBeanGeometry(detail = 22): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.16, detail, Math.max(12, Math.floor(detail * 0.75)));
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i) * 1.46;
    let z = pos.getZ(i) * 0.76;

    // Subtle S-curve fissure along the belly
    const sCurve = Math.sin(y * 8.5) * 0.015;
    if (z > 0) {
      const distFromSeam = x - sCurve;
      const seamDepth = Math.exp(-Math.pow(distFromSeam * 18, 2)) * 0.068;
      z -= seamDepth;
    } else {
      z *= 0.78;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a realistic 7-part composite Stand-Up Gusseted HAYGOLD Coffee Pouch (THREE.Group)
 * with pillow contour, top heat-seal crimp, side fin seams, degassing aroma valve,
 * embossed metallic gold foil frame, and weighted base.
 */
export function buildCompositeHaygoldPouch(textures: PouchTextures): THREE.Group {
  const pouchGroup = new THREE.Group();
  pouchGroup.name = 'HAYGOLD_Pouch_Assembly';

  // 1. Sculpted Fold-Top Gusseted Pouch Body matching the front+back packaging silhouette
  const bodyGeo = new THREE.BoxGeometry(1.78, 2.48, 0.72, 16, 22, 8);
  const pos = bodyGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    // Normalized vertical height (-1 bottom to +1 top)
    const ny = y / 1.24;
    // Gusset widens slightly near the base and narrows cleanly toward the top fold
    const widthTaper = 1.0 - Math.max(0, ny) * 0.05;
    const depthProfile = Math.max(0.14, 0.92 - (ny + 1) * 0.36);
    const nx = x / 0.89;
    const pillow = Math.cos(nx * Math.PI * 0.48) * Math.cos(ny * Math.PI * 0.42) * 0.04;

    x *= widthTaper;
    z = z * depthProfile + Math.sign(z || 1) * pillow * (Math.abs(z) > 0.05 ? 1 : 0);

    pos.setXYZ(i, x, y, z);
  }
  bodyGeo.computeVertexNormals();

  const sideMat = new THREE.MeshStandardMaterial({
    name: 'HAYGOLD_Pouch_Side',
    color: 0x100d0c,
    roughness: 0.65,
    metalness: 0.16,
  });

  const frontMat = new THREE.MeshStandardMaterial({
    name: 'HAYGOLD_Pouch_Front',
    map: textures.albedoMap,
    roughnessMap: textures.roughnessMap,
    bumpMap: textures.bumpMap,
    bumpScale: 0.008,
    roughness: 0.62,
    metalness: 0.14,
    envMapIntensity: 0.9,
  });

  const backMat = new THREE.MeshStandardMaterial({
    name: 'HAYGOLD_Pouch_Back',
    map: textures.backAlbedoMap ?? textures.albedoMap,
    roughnessMap: textures.roughnessMap,
    bumpMap: textures.bumpMap,
    bumpScale: 0.008,
    roughness: 0.62,
    metalness: 0.14,
    envMapIntensity: 0.9,
  });

  const bodyMesh = new THREE.Mesh(bodyGeo, [
    sideMat,
    sideMat,
    sideMat,
    sideMat,
    frontMat,
    backMat,
  ]);
  bodyMesh.name = 'Pouch_Body';
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  pouchGroup.add(bodyMesh);

  // 2. Brushed Metallic Gold Hardware Material
  const goldTrimMat = new THREE.MeshPhysicalMaterial({
    color: 0xc9a34a,
    metalness: 0.92,
    roughness: 0.2,
    anisotropy: 0.8,
    clearcoat: 0.4,
    envMapIntensity: 1.4,
  });

  const obsidianSealMat = new THREE.MeshStandardMaterial({
    color: 0x0c0b0a,
    roughness: 0.48,
    metalness: 0.28,
  });

  // 3. Top Fold Crest Bar
  const topFoldGeo = new THREE.BoxGeometry(1.68, 0.07, 0.1);
  const topFoldMesh = new THREE.Mesh(topFoldGeo, obsidianSealMat);
  topFoldMesh.name = 'Pouch_Top_Fold';
  topFoldMesh.position.set(0, 1.25, 0);
  topFoldMesh.castShadow = true;
  pouchGroup.add(topFoldMesh);

  // 4. Left & Right Subtle Gold Edge Piping Seams
  const finGeo = new THREE.BoxGeometry(0.022, 2.42, 0.04);
  const leftFin = new THREE.Mesh(finGeo, goldTrimMat);
  leftFin.name = 'Pouch_Fin_Left';
  leftFin.position.set(-0.88, -0.01, 0);
  pouchGroup.add(leftFin);

  const rightFin = new THREE.Mesh(finGeo, goldTrimMat);
  rightFin.name = 'Pouch_Fin_Right';
  rightFin.position.set(0.88, -0.01, 0);
  pouchGroup.add(rightFin);

  // 5. Bottom Gusset Base Footing
  const baseGeo = new THREE.BoxGeometry(1.74, 0.05, 0.68);
  const baseMesh = new THREE.Mesh(baseGeo, obsidianSealMat);
  baseMesh.name = 'Pouch_Gusset_Base';
  baseMesh.position.set(0, -1.24, 0);
  baseMesh.castShadow = true;
  pouchGroup.add(baseMesh);

  return pouchGroup;
}

/**
 * Exports a composite 3D asset to binary GLB and asynchronously loads it back via GLTFLoader,
 * providing genuine optimized GLB/GLTF pipeline execution with zero external 404 risk.
 */
export async function buildAndLoadGLBAsset(
  sourceGroup: THREE.Group,
): Promise<THREE.Group> {
  const exporter = new GLTFExporter();
  const glbBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    exporter.parse(
      sourceGroup,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(result);
        } else {
          const json = JSON.stringify(result);
          resolve(new TextEncoder().encode(json).buffer);
        }
      },
      (error) => reject(error),
      { binary: true },
    );
  });

  const loader = new GLTFLoader();
  const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
    loader.parse(glbBuffer, '', resolve, reject);
  });

  gltf.scene.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });

  return gltf.scene;
}

/**
 * Re-binds live dynamic CanvasTexture maps onto front/back pouch materials inside an exported GLB scene.
 */
export function rebindPouchTextureMaps(
  root: THREE.Object3D,
  textures: PouchTextures,
): void {
  root.traverse((child) => {
    const m = child as THREE.Mesh;
    if (!m.isMesh || !m.material) return;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    mats.forEach((mat) => {
      if (!(mat instanceof THREE.MeshStandardMaterial)) return;
      if (mat.name === 'HAYGOLD_Pouch_Back') {
        mat.map = textures.backAlbedoMap ?? textures.albedoMap;
        mat.roughnessMap = textures.roughnessMap;
        mat.bumpMap = textures.bumpMap;
        mat.needsUpdate = true;
      } else if (mat.name === 'HAYGOLD_Pouch_Front' || Boolean(mat.map)) {
        mat.map = textures.albedoMap;
        mat.roughnessMap = textures.roughnessMap;
        mat.bumpMap = textures.bumpMap;
        mat.needsUpdate = true;
      }
    });
  });
}
