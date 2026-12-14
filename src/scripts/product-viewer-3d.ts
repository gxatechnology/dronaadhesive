import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { disposeObject3D, isWebGLAvailable, normalizeAndCenterModel } from './hero-3d';

function initViewerInstance(root: HTMLElement): void {
  const stage = root.querySelector<HTMLElement>('[data-viewer-stage]');
  const canvas = root.querySelector<HTMLCanvasElement>('[data-viewer-canvas]');
  const fallbackImg = root.querySelector<HTMLImageElement>('[data-viewer-fallback-img]');
  const fallbackOverlay = root.querySelector<HTMLElement>('[data-viewer-fallback]');
  const loadingEl = root.querySelector<HTMLElement>('[data-viewer-loading]');
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-viewer-reset]');
  const autoBtn = root.querySelector<HTMLButtonElement>('[data-viewer-autospin]');
  const modeBtn = root.querySelector<HTMLButtonElement>('[data-viewer-mode-toggle]');
  const modelBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-model-switch]'));

  const titleEl = root.querySelector<HTMLElement>('[data-viewer-title]');
  const catEl = root.querySelector<HTMLElement>('[data-viewer-category]');
  const packEl = root.querySelector<HTMLElement>('[data-viewer-packaging]');
  const descEl = root.querySelector<HTMLElement>('[data-viewer-summary]');
  const detailLink = root.querySelector<HTMLAnchorElement>('[data-viewer-detail-link]');
  const quoteLink = root.querySelector<HTMLAnchorElement>('[data-viewer-quote-link]');

  if (!stage || !canvas) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth < 768;

  if (!isWebGLAvailable()) {
    root.dataset.mode = '2d';
    if (modeBtn) modeBtn.hidden = true;
    return;
  }

  let initialized = false;
  let renderer: THREE.WebGLRenderer | null = null;
  let rafId = 0;
  let autoSpin = !reducedMotion;
  let is2DForced = false;
  let currentModel: THREE.Object3D | null = null;
  let activeModelPath = root.dataset.initialModel || '';
  let loadSeq = 0;

  function updateInfoPanel(btn: HTMLButtonElement): void {
    const slug = btn.dataset.slug || '';
    const name = btn.dataset.name || '';
    const cat = btn.dataset.category || '';
    const pack = btn.dataset.packaging || '';
    const summary = btn.dataset.summary || '';
    const fallbackSrc = btn.dataset.fallback || '';

    if (titleEl) titleEl.textContent = name;
    if (catEl) catEl.textContent = cat;
    if (packEl) packEl.textContent = pack;
    if (descEl) descEl.textContent = summary;
    if (fallbackImg && fallbackSrc) {
      fallbackImg.src = fallbackSrc;
      fallbackImg.alt = name;
    }
    if (canvas && name) {
      canvas.setAttribute('aria-label', `Interactive 3D model of ${name}`);
    }
    if (detailLink && slug) detailLink.href = `/products/${slug}/`;
    if (quoteLink && name) {
      quoteLink.href = `/contact/?product=${encodeURIComponent(name)}&type=Quote#enquiry-form`;
    }
  }

  function startWebGL(): void {
    if (initialized) return;
    initialized = true;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas!,
        antialias: true,
        alpha: true,
        powerPreference: isMobile ? 'default' : 'high-performance',
      });
    } catch {
      root.dataset.mode = '2d';
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = !isMobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    const defaultCamPos = new THREE.Vector3(0.32, isMobile ? 0.28 : 0.25, isMobile ? 3.55 : 3.25);
    camera.position.copy(defaultCamPos);

    const controls = new OrbitControls(camera, canvas!);
    // Lock touch gestures exclusively on the interactive 3D canvas while keeping external page scrolling natural
    canvas!.style.touchAction = 'none';
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.minDistance = 2.15;
    controls.maxDistance = 4.55;
    controls.minPolarAngle = Math.PI * 0.18;
    controls.maxPolarAngle = Math.PI * 0.68;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };
    controls.autoRotate = autoSpin;
    controls.autoRotateSpeed = 1.35;

    canvas!.addEventListener(
      'touchmove',
      (e) => {
        if (e.cancelable) e.preventDefault();
      },
      { passive: false }
    );

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.9);
    keyLight.position.set(2.4, 3.4, 3.2);
    if (!isMobile) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0004;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf6e3c8, 1.1);
    rimLight.position.set(-2.6, 1.8, -2.4);
    scene.add(rimLight);

    // Warm travertine studio pedestal base
    const baseGeo = new THREE.CylinderGeometry(0.86, 0.94, 0.07, 48);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0xdad2c6,
      metalness: 0.12,
      roughness: 0.6,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.9;
    baseMesh.receiveShadow = true;
    scene.add(baseMesh);

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);

    const loader = new GLTFLoader();

    function loadModel(modelUrl: string): void {
      activeModelPath = modelUrl;
      const seq = ++loadSeq;
      if (loadingEl) loadingEl.hidden = false;

      loader.load(
        modelUrl,
        (gltf) => {
          if (seq !== loadSeq) {
            disposeObject3D(gltf.scene);
            return;
          }
          if (currentModel) {
            modelGroup.remove(currentModel);
            disposeObject3D(currentModel);
          }

          const obj = normalizeAndCenterModel(gltf.scene, 1.24, 0.96);
          currentModel = obj;
          modelGroup.add(obj);
          const fittedBox = new THREE.Box3().setFromObject(obj);
          baseMesh.position.y = fittedBox.min.y - 0.04;
          if (loadingEl) loadingEl.hidden = true;
          root.dataset.webglReady = 'true';
        },
        undefined,
        () => {
          if (seq !== loadSeq) return;
          if (loadingEl) loadingEl.hidden = true;
          root.dataset.mode = '2d';
        }
      );
    }

    let lastW = 0;
    let lastH = 0;
    function resize(): void {
      if (!renderer) return;
      const rect = stage!.getBoundingClientRect();
      const w = Math.max(240, Math.round(rect.width));
      const h = Math.max(220, Math.round(rect.height));
      if (Math.abs(w - lastW) <= 1 && Math.abs(h - lastH) <= 1) return;
      lastW = w;
      lastH = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }

    resize();
    const ro = new ResizeObserver(() => requestAnimationFrame(resize));
    ro.observe(stage!);

    resetBtn?.addEventListener('click', () => {
      camera.position.copy(defaultCamPos);
      controls.target.set(0, 0, 0);
      controls.update();
    });

    autoBtn?.addEventListener('click', () => {
      autoSpin = !autoSpin;
      controls.autoRotate = autoSpin;
      autoBtn.setAttribute('aria-pressed', autoSpin ? 'true' : 'false');
      autoBtn.textContent = autoSpin ? 'Pause Spin' : 'Auto-Rotate';
    });

    modeBtn?.addEventListener('click', () => {
      is2DForced = !is2DForced;
      root.dataset.mode = is2DForced ? '2d' : '3d';
      modeBtn.setAttribute('aria-pressed', is2DForced ? 'true' : 'false');
      modeBtn.textContent = is2DForced ? '3D Product View' : 'Product Image';
      if (fallbackOverlay) fallbackOverlay.hidden = !is2DForced;
    });

    modelBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        modelBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        updateInfoPanel(btn);
        if (btn.dataset.modelSwitch) {
          loadModel(btn.dataset.modelSwitch);
        }
      });
    });

    let stageVisible = true;
    const visObserver = new IntersectionObserver(
      (entries) => {
        stageVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    visObserver.observe(root);

    loadModel(activeModelPath);

    function tick(): void {
      rafId = requestAnimationFrame(tick);
      if (!stageVisible || is2DForced || document.hidden || !renderer) return;
      controls.update();
      renderer.render(scene, camera);
    }
    tick();

    window.addEventListener('pagehide', () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      visObserver.disconnect();
      disposeObject3D(modelGroup);
      controls.dispose();
      pmrem.dispose();
      envTex.dispose();
      renderer?.dispose();
    });
  }

  // True lazy-loading via IntersectionObserver
  const lazyObserver = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting) {
        lazyObserver.disconnect();
        startWebGL();
      }
    },
    { rootMargin: '260px' }
  );
  lazyObserver.observe(root);
}

document.querySelectorAll<HTMLElement>('[data-product-viewer-3d]').forEach((el) => {
  initViewerInstance(el);
});
