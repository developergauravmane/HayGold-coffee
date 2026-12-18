import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { HAYGOLD_IMAGES } from '../data/haygoldData';
import {
  buildAndLoadGLBAsset,
  buildCompositeHaygoldPouch,
  createBeanPBRTextures,
  createSculptedBeanGeometry,
  createShowcaseDualPouchTextures,
  rebindPouchTextureMaps,
} from '../three/haygoldModels';
import {
  attachStudioEnvironment,
  createContactShadowTexture,
  createStudioRenderer,
  detectSoftwareWebGL,
  disposeSceneResources,
  scheduleAfterDraw,
} from '../three/webglUtils';

type ShowcaseFocus = 'front' | 'back' | 'beans';
type ShowcaseLight = 'golden' | 'warm' | 'noir';

const FOCUS_CAMERAS: Record<
  ShowcaseFocus,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  front: { pos: [0.45, 0.25, 4.9], target: [0, 0.0, 0] },
  back: { pos: [-0.35, 0.25, -4.9], target: [0, 0.0, 0] },
  beans: { pos: [-1.45, -0.55, 2.9], target: [0.2, -0.85, 0.4] },
};

const _dummy = new THREE.Object3D();
const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();
const _colorTmp = new THREE.Color();

export default function Showcase3DStudio() {
  const stageRef = useRef<HTMLDivElement>(null);

  const [focusMode, setFocusMode] = useState<ShowcaseFocus>('front');
  const [lightMode, setLightMode] = useState<ShowcaseLight>('golden');
  const [dockOpen, setDockOpen] = useState(true);
  const [autoRotate, setAutoRotate] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  });
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({
    focusMode: focusMode as ShowcaseFocus,
    lightMode: lightMode as ShowcaseLight,
    autoRotate,
    transitionActive: false,
    zoomDelta: 0,
    resetRequested: false,
  });

  useEffect(() => {
    stateRef.current.focusMode = focusMode;
    stateRef.current.transitionActive = true;
  }, [focusMode]);

  useEffect(() => {
    stateRef.current.lightMode = lightMode;
  }, [lightMode]);

  useEffect(() => {
    stateRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const isMobile = window.innerWidth < 768;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const canvas = document.createElement('canvas');
    canvas.id = 'showcase-3d-canvas';
    canvas.className = 'w-full h-full block';
    stage.appendChild(canvas);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createStudioRenderer(canvas, isSoftwareGl);
    } catch {
      setWebglFailed(true);
      stage.removeChild(canvas);
      return;
    }

    const onContextLost = (e: Event) => e.preventDefault();
    canvas.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x090909, 0.045);
    const envTex = attachStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      38,
      stage.clientWidth / Math.max(1, stage.clientHeight),
      0.1,
      60,
    );
    camera.position.set(...FOCUS_CAMERAS.front.pos);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.3;
    controls.maxDistance = 7.4;
    controls.minPolarAngle = Math.PI * 0.16;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.autoRotateSpeed = 1.4;

    const onControlStart = () => {
      // Never fight manual user orbit
      stateRef.current.transitionActive = false;
    };
    controls.addEventListener('start', onControlStart);

    const resizeShowcase = () => {
      const w = stage.clientWidth || 720;
      const h = stage.clientHeight || 540;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    resizeShowcase();
    window.addEventListener('resize', resizeShowcase);

    // 3-Point Warm/Cool Studio Lighting
    const hemi = new THREE.HemisphereLight(0xeae0d0, 0x24140d, 1.4);
    scene.add(hemi);

    const scFrontFill = new THREE.DirectionalLight(0xf5f0e7, 1.2);
    scFrontFill.position.set(0, 1.5, 6);
    scene.add(scFrontFill);

    const scKey = new THREE.DirectionalLight(0xe6c77a, 3.0);
    scKey.position.set(3.8, 5.2, 4.5);
    if (!isSoftwareGl) {
      scKey.castShadow = true;
      scKey.shadow.mapSize.set(1024, 1024);
      scKey.shadow.camera.near = 0.5;
      scKey.shadow.camera.far = 20;
      scKey.shadow.camera.left = -4;
      scKey.shadow.camera.right = 4;
      scKey.shadow.camera.top = 4;
      scKey.shadow.camera.bottom = -4;
      scKey.shadow.bias = -0.0005;
      scKey.shadow.normalBias = 0.02;
    }
    scene.add(scKey);

    const scRim = new THREE.PointLight(0xc9a34a, 3.6, 18, 1.4);
    scRim.position.set(-4.0, 0.8, -2.5);
    scene.add(scRim);

    const scGroup = new THREE.Group();
    scene.add(scGroup);

    // Pedestal Turntable & Contact Shadow
    const plinthGroup = new THREE.Group();
    plinthGroup.position.set(0, -1.48, 0);

    const shadowTex = createContactShadowTexture();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.03;
    plinthGroup.add(shadowPlane);

    const ringGeo = new THREE.TorusGeometry(1.42, 0.028, 16, 72);
    const ringMat = new THREE.MeshPhysicalMaterial({
      color: 0xc9a34a,
      metalness: 0.92,
      roughness: 0.18,
      anisotropy: 0.8,
      envMapIntensity: 1.45,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = 0.02;
    plinthGroup.add(ringMesh);

    const discGeo = new THREE.CylinderGeometry(1.4, 1.48, 0.08, 64);
    const discMat = new THREE.MeshStandardMaterial({
      color: 0x15110f,
      metalness: 0.35,
      roughness: 0.42,
    });
    const discMesh = new THREE.Mesh(discGeo, discMat);
    discMesh.position.y = -0.02;
    discMesh.receiveShadow = true;
    plinthGroup.add(discMesh);
    scGroup.add(plinthGroup);

    // Composite Pouch (Front & Back photo mapped) -> Async Optimized GLB Pipeline
    const pouchPivot = new THREE.Group();
    pouchPivot.position.y = -0.18;
    scGroup.add(pouchPivot);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const pouchTextures = createShowcaseDualPouchTextures(maxAniso);

    let pouchModel = buildCompositeHaygoldPouch(pouchTextures);
    pouchPivot.add(pouchModel);

    let disposed = false;
    buildAndLoadGLBAsset(pouchModel)
      .then((glbScene) => {
        if (disposed) {
          disposeSceneResources(glbScene);
          return;
        }
        pouchPivot.remove(pouchModel);
        disposeSceneResources(pouchModel);
        rebindPouchTextureMaps(glbScene, pouchTextures);
        pouchModel = glbScene;
        pouchPivot.add(pouchModel);
      })
      .catch(() => {
        // Keep composite model seamlessly
      });

    // Instanced Sculpted Beans Orbiting & Resting on Plinth
    const beanCount = isMobile ? 16 : 26;
    const beanGeo = createSculptedBeanGeometry(isMobile ? 14 : 20);
    const beanTex = createBeanPBRTextures();
    const beanMat = new THREE.MeshStandardMaterial({
      map: beanTex.map,
      bumpMap: beanTex.bumpMap,
      bumpScale: 0.015,
      roughness: 0.34,
      metalness: 0.08,
      envMapIntensity: 1.2,
    });
    const instancedBeans = new THREE.InstancedMesh(beanGeo, beanMat, beanCount);
    instancedBeans.frustumCulled = false;
    if (!isSoftwareGl) {
      instancedBeans.castShadow = true;
      instancedBeans.receiveShadow = true;
    }

    const beanMeta = Array.from({ length: beanCount }, (_, i) => {
      const shade = 0.72 + ((i * 29) % 100) / 280;
      _colorTmp.setRGB(shade, shade * 0.88, shade * 0.78);
      instancedBeans.setColorAt(i, _colorTmp);

      const isGrounded = i < 10;
      const angle = (i / (isGrounded ? 10 : beanCount - 10)) * Math.PI * 2;
      const radius = isGrounded ? 0.96 + (i % 3) * 0.14 : 1.72 + (i % 3) * 0.32;
      return {
        isGrounded,
        angle,
        radius,
        baseY: isGrounded ? -1.36 : ((i % 5) - 2) * 0.44,
        scale: isGrounded ? 0.88 + (i % 3) * 0.12 : 0.82 + (i % 4) * 0.14,
        phase: i * 0.65,
      };
    });
    if (instancedBeans.instanceColor) instancedBeans.instanceColor.needsUpdate = true;
    instancedBeans.computeBoundingSphere();
    scGroup.add(instancedBeans);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const scClock = new THREE.Clock();
    let frameId = 0;
    const timerIds: number[] = [];
    const registerTimer = (id: number) => timerIds.push(id);

    const animateShowcase = () => {
      if (disposed) return;

      const delta = Math.min(scClock.getDelta(), 0.05);
      const t = scClock.getElapsedTime();
      const s = stateRef.current;

      // Studio Lighting Transitions
      if (s.lightMode === 'warm') {
        scKey.color.setHex(0xf5f0e7);
        scKey.intensity = 2.9;
        scRim.color.setHex(0xe6c77a);
        scRim.intensity = 2.6;
        scFrontFill.intensity = 2.1;
        hemi.intensity = 1.65;
      } else if (s.lightMode === 'noir') {
        scKey.color.setHex(0xc9a34a);
        scKey.intensity = 1.9;
        scRim.color.setHex(0xf5d689);
        scRim.intensity = 5.2;
        scFrontFill.intensity = 0.55;
        hemi.intensity = 0.7;
      } else {
        scKey.color.setHex(0xe6c77a);
        scKey.intensity = 3.0;
        scRim.color.setHex(0xc9a34a);
        scRim.intensity = 3.6;
        scFrontFill.intensity = 1.25;
        hemi.intensity = 1.35;
      }

      // Camera Focus Preset & Reset Handling
      if (s.resetRequested) {
        s.focusMode = 'front';
        s.transitionActive = true;
        s.resetRequested = false;
      }

      if (s.transitionActive) {
        const preset = FOCUS_CAMERAS[s.focusMode];
        _camGoal.set(...preset.pos);
        _targetGoal.set(...preset.target);
        camera.position.lerp(_camGoal, Math.min(1, delta * 5.5));
        controls.target.lerp(_targetGoal, Math.min(1, delta * 5.5));
        if (
          camera.position.distanceTo(_camGoal) < 0.03 &&
          controls.target.distanceTo(_targetGoal) < 0.03
        ) {
          s.transitionActive = false;
        }
      }

      if (s.zoomDelta !== 0) {
        _camGoal.copy(camera.position).sub(controls.target);
        const len = _camGoal.length();
        const nextLen = THREE.MathUtils.clamp(len + s.zoomDelta, 2.3, 7.4);
        _camGoal.setLength(nextLen).add(controls.target);
        camera.position.copy(_camGoal);
        s.zoomDelta = 0;
      }

      controls.autoRotate = s.autoRotate && !isSoftwareGl && !reducedMotion;
      controls.update();

      // Animate Instanced Beans
      for (let i = 0; i < beanCount; i++) {
        const b = beanMeta[i];
        const y = b.isGrounded
          ? b.baseY
          : b.baseY + (reducedMotion ? 0 : Math.sin(t * 1.05 + b.phase) * 0.11);
        const x = Math.cos(b.angle) * b.radius;
        const z = Math.sin(b.angle) * b.radius;
        _dummy.position.set(x, y, z);
        if (b.isGrounded) {
          _dummy.rotation.set(Math.PI * 0.42, b.angle, b.phase);
        } else {
          _dummy.rotation.set(b.phase + t * 0.35, b.phase + t * 0.5, b.phase);
        }
        _dummy.scale.setScalar(b.scale);
        _dummy.updateMatrix();
        instancedBeans.setMatrixAt(i, _dummy.matrix);
      }
      instancedBeans.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, animateShowcase, registerTimer);
      } else {
        frameId = requestAnimationFrame(animateShowcase);
      }
    };

    animateShowcase();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      timerIds.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('resize', resizeShowcase);
      controls.removeEventListener('start', onControlStart);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      pouchTextures.dispose();
      beanTex.dispose();
      beanGeo.dispose();
      beanMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      discGeo.dispose();
      discMat.dispose();
      shadowTex.dispose();
      shadowMat.dispose();
      envTex.dispose();
      disposeSceneResources(scene);
      renderer.dispose();
      if (canvas.parentElement === stage) {
        stage.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      id="3d-showcase"
      className="relative bg-obsidian border border-outline-variant rounded-md overflow-hidden"
    >
      {/* Full-Width Unobstructed 3D Studio Viewport */}
      <div
        ref={stageRef}
        className="relative w-full h-[420px] sm:h-[480px] bg-gradient-to-b from-dark-espresso/40 via-rich-black to-obsidian flex items-center justify-center overflow-hidden"
      >
        {webglFailed && (
          <img
            src={HAYGOLD_IMAGES.heroFrontBack}
            alt="HAYGOLD 100% Arabica Coffee Beans Pouch Front and Back"
            referrerPolicy="no-referrer"
            className="w-full max-w-lg h-auto object-contain p-gutter-xl"
          />
        )}

        {/* Top-Left Minimal Brand Badge */}
        <div className="absolute top-gutter-md left-gutter-md flex items-center gap-gutter-sm bg-obsidian/90 border border-outline-variant rounded-sm px-gutter-md py-gutter-xs pointer-events-none">
          <span className="w-6 h-6 rounded-full bg-[#F7F2E8] border border-metallic-gold flex items-center justify-center overflow-hidden shrink-0">
            <img
              src={HAYGOLD_IMAGES.logo}
              alt=""
              className="w-full h-full object-contain scale-[1.24]"
            />
          </span>
          <span className="font-label text-label-sm uppercase text-champagne-gold tracking-widest">
            HAYGOLD · 360° STUDIO
          </span>
        </div>

        {/* Top-Right Quick Zoom / Reset */}
        <div className="absolute top-gutter-md right-gutter-md flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={() => {
              stateRef.current.zoomDelta -= 0.6;
            }}
            aria-label="Zoom in 3D view"
            className="w-9 h-9 rounded-sm bg-obsidian/90 border border-outline-variant text-ivory hover:border-metallic-gold hover:text-champagne-gold flex items-center justify-center transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              add
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              stateRef.current.zoomDelta += 0.6;
            }}
            aria-label="Zoom out 3D view"
            className="w-9 h-9 rounded-sm bg-obsidian/90 border border-outline-variant text-ivory hover:border-metallic-gold hover:text-champagne-gold flex items-center justify-center transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              remove
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setFocusMode('front');
              stateRef.current.resetRequested = true;
            }}
            aria-label="Reset 3D camera"
            className="w-9 h-9 rounded-sm bg-obsidian/90 border border-outline-variant text-ivory hover:border-metallic-gold hover:text-champagne-gold flex items-center justify-center transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              restart_alt
            </span>
          </button>
        </div>

        {/* Collapsible Bottom Control Dock (Zero Mid-Viewport Occlusion) */}
        <div
          className={`absolute bottom-4 left-1/2 -translate-x-1/2 w-[min(940px,94%)] flex flex-col items-center transition-transform duration-300 ease-out ${
            dockOpen ? 'translate-y-0' : 'translate-y-[calc(100%-34px)]'
          }`}
        >
          <button
            type="button"
            onClick={() => setDockOpen((prev) => !prev)}
            className="px-gutter-md py-1 bg-obsidian/95 border border-b-0 border-outline-variant rounded-t-sm font-label text-label-sm uppercase text-champagne-gold hover:text-ivory flex items-center gap-1 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              {dockOpen ? 'keyboard_arrow_down' : 'keyboard_arrow_up'}
            </span>
            <span>{dockOpen ? 'Hide 3D Controls' : 'Show 3D Controls'}</span>
          </button>

          <div className="w-full bg-obsidian/95 border border-outline-variant rounded-md p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
            {/* Camera Focus Mode */}
            <div
              className="flex items-center gap-gutter-xs"
              role="group"
              aria-label="3D Focus Mode"
            >
              <span className="font-label text-label-sm uppercase text-outline mr-1 hidden md:inline">
                View
              </span>
              {(
                [
                  { id: 'front', label: 'Front View' },
                  { id: 'back', label: 'Back Label' },
                  { id: 'beans', label: 'Bean Macro' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setFocusMode(m.id)}
                  className={`px-gutter-sm py-1.5 rounded-sm font-label text-label-sm uppercase border transition-colors duration-state-change whitespace-nowrap ${
                    focusMode === m.id
                      ? 'bg-dark-espresso text-champagne-gold border-metallic-gold'
                      : 'bg-rich-black text-on-surface-variant border-outline-variant hover:border-metallic-gold'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Studio Lighting */}
            <div
              className="flex items-center gap-gutter-xs"
              role="group"
              aria-label="3D Studio Lighting"
            >
              <span className="font-label text-label-sm uppercase text-outline mr-1 hidden md:inline">
                Light
              </span>
              {(
                [
                  { id: 'golden', label: 'Golden Rim' },
                  { id: 'warm', label: 'Warm Studio' },
                  { id: 'noir', label: 'Obsidian Noir' },
                ] as const
              ).map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLightMode(l.id)}
                  className={`px-gutter-sm py-1.5 rounded-sm font-label text-label-sm uppercase border transition-colors duration-state-change whitespace-nowrap ${
                    lightMode === l.id
                      ? 'bg-dark-espresso text-champagne-gold border-metallic-gold'
                      : 'bg-rich-black text-on-surface-variant border-outline-variant hover:border-metallic-gold'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            {/* Auto-Rotate Toggle */}
            <button
              type="button"
              onClick={() => setAutoRotate((prev) => !prev)}
              aria-pressed={autoRotate}
              className="inline-flex items-center gap-1 px-gutter-sm py-1.5 rounded-sm border border-outline-variant bg-rich-black font-label text-label-sm uppercase text-champagne-gold hover:border-metallic-gold transition-colors duration-state-change whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                360
              </span>
              <span>{autoRotate ? 'Spin On' : 'Spin Off'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
