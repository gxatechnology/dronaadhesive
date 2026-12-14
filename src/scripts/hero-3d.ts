import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.geometry?.dispose();
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        if (!m) return;
        const std = m as THREE.MeshStandardMaterial;
        std.map?.dispose();
        std.normalMap?.dispose();
        std.roughnessMap?.dispose();
        std.dispose();
      });
    }
  });
}

export function normalizeAndCenterModel(group: THREE.Object3D, maxHeight = 1.32, maxWidth = 1.02): THREE.Object3D {
  const box = new THREE.Box3().setFromObject(group);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const scaleY = size.y > 0 ? maxHeight / size.y : 1;
  const scaleX = size.x > 0 ? maxWidth / size.x : 1;
  const scale = Math.min(scaleY, scaleX);
  group.scale.setScalar(scale);
  group.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return group;
}

export function initHero3DStage(): void {
  const container = document.getElementById('hero3dStage');
  const canvas = document.getElementById('hero3dCanvas') as HTMLCanvasElement | null;
  const fallbackWrap = document.getElementById('hero2dFallback');
  const fallbackImg = document.getElementById('hero2dImg') as HTMLImageElement | null;
  const activeTitleEl = document.getElementById('heroActiveModelTitle');
  const activeMetaEl = document.getElementById('heroActiveModelMeta');
  const switcherBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-hero-model]'));

  if (!container || !canvas) return;

  const canvasWrap = canvas.parentElement || container;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmallScreen = window.innerWidth < 768;

  if (!isWebGLAvailable()) {
    container.dataset.mode = 'fallback';
    return;
  }

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: isSmallScreen ? 'default' : 'high-performance',
    });
  } catch {
    container.dataset.mode = 'fallback';
    return;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = !isSmallScreen;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmallScreen ? 1.5 : 2));

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30);
  camera.position.set(0, 0.12, 3.25);

  // Architectural studio lighting rig
  const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.9);
  keyLight.position.set(2.4, 3.2, 3.6);
  if (!isSmallScreen) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0004;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xffe4c4, 1.15);
  rimLight.position.set(-2.8, 1.4, -2.2);
  scene.add(rimLight);

  const accentGlow = new THREE.PointLight(0xc84b17, 1.35, 6);
  accentGlow.position.set(1.75, -0.7, 1.2);
  scene.add(accentGlow);

  // Architectural basalt stone pedestal with kiln-copper halo ring
  const plinthGeo = new THREE.CylinderGeometry(0.95, 1.02, 0.06, 48);
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x26201b,
    metalness: 0.3,
    roughness: 0.52,
  });
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.y = -0.92;
  plinth.receiveShadow = true;
  scene.add(plinth);

  const ringGeo = new THREE.RingGeometry(0.96, 0.99, 64);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xc84b17,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.78,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -0.888;
  scene.add(ring);

  const modelPivot = new THREE.Group();
  scene.add(modelPivot);

  const resetBtn = document.getElementById('heroResetBtn');
  const loader = new GLTFLoader();
  let currentModel: THREE.Object3D | null = null;
  let loadToken = 0;

  function loadHeroModel(modelPath: string, title?: string, meta?: string, fallbackSrc?: string): void {
    const token = ++loadToken;
    container!.dataset.loading = 'true';

    if (fallbackImg && fallbackSrc) {
      fallbackImg.src = fallbackSrc;
      if (title) fallbackImg.alt = title;
    }
    if (title) {
      canvas!.setAttribute('aria-label', `Interactive 3D model of ${title}`);
    }
    if (activeTitleEl && title) activeTitleEl.textContent = title;
    if (activeMetaEl && meta) activeMetaEl.textContent = meta;

    loader.load(
      modelPath,
      (gltf) => {
        if (token !== loadToken) {
          disposeObject3D(gltf.scene);
          return;
        }
        if (currentModel) {
          modelPivot.remove(currentModel);
          disposeObject3D(currentModel);
        }
        currentModel = normalizeAndCenterModel(gltf.scene, 1.32, 1.02);
        modelPivot.add(currentModel);
        const fittedBox = new THREE.Box3().setFromObject(currentModel);
        plinth.position.y = fittedBox.min.y - 0.04;
        ring.position.y = fittedBox.min.y - 0.008;
        modelPivot.rotation.set(0.04, -0.18, 0);
        container!.dataset.loading = 'false';
        container!.dataset.ready = 'true';
        if (fallbackWrap) fallbackWrap.classList.add('is-hidden');
      },
      undefined,
      () => {
        if (token !== loadToken) return;
        container!.dataset.loading = 'false';
        container!.dataset.mode = 'fallback';
      }
    );
  }

  let lastW = 0;
  let lastH = 0;
  let baseCamZ = 3.0;
  let zoomOffsetZ = 0;

  function resize(): void {
    const rect = canvasWrap.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    if (Math.abs(w - lastW) <= 1 && Math.abs(h - lastH) <= 1) return;
    lastW = w;
    lastH = h;
    const aspect = w / h;
    camera.aspect = aspect;
    baseCamZ = isSmallScreen ? (aspect > 1.25 ? 2.68 : 2.95) : aspect < 1.05 ? 3.25 : 3.0;
    camera.position.z = THREE.MathUtils.clamp(baseCamZ + zoomOffsetZ, 1.95, 4.25);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  resize();
  const ro = new ResizeObserver(() => requestAnimationFrame(resize));
  ro.observe(canvasWrap);

  // Unified pointer interaction inside hero canvas: 1-finger horizontal/vertical/diagonal orbit, 2-finger pinch zoom, desktop hover parallax
  let targetTiltX = 0.04;
  let targetRotY = -0.18;
  let dragOffsetY = 0;
  let dragTiltX = 0.04;
  let dragActive = false;

  const activePointers = new Map<number, { x: number; y: number }>();
  let prevPinchDist: number | null = null;

  function getPinchDistance(): number | null {
    if (activePointers.size < 2) return null;
    const pts = Array.from(activePointers.values());
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  }

  canvas.style.touchAction = 'none';
  canvas.addEventListener(
    'touchmove',
    (e) => {
      if (e.cancelable) e.preventDefault();
    },
    { passive: false }
  );

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors on synthetic pointers
    }
    dragActive = true;
    container.classList.add('is-dragging');
    prevPinchDist = activePointers.size >= 2 ? getPinchDistance() : null;
  });

  canvas.addEventListener('pointermove', (e) => {
    const prev = activePointers.get(e.pointerId);
    if (dragActive && prev) {
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size >= 2) {
        const dist = getPinchDistance();
        if (dist !== null && prevPinchDist !== null) {
          const delta = dist - prevPinchDist;
          zoomOffsetZ = THREE.MathUtils.clamp(
            zoomOffsetZ - delta * 0.0085,
            1.95 - baseCamZ,
            4.25 - baseCamZ
          );
          camera.position.z = THREE.MathUtils.clamp(baseCamZ + zoomOffsetZ, 1.95, 4.25);
        }
        prevPinchDist = dist;
      } else {
        dragOffsetY += dx * 0.013;
        dragTiltX = THREE.MathUtils.clamp(dragTiltX + dy * 0.009, -0.58, 0.58);
        targetRotY = -0.18 + dragOffsetY;
        targetTiltX = dragTiltX;
      }
      return;
    }

    if (!dragActive && !reducedMotion && e.pointerType === 'mouse') {
      const rect = canvasWrap.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      targetRotY = -0.18 + nx * 0.42 + dragOffsetY;
      targetTiltX = THREE.MathUtils.clamp(dragTiltX + ny * 0.14, -0.58, 0.58);
    }
  });

  const releasePointer = (e: PointerEvent) => {
    activePointers.delete(e.pointerId);
    if (canvas.hasPointerCapture?.(e.pointerId)) {
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Already released
      }
    }
    if (activePointers.size < 2) prevPinchDist = null;
    if (activePointers.size === 0) {
      dragActive = false;
      container.classList.remove('is-dragging');
    }
  };

  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);
  canvas.addEventListener('lostpointercapture', releasePointer);
  window.addEventListener('pointerup', (e) => {
    if (activePointers.has(e.pointerId)) releasePointer(e);
  });
  window.addEventListener('pointercancel', (e) => {
    if (activePointers.has(e.pointerId)) releasePointer(e);
  });
  window.addEventListener('blur', () => {
    activePointers.clear();
    prevPinchDist = null;
    dragActive = false;
    container.classList.remove('is-dragging');
  });

  function resetHeroView(): void {
    dragOffsetY = 0;
    dragTiltX = 0.04;
    zoomOffsetZ = 0;
    targetRotY = -0.18;
    targetTiltX = 0.04;
    camera.position.z = baseCamZ;
  }

  resetBtn?.addEventListener('click', resetHeroView);

  // Switcher pills
  switcherBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      switcherBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      resetHeroView();
      loadHeroModel(
        btn.dataset.heroModel || '',
        btn.dataset.title,
        btn.dataset.meta,
        btn.dataset.fallback
      );
    });
  });

  // Load initial primary COLMET Type-2 Grey bag
  const firstBtn = switcherBtns[0];
  loadHeroModel(
    firstBtn?.dataset.heroModel || '/assets/models/colmet-tile-adhesive-type-2-grey.glb',
    firstBtn?.dataset.title,
    firstBtn?.dataset.meta,
    firstBtn?.dataset.fallback
  );

  let rafId = 0;
  const clock = new THREE.Clock();
  let visible = true;

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.05 }
  );
  io.observe(container);

  function animate(): void {
    rafId = requestAnimationFrame(animate);
    if (!visible || document.hidden) return;

    const elapsed = clock.getElapsedTime();
    if (currentModel) {
      if (!reducedMotion && !dragActive) {
        modelPivot.position.y = Math.sin(elapsed * 1.45) * 0.032;
        const desiredY = targetRotY + Math.sin(elapsed * 0.55) * 0.14;
        modelPivot.rotation.y += (desiredY - modelPivot.rotation.y) * 0.065;
        modelPivot.rotation.x += (targetTiltX - modelPivot.rotation.x) * 0.065;
      } else {
        modelPivot.rotation.y += (targetRotY - modelPivot.rotation.y) * 0.22;
        modelPivot.rotation.x += (targetTiltX - modelPivot.rotation.x) * 0.22;
      }
    }
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(rafId);
    ro.disconnect();
    io.disconnect();
    disposeObject3D(modelPivot);
    pmrem.dispose();
    envTex.dispose();
    renderer.dispose();
  });
}

export function initScroll3DStory(): void {
  const section = document.getElementById('scroll3dSection');
  const stage = document.getElementById('scroll3dStage');
  const canvas = document.getElementById('scroll3dCanvas') as HTMLCanvasElement | null;
  const steps = Array.from(document.querySelectorAll<HTMLElement>('.story-step'));
  const badgeEl = document.getElementById('scrollStageBadge');

  if (!section || !stage || !canvas) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmallScreen = window.innerWidth < 900;

  if (!isWebGLAvailable()) {
    stage.dataset.mode = 'fallback';
    return;
  }

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: isSmallScreen ? 'default' : 'high-performance',
    });
  } catch {
    stage.dataset.mode = 'fallback';
    return;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmallScreen ? 1.5 : 2));

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 30);
  camera.position.set(0.15, 0.15, 3.15);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
  keyLight.position.set(2.5, 3.0, 3.0);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xfff1dc, 1.05);
  fillLight.position.set(-2.5, 1.2, -2.5);
  scene.add(fillLight);

  const pivot = new THREE.Group();
  scene.add(pivot);

  const state = {
    rotY: -0.35,
    rotX: 0.04,
    camZ: 3.15,
    camY: 0.15,
  };

  const loader = new GLTFLoader();
  loader.load(
    '/assets/models/colmet-tile-adhesive-type-2-grey.glb',
    (gltf) => {
      const bag = normalizeAndCenterModel(gltf.scene, 1.34, 1.04);
      pivot.add(bag);
      stage.dataset.ready = 'true';
    },
    undefined,
    () => {
      stage.dataset.mode = 'fallback';
    }
  );

  let sLastW = 0;
  let sLastH = 0;
  function resize(): void {
    const rect = stage!.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width));
    const h = Math.max(220, Math.round(rect.height));
    if (Math.abs(w - sLastW) <= 1 && Math.abs(h - sLastH) <= 1) return;
    sLastW = w;
    sLastH = h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  const ro = new ResizeObserver(() => requestAnimationFrame(resize));
  ro.observe(stage);

  const stageLabels = [
    'Front Label · IS 15477:2019 & Type-2 Grey',
    'Side Profile · Woven Polypropylene Packaging',
    'Back Imprint · ISO 9001:2015 & Mundka Facility',
    'Complete System Overview · Adhesive & Chemical Line',
  ];

  // GSAP ScrollTrigger choreography (respects reduced motion cleanly)
  const mm = gsap.matchMedia();
  if (!reducedMotion) {
    mm.add('(min-width: 900px)', () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 16%',
          end: 'bottom 84%',
          scrub: 0.9,
          onUpdate: (self) => {
            const p = self.progress;
            const idx = Math.min(3, Math.floor(p * 4));
            steps.forEach((s, i) => s.classList.toggle('is-active', i === idx));
            if (badgeEl) badgeEl.textContent = stageLabels[idx];
          },
        },
      });

      tl.to(state, { rotY: Math.PI * 0.48, rotX: 0.1, camZ: 2.72, camY: 0.22, duration: 1 })
        .to(state, { rotY: Math.PI * 1.0, rotX: 0.02, camZ: 2.85, camY: 0.05, duration: 1 })
        .to(state, { rotY: Math.PI * 1.82, rotX: -0.05, camZ: 3.18, camY: 0.14, duration: 1 });
    });

    mm.add('(max-width: 899px)', () => {
      steps.forEach((step, idx) => {
        ScrollTrigger.create({
          trigger: step,
          start: 'top 65%',
          onEnter: () => {
            steps.forEach((s, i) => s.classList.toggle('is-active', i === idx));
            gsap.to(state, {
              rotY: -0.35 + idx * (Math.PI * 0.55),
              duration: 0.7,
              ease: 'power2.out',
            });
            if (badgeEl) badgeEl.textContent = stageLabels[idx];
          },
          onEnterBack: () => {
            steps.forEach((s, i) => s.classList.toggle('is-active', i === idx));
            gsap.to(state, {
              rotY: -0.35 + idx * (Math.PI * 0.55),
              duration: 0.7,
              ease: 'power2.out',
            });
            if (badgeEl) badgeEl.textContent = stageLabels[idx];
          },
        });
      });
    });
  }

  let visible = false;
  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? false;
    },
    { rootMargin: '150px' }
  );
  io.observe(section);

  let rafId = 0;
  function renderLoop(): void {
    rafId = requestAnimationFrame(renderLoop);
    if (!visible || document.hidden) return;
    pivot.rotation.y = state.rotY;
    pivot.rotation.x = state.rotX;
    camera.position.z = state.camZ;
    camera.position.y = state.camY;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  renderLoop();

  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(rafId);
    mm.revert();
    ro.disconnect();
    io.disconnect();
    disposeObject3D(pivot);
    pmrem.dispose();
    envTex.dispose();
    renderer.dispose();
  });
}
