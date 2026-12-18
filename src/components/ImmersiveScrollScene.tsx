import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { type PackagingSize } from '../data/haygoldData';
import { buildCoffeeEnvironment, createSoftParticleTexture } from '../three/coffeeEnvironment';
import {
  buildAndLoadGLBAsset,
  buildCompositeHaygoldPouch,
  createBeanPBRTextures,
  createPouchPBRTextures,
  createSculptedBeanGeometry,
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

gsap.registerPlugin(ScrollTrigger);

export type HeroCamPreset = 'studio' | 'orbit' | 'macro';

const CAM_PRESETS: Record<HeroCamPreset, { camZ: number; camX: number; camY: number; rotBiasY: number }> = {
  studio: { camZ: 6.8, camX: 0, camY: 0.15, rotBiasY: -0.22 },
  orbit: { camZ: 6.1, camX: 0.9, camY: 0.35, rotBiasY: 0.55 },
  macro: { camZ: 4.5, camX: 0.65, camY: 0.2, rotBiasY: -0.35 },
};

// Pre-allocated math helpers outside animation loop (zero GC)
const _dummy = new THREE.Object3D();
const _targetScaleVec = new THREE.Vector3(1, 1, 1);
const _colorTmp = new THREE.Color();

interface ImmersiveScrollSceneProps {
  preset?: HeroCamPreset;
  selectedSize: PackagingSize;
  introReady?: boolean;
}

export function ImmersiveScrollScene({
  preset = 'studio',
  selectedSize,
  introReady = true,
}: ImmersiveScrollSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const presetRef = useRef(CAM_PRESETS[preset]);
  const weightTexUpdateRef = useRef<((w: string) => void) | null>(null);
  const introReadyRef = useRef(introReady);
  const rotStateRef = useRef({
    rotY: -0.22,
    rotX: 0.05,
  });

  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    introReadyRef.current = introReady;
  }, [introReady]);

  useEffect(() => {
    presetRef.current = CAM_PRESETS[preset];
    rotStateRef.current.rotY = CAM_PRESETS[preset].rotBiasY;
  }, [preset]);

  useEffect(() => {
    const label = selectedSize === 'custom' ? '>1kg' : selectedSize;
    weightTexUpdateRef.current?.(label);
  }, [selectedSize]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();
    const isMobile = window.innerWidth < 768;

    const canvas = document.createElement('canvas');
    canvas.className = 'w-full h-full block';
    mount.appendChild(canvas);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createStudioRenderer(canvas, isSoftwareGl);
    } catch {
      setWebglUnavailable(true);
      mount.removeChild(canvas);
      return;
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    const onContextRestored = () => {
      resize();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x090909, 0.055);
    const envTex = attachStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      40,
      mount.clientWidth / Math.max(1, mount.clientHeight),
      0.1,
      60,
    );
    camera.position.set(0, 0.15, 6.8);

    const resize = () => {
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    // 3-Point Warm/Cool Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xd8cbb8, 0x24140d, 1.3);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf6dfaa, 2.8);
    keyLight.position.set(4.5, 6.0, 5.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -5;
      keyLight.shadow.camera.right = 5;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xc9a34a, 4.2, 18, 1.5);
    rimLight.position.set(-4.0, 1.5, -2.5);
    scene.add(rimLight);

    const accentWarmLight = new THREE.PointLight(0xffb469, 2.2, 14, 1.6);
    accentWarmLight.position.set(3.2, -1.8, 2.8);
    scene.add(accentWarmLight);

    // Stage Root Groups (Hero pouch hidden so the featured front+back studio photo stays unobstructed)
    const pouchPivot = new THREE.Group();
    pouchPivot.visible = false;
    const isDesktopInit = window.innerWidth >= 1024;
    pouchPivot.position.set(isDesktopInit ? 2.05 : 0, isDesktopInit ? 0.08 : -1.35, 0);
    scene.add(pouchPivot);

    // Ground Contact Shadow beneath Hero Pouch
    const shadowTex = createContactShadowTexture();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const shadowGeo = new THREE.PlaneGeometry(3.1, 1.7);
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, -1.52, 0);
    pouchPivot.add(contactShadow);

    // Composite 7-Part Pouch -> Async Optimized GLB Pipeline
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const pouchTextures = createPouchPBRTextures(
      selectedSize === 'custom' ? '>1kg' : selectedSize,
      maxAniso,
    );
    weightTexUpdateRef.current = pouchTextures.updateWeightLabel;

    let pouchModel: THREE.Group = buildCompositeHaygoldPouch(pouchTextures);
    pouchPivot.add(pouchModel);

    // Lazy-serialize & load as optimized GLB in background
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
        // Keep direct composite group seamlessly if GLB parse unavailable
      });

    // Instanced Sculpted 3D Roasted Coffee Beans
    const beanCount = isMobile ? 24 : 46;
    const beanGeo = createSculptedBeanGeometry(isMobile ? 14 : 20);
    const beanTex = createBeanPBRTextures();
    const beanMat = new THREE.MeshStandardMaterial({
      map: beanTex.map,
      bumpMap: beanTex.bumpMap,
      bumpScale: 0.015,
      roughness: 0.36,
      metalness: 0.08,
      envMapIntensity: 1.15,
    });
    const instancedBeans = new THREE.InstancedMesh(beanGeo, beanMat, beanCount);
    instancedBeans.frustumCulled = false;
    if (!isSoftwareGl) {
      instancedBeans.castShadow = true;
      instancedBeans.receiveShadow = true;
    }

    const beanMeta = Array.from({ length: beanCount }, (_, i) => {
      const shade = 0.72 + ((i * 37) % 100) / 280;
      _colorTmp.setRGB(shade, shade * 0.88, shade * 0.78);
      instancedBeans.setColorAt(i, _colorTmp);

      const angle = (i / beanCount) * Math.PI * 2;
      const radius = 1.9 + (i % 5) * 0.72;
      return {
        angle,
        radius,
        baseX: Math.cos(angle) * radius + (isDesktopInit ? 1.0 : 0),
        baseY: ((i % 7) - 3) * 0.75,
        baseZ: Math.sin(angle) * (radius * 0.65) - 0.5,
        scale: 0.68 + (i % 5) * 0.16,
        speed: 0.3 + (i % 6) * 0.08,
        phase: i * 0.62,
        rotSpeedX: ((i % 2 === 0 ? 1 : -1) * (0.25 + (i % 4) * 0.12)),
        rotSpeedY: ((i % 3 === 0 ? -1 : 1) * (0.35 + (i % 5) * 0.1)),
      };
    });
    if (instancedBeans.instanceColor) instancedBeans.instanceColor.needsUpdate = true;
    instancedBeans.computeBoundingSphere();
    scene.add(instancedBeans);

    // Coffee Powder & Golden Aroma Particle Cloud
    const spriteTex = createSoftParticleTexture();
    const dustCount = isMobile ? 65 : 140;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 12;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xe6c77a,
      size: 0.075,
      map: spriteTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // 3D Virtual Coffee Environment (Espresso Cup + Pouring Stream + Coffee Powder + Steam)
    const coffeeEnv = buildCoffeeEnvironment(spriteTex);
    coffeeEnv.group.position.set(isDesktopInit ? 1.85 : 0, -4.5, -0.4);
    coffeeEnv.group.scale.setScalar(0.001);
    scene.add(coffeeEnv.group);

    // GSAP ScrollTrigger Choreography across Hero -> Our Coffee -> Story -> Experience
    const scrollProgressObj = { journey: 0, packagingFade: 1 };

    const stJourney = ScrollTrigger.create({
      trigger: '#home',
      endTrigger: '#experience',
      start: 'top top',
      end: 'bottom center',
      scrub: 0.65,
      onUpdate: (self) => {
        scrollProgressObj.journey = self.progress;
      },
    });

    const stFade = ScrollTrigger.create({
      trigger: '#packaging',
      start: 'top bottom',
      end: 'top 35%',
      scrub: true,
      onUpdate: (self) => {
        scrollProgressObj.packagingFade = 1 - self.progress;
      },
    });

    // Smooth Mouse-Follow Parallax
    let targetMouseX = 0;
    let targetMouseY = 0;
    const onPointerMove = (e: PointerEvent) => {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Pre-compile shaders on hardware WebGL
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    const timerIds: number[] = [];
    const registerTimer = (id: number) => timerIds.push(id);

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const j = scrollProgressObj.journey; // 0 = Hero, 0.35 = Our Coffee, 0.65 = Story, 1.0 = Experience
      const fade = scrollProgressObj.packagingFade;

      canvas.style.opacity = String(Math.max(0, Math.min(1, fade)));
      mount.style.visibility = fade <= 0.02 ? 'hidden' : 'visible';

      if (fade > 0.02) {
        const isDesktop = window.innerWidth >= 1024;
        const activePreset = presetRef.current;

        // 1. Pouch Choreography (Shadow Entrance -> Hero -> Scroll Descent)
        const enterFactor = introReadyRef.current ? 1 : 0;
        const pouchExit = THREE.MathUtils.smoothstep(j, 0.25, 0.58);
        const targetPouchX = isDesktop ? 2.05 - pouchExit * 0.4 + (1 - enterFactor) * 0.65 : 0;
        const targetPouchY =
          (isDesktop ? 0.08 : -1.35) +
          (reducedMotion ? 0 : Math.sin(elapsed * 0.9) * 0.07) -
          (1 - enterFactor) * 0.35 -
          pouchExit * 5.2;
        const targetPouchZ = (1 - enterFactor) * -1.4;
        const targetPouchScale = Math.max(
          0.001,
          (1 - pouchExit * 0.75) * (isDesktop ? 1.0 : 0.78) * (0.82 + enterFactor * 0.18),
        );

        pouchPivot.position.x = THREE.MathUtils.damp(pouchPivot.position.x, targetPouchX, 5, delta);
        pouchPivot.position.y = THREE.MathUtils.damp(pouchPivot.position.y, targetPouchY, 5, delta);
        pouchPivot.position.z = THREE.MathUtils.damp(pouchPivot.position.z, targetPouchZ, 5, delta);
        _targetScaleVec.setScalar(targetPouchScale);
        pouchPivot.scale.lerp(_targetScaleVec, Math.min(1, delta * 6));

        const autoSway = reducedMotion ? 0 : Math.sin(elapsed * 0.45) * 0.16;
        const scrollSpin = j * Math.PI * 1.1;
        pouchPivot.rotation.y = THREE.MathUtils.damp(
          pouchPivot.rotation.y,
          rotStateRef.current.rotY + (1 - enterFactor) * 0.55 + targetMouseX * 0.35 + autoSway + scrollSpin,
          5.0,
          delta,
        );
        pouchPivot.rotation.x = THREE.MathUtils.damp(
          pouchPivot.rotation.x,
          rotStateRef.current.rotX - targetMouseY * 0.18 + pouchExit * 0.25,
          5.5,
          delta,
        );

        // 2. Virtual Coffee Environment Choreography (Story & Experience Acts)
        const envEnter = THREE.MathUtils.smoothstep(j, 0.38, 0.68);
        const targetEnvY = THREE.MathUtils.lerp(-4.6, isDesktop ? -0.15 : -0.75, envEnter);
        const targetEnvX = isDesktop ? 1.85 : 0;
        const targetEnvScale = Math.max(0.001, envEnter * (isDesktop ? 0.95 : 0.72));

        coffeeEnv.group.position.x = THREE.MathUtils.damp(
          coffeeEnv.group.position.x,
          targetEnvX,
          5,
          delta,
        );
        coffeeEnv.group.position.y = THREE.MathUtils.damp(
          coffeeEnv.group.position.y,
          targetEnvY,
          5,
          delta,
        );
        _targetScaleVec.setScalar(targetEnvScale);
        coffeeEnv.group.scale.lerp(_targetScaleVec, Math.min(1, delta * 6));
        coffeeEnv.group.rotation.y =
          (j - 0.5) * 1.25 + targetMouseX * 0.22 + (reducedMotion ? 0 : elapsed * 0.08);
        if (!reducedMotion && envEnter > 0.05) {
          coffeeEnv.update(elapsed);
        }

        // 3. Instanced Coffee Beans Animation + Scroll Parallax + Mouse Follow
        for (let i = 0; i < beanCount; i++) {
          const b = beanMeta[i];
          const swirlAngle = b.angle + (reducedMotion ? 0 : elapsed * 0.06) + j * 1.6;
          const x =
            Math.cos(swirlAngle) * b.radius +
            (isDesktop ? 1.1 : 0) +
            targetMouseX * (0.28 + (i % 3) * 0.08);
          const y =
            b.baseY +
            (reducedMotion ? 0 : Math.sin(elapsed * b.speed + b.phase) * 0.22) -
            targetMouseY * 0.22;
          const z = b.baseZ + Math.sin(swirlAngle) * 0.45;

          _dummy.position.set(x, y, z);
          if (!reducedMotion) {
            _dummy.rotation.set(
              elapsed * b.rotSpeedX + b.phase,
              elapsed * b.rotSpeedY + b.phase,
              b.phase * 0.5,
            );
          } else {
            _dummy.rotation.set(b.phase, b.phase * 1.3, 0);
          }
          _dummy.scale.setScalar(b.scale);
          _dummy.updateMatrix();
          instancedBeans.setMatrixAt(i, _dummy.matrix);
        }
        instancedBeans.instanceMatrix.needsUpdate = true;

        // 4. Particles Drift
        if (!reducedMotion) {
          dustPoints.rotation.y = elapsed * 0.025 + j * 0.35;
          dustPoints.position.y = -j * 0.9;
        }

        // 5. Scroll-Driven Camera Trajectory + Preset Damping
        const camGoalX = activePreset.camX + targetMouseX * 0.28 + Math.sin(j * Math.PI) * 0.45;
        const camGoalY = activePreset.camY - targetMouseY * 0.18 + envEnter * 0.25;
        const camGoalZ = activePreset.camZ - envEnter * 0.65;

        camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoalX, 4.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoalY, 4.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoalZ, 4.5, delta);
        camera.lookAt(isDesktop ? 0.55 : 0, -0.05, 0);

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, registerTimer);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      timerIds.forEach((id) => window.clearTimeout(id));
      stJourney.kill();
      stFade.kill();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      coffeeEnv.dispose();
      pouchTextures.dispose();
      beanTex.dispose();
      beanGeo.dispose();
      beanMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      spriteTex.dispose();
      shadowTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      envTex.dispose();
      disposeSceneResources(scene);
      renderer.dispose();
      if (canvas.parentElement === mount) {
        mount.removeChild(canvas);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_70%_40%,rgba(56,37,27,0.3)_0%,rgba(9,9,9,1)_68%)]"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      id="immersive-3d-stage"
      aria-hidden="true"
      className="fixed inset-0 z-10 pointer-events-none"
    />
  );
}
