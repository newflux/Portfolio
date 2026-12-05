// Scroll-driven cell fracture of a human brain (Z-Anatomy, CC BY-SA 4.0), rendered live on the reveal canvas.
// Look: minimal — bright porcelain cortex, soft studio light, a faint brand-red rim.
// index.js drives it through window.brainFracture(progress 0..1); before this loads it parks the value in window.__brainP.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

declare global {
  interface Window { brainFracture?: (p: number) => void; __brainP?: number }
}

type Shard = {
  obj: THREE.Object3D; home: THREE.Vector3; dir: THREE.Vector3;
  dist: number; axis: THREE.Vector3; spin: number; start: number; late: number;
};

const smooth = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

export function mountBrain(canvas: HTMLCanvasElement) {
  const mobile = matchMedia('(max-width: 768px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.12;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x1a1a1a, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-3, 4, 4); scene.add(key);
  const fill = new THREE.DirectionalLight(0xffffff, 0.8); fill.position.set(3, -1, 3); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 1.2); rim.position.set(4, 1.5, -3.5); scene.add(rim);

  // smooth matte porcelain: high roughness so the folds read through soft shading, not shine
  const skin = new THREE.MeshStandardMaterial({ color: 0xece8e1, roughness: 0.92, metalness: 0 });
  const core = new THREE.MeshStandardMaterial({ color: 0xb9b2a9, roughness: 0.85, metalness: 0, flatShading: true });

  const group = new THREE.Group();
  scene.add(group);
  const shards: Shard[] = [];
  let progress = window.__brainP ?? 0;
  let dirty = true;

  // deterministic "random" so every visit breaks the same way
  let seed = 7;
  const rnd = (a: number, b: number) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };

  const draco = new DRACOLoader().setDecoderPath('/draco/');
  new GLTFLoader().setDRACOLoader(draco).load('/assets/models/brain.glb', (gltf) => {
    gltf.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.material = (m.material as THREE.Material).name === 'core' ? core : skin;
    });
    // shards are the top-level nodes (multi-material meshes come in as a Group of primitives)
    for (const obj of [...gltf.scene.children]) group.add(obj);
    // centre on the brain itself (the brainstem skews the bounding box)
    const c = new THREE.Box3().setFromObject(group).getCenter(new THREE.Vector3());
    for (const obj of [...group.children]) {
      const home = obj.position.clone().sub(c);
      const out = home.clone().normalize();
      shards.push({
        obj, home,
        dir: out.multiplyScalar(0.8).add(new THREE.Vector3(rnd(-.4, .4), rnd(-.3, .5), rnd(-.4, .4))).normalize(),
        dist: rnd(0.5, 1.8),
        axis: new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(),
        spin: rnd(0.3, 1.3),
        start: 0.22 + 0.3 * (1 - (home.x + 1) / 2) + rnd(-0.04, 0.04), // crack front sweeps across the brain
        late: 0.6 + rnd(0, 0.15),
      });
    }
    draco.dispose();
    renderer.compile(scene, camera); // compile shaders now, not on the first scrolled frame
    dirty = true;
  });

  const resize = () => {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, mobile ? 1 : 1.25);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
  };
  addEventListener('resize', resize);
  resize();

  const q = new THREE.Quaternion();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let idle = 0, last = performance.now();

  const frame = (now: number) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const visible = progress > 0.001 && progress < 0.999 && !document.hidden;
    if (!visible && !dirty) return;
    if (!reduce && visible) idle += dt;
    const p = progress;
    group.rotation.set(0.1 - p * 0.2, -1.3 + p * 0.9 + idle * 0.04, 0);
    group.position.y = 0.05;
    camera.position.set(0, 0.1, (camera.aspect < 1 ? 4.6 : 3.3) - smooth(p / 0.55) * 0.35 + smooth((p - 0.6) / 0.4) * 2.6);


    for (const s of shards) {
      // stage 1: hairline cracks open; stage 2: pieces drift apart and tumble
      const crack = smooth((p - s.start) / 0.22), fly = smooth((p - s.late) / 0.35);
      s.obj.position.copy(s.home).addScaledVector(s.dir, 0.07 * crack + s.dist * fly);
      s.obj.quaternion.copy(q.setFromAxisAngle(s.axis, (0.04 * crack + s.spin * fly) * Math.PI));
    }
    renderer.render(scene, camera);
    dirty = false;
  };
  requestAnimationFrame(frame);

  window.brainFracture = (p: number) => { if (p !== progress) { progress = p; dirty = true; } };
}
