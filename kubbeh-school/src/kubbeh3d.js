// The draggable 3D kubbeh at the centre of the hero.
// Build: see README (esbuild bundles this file + three into ../kubbeh3d.js).
import {
  CylinderGeometry, TorusGeometry, MeshStandardMaterial, CanvasTexture, RepeatWrapping, WebGLRenderer, Scene, PerspectiveCamera, SphereGeometry, BufferAttribute, Mesh,
  MeshPhysicalMaterial, DirectionalLight, HemisphereLight, PlaneGeometry, ShadowMaterial,
  Group, Color, PMREMGenerator, ACESFilmicToneMapping, PCFShadowMap, SRGBColorSpace,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/* ---------- 3D gradient noise (improved Perlin) ---------- */
const perm = new Uint8Array(512);
{
  const p = Array.from({ length: 256 }, (_, i) => i);
  let s = 1337;
  for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
}
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;
function grad(h, x, y, z) {
  const u = (h & 15) < 8 ? x : y;
  const v = (h & 15) < 4 ? y : ((h & 15) === 12 || (h & 15) === 14 ? x : z);
  return ((h & 1) ? -u : u) + ((h & 2) ? -v : v);
}
function noise(x, y, z) {
  const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
  x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
  const u = fade(x), v = fade(y), w = fade(z);
  const A = perm[X] + Y, AA = perm[A] + Z, AB = perm[A + 1] + Z;
  const B = perm[X + 1] + Y, BA = perm[B] + Z, BB = perm[B + 1] + Z;
  return lerp(
    lerp(lerp(grad(perm[AA], x, y, z), grad(perm[BA], x - 1, y, z), u),
         lerp(grad(perm[AB], x, y - 1, z), grad(perm[BB], x - 1, y - 1, z), u), v),
    lerp(lerp(grad(perm[AA + 1], x, y, z - 1), grad(perm[BA + 1], x - 1, y, z - 1), u),
         lerp(grad(perm[AB + 1], x, y - 1, z - 1), grad(perm[BB + 1], x - 1, y - 1, z - 1), u), v),
    w);
}
function fbm(x, y, z, oct = 4) {
  let a = 0.5, f = 1, s = 0;
  for (let i = 0; i < oct; i++) { s += a * noise(x * f, y * f, z * f); f *= 2.03; a *= 0.5; }
  return s;
}

/* ---------- The three kubbeh ---------- */
const hex = (h) => new Color(h);
const KINDS = {
  // fried, bulgur crust: an elongated torpedo with crumbly bumps
  nablusia: {
    shape(x, y, z) {
      const taper = 1 - 0.42 * x * x - 0.12 * x * x * x * x;
      return [x * 1.58, y * 0.86 * taper, z * 0.86 * taper];
    },
    disp(x, y, z) {
      return 0.045 * fbm(x * 2.2, y * 2.2, z * 2.2, 3) + 0.022 * noise(x * 13, y * 13, z * 13) + 0.012 * Math.abs(noise(x * 31, y * 31, z * 31));
    },
    color(x, y, z, out) {
      const t = fbm(x * 3 + 7, y * 3, z * 3) * 0.9 + 0.5;
      out.copy(this.c0).lerp(this.c1, Math.min(1, Math.max(0, t)));
      const speck = noise(x * 24, y * 24, z * 24);
      if (speck > 0.32) out.lerp(this.c2, Math.min(1, (speck - 0.32) * 3));
      const hi = noise(x * 19 + 3, y * 19, z * 19);
      if (hi > 0.36) out.lerp(this.c3, Math.min(0.7, (hi - 0.36) * 2.5));
      const blot = fbm(x * 1.7 + 20, y * 1.7, z * 1.7, 3);
      if (blot > 0.12) out.lerp(this.c2, Math.min(0.55, (blot - 0.12) * 2.2));
      // darker tips, fried longer
      out.lerp(this.c2, Math.max(0, Math.abs(x) - 0.75) * 1.4);
    },
    c0: hex('#5A2A0C'), c1: hex('#A9581C'), c2: hex('#2E1405'), c3: hex('#D68A3C'),
    rough: 0.5, coat: 0.45, bump: 2.2,
  },
  // semolina dough dyed in red beet soup: a glossy, slightly irregular ball
  selek: {
    shape(x, y, z) { return [x * 1.04, y * 0.9 + 0.02 * x, z * 1.0]; },
    disp(x, y, z) {
      return 0.03 * fbm(x * 1.6 + 2, y * 1.6, z * 1.6, 3) + 0.004 * noise(x * 16, y * 16, z * 16);
    },
    color(x, y, z, out) {
      const t = fbm(x * 2.2, y * 2.2 + 5, z * 2.2) * 0.9 + 0.5;
      out.copy(this.c0).lerp(this.c1, Math.min(1, Math.max(0, t)));
      const grain = noise(x * 30, y * 30, z * 30);
      if (grain > 0.4) out.lerp(this.c2, Math.min(0.55, (grain - 0.4) * 2.2));
    },
    c0: hex('#4A0517'), c1: hex('#8C0E33'), c2: hex('#C23A63'),
    rough: 0.36, coat: 0.5, bump: 0.9,
  },
  // hamusta: pale semolina, plump and a little flattened, a fold where it was sealed
  hamusta: {
    shape(x, y, z) {
      const flat = y > 0 ? 0.7 : 0.58;
      return [x * 1.16, y * flat, z * 1.12];
    },
    disp(x, y, z) {
      const seam = Math.exp(-Math.pow((y + 0.05) * 9, 2)) * 0.035 * (0.6 + 0.4 * noise(x * 6, 0, z * 6));
      return 0.026 * fbm(x * 1.5, y * 1.5, z * 1.5 + 9, 3) + 0.002 * noise(x * 14, y * 14, z * 14) + seam;
    },
    color(x, y, z, out) {
      const t = fbm(x * 2 + 4, y * 2, z * 2) * 0.9 + 0.5;
      out.copy(this.c0).lerp(this.c1, Math.min(1, Math.max(0, t)));
      const stain = fbm(x * 3.5, y * 3.5, z * 3.5 + 11, 2);
      if (stain > 0.18) out.lerp(this.c2, Math.min(0.5, (stain - 0.18) * 2));
    },
    c0: hex('#D6B562'), c1: hex('#F0D88E'), c2: hex('#A99F45'),
    rough: 0.6, coat: 0.18, bump: 0.55,
  },
};
const ORDER = ['nablusia', 'selek', 'hamusta'];

function grainTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, c.width, c.height);
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 26000; i++) {
    const x = rnd() * c.width, y = rnd() * c.height, r = 0.8 + rnd() * 2.6;
    const v = rnd() > 0.5 ? 200 + rnd() * 55 : 20 + rnd() * 60;
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.beginPath(); g.ellipse(x, y, r * (1 + rnd()), r, rnd() * Math.PI, 0, Math.PI * 2); g.fill();
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

/* ---------- Boot ---------- */
const stage = document.querySelector('[data-kubbeh]');
const buttons = [...document.querySelectorAll('button[data-kind]')];
const caption = document.querySelector('[data-kind-caption]');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch { return false; }
}

if (stage && webglOK()) start();

function start() {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const canvas = renderer.domElement;
  canvas.className = 'stage__canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'קובה תלת־ממדי שאפשר לסובב בגרירה');
  stage.appendChild(canvas);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.38;

  const camera = new PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0.75, 4.5);
  camera.lookAt(0, -0.05, 0);

  scene.add(new HemisphereLight('#fff6e6', '#b9c7e8', 0.6));
  const key = new DirectionalLight('#fff1dc', 2.4);
  key.position.set(-2.4, 4.2, 2.6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -2.5; key.shadow.camera.right = 2.5;
  key.shadow.camera.top = 2.5; key.shadow.camera.bottom = -2.5;
  key.shadow.radius = 9; key.shadow.blurSamples = 16;
  key.shadow.bias = -0.0008;
  scene.add(key);
  const rim = new DirectionalLight('#ffd7b0', 1.1);
  rim.position.set(3, 1.5, -3);
  scene.add(rim);

  const opt = stage.dataset;
  if (opt.env) scene.environmentIntensity = +opt.env;
  const floor = new Mesh(new PlaneGeometry(12, 12), new ShadowMaterial({ opacity: opt.shadow ? +opt.shadow : 0.2 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.82;
  floor.receiveShadow = true;
  scene.add(floor);

  // optional vintage plate (white, thin blue rim) the kubbeh rests on
  if (opt.plate) {
    floor.position.y = -0.95;
    const china = new MeshStandardMaterial({ color: '#F7F4EC', roughness: 0.25, metalness: 0 });
    const plate = new Mesh(new CylinderGeometry(2.05, 1.6, 0.1, 128), china);
    plate.position.y = -0.88; plate.receiveShadow = true; plate.castShadow = true;
    const rim = new Mesh(new TorusGeometry(1.86, 0.025, 12, 160), new MeshStandardMaterial({ color: '#2F5FA8', roughness: 0.4 }));
    rim.rotation.x = Math.PI / 2; rim.position.y = -0.825;
    const well = new Mesh(new CylinderGeometry(1.35, 1.35, 0.012, 96), new MeshStandardMaterial({ color: '#EFEBE0', roughness: 0.3 }));
    well.position.y = -0.828; well.receiveShadow = true;
    scene.add(plate, rim, well);
  }

  // geometry: one sphere, three precomputed bodies, morphed on the CPU
  const geo = new SphereGeometry(1, 220, 150);
  const base = geo.attributes.position.array.slice();
  const count = base.length / 3;
  const bodies = {}, paints = {};
  const tmp = new Color();
  for (const name of ORDER) {
    const k = KINDS[name];
    const pos = new Float32Array(base.length), col = new Float32Array(base.length);
    for (let i = 0; i < count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2];
      const [sx, sy, sz] = k.shape(x, y, z);
      const d = 1 + k.disp(x, y, z);
      pos[i * 3] = sx * d; pos[i * 3 + 1] = sy * d; pos[i * 3 + 2] = sz * d;
      k.color(x, y, z, tmp);
      col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
    }
    bodies[name] = pos; paints[name] = col;
  }
  geo.setAttribute('position', new BufferAttribute(bodies.nablusia.slice(), 3));
  geo.setAttribute('color', new BufferAttribute(paints.nablusia.slice(), 3));
  geo.computeVertexNormals();

  const mat = new MeshPhysicalMaterial({
    vertexColors: true, roughness: KINDS.nablusia.rough, metalness: 0,
    clearcoat: KINDS.nablusia.coat, clearcoatRoughness: 0.55, bumpMap: grainTexture(), bumpScale: KINDS.nablusia.bump, sheen: 0.25, sheenRoughness: 0.8, sheenColor: new Color('#ffe2b8'),
  });
  const kubbeh = new Mesh(geo, mat);
  kubbeh.castShadow = true;
  const spinner = new Group();
  spinner.add(kubbeh);
  spinner.rotation.z = 0.12;
  scene.add(spinner);

  /* ----- size ----- */
  function resize() {
    const r = stage.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    // keep ~3.7 world units visible across, whatever the stage's shape
    const span = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect;
    camera.position.z = Math.max(4.2, (opt.span ? +opt.span : 3.7) / span);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  let scrollTwist = 0;

  /* ----- drag with inertia ----- */
  let velY = reduce ? 0 : 0.35, rotY = -0.6, rotX = 0, targetX = 0;
  let dragging = false, lastX = 0, lastY = 0, lastT = 0, dragged = false;
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true; lastX = e.clientX; lastY = e.clientY; lastT = performance.now();
    canvas.setPointerCapture(e.pointerId);
    stage.classList.add('is-grabbing');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now(), dt = Math.max(8, now - lastT);
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    rotY += dx * 0.011;
    velY = (dx * 0.011) / (dt / 1000) * 0.9;
    if (e.pointerType === 'mouse') targetX = Math.max(-0.55, Math.min(0.55, targetX + dy * 0.006));
    lastX = e.clientX; lastY = e.clientY; lastT = now;
    if (!dragged && Math.abs(dx) > 3) { dragged = true; stage.classList.add('was-dragged'); }
  });
  const end = () => { dragging = false; stage.classList.remove('is-grabbing'); };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  // keyboard: arrows spin
  stage.tabIndex = 0;
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { velY -= 3; e.preventDefault(); }
    if (e.key === 'ArrowRight') { velY += 3; e.preventDefault(); }
  });

  /* ----- morph between kinds ----- */
  let from = 'nablusia', to = 'nablusia', mt = 1;
  const posAttr = geo.attributes.position, colAttr = geo.attributes.color;
  function setKind(name) {
    if (name === to && mt >= 1) return;
    from = to; to = name; mt = 0;
    velY += reduce ? 0 : 9;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === name)));
    const btn = buttons.find((b) => b.dataset.kind === name);
    if (caption && btn) caption.textContent = btn.dataset.caption;
    document.dispatchEvent(new CustomEvent('kubbeh:kind', { detail: name }));
    document.documentElement.dataset.kind = name;
    wake();
  }
  buttons.forEach((b) => b.addEventListener('click', () => setKind(b.dataset.kind)));

  function stepMorph(dt) {
    if (mt >= 1) return;
    mt = Math.min(1, mt + dt / (reduce ? 0.01 : 0.85));
    const e = mt < 0.5 ? 4 * mt * mt * mt : 1 - Math.pow(-2 * mt + 2, 3) / 2;
    // a squash-and-settle: the body puffs up mid-morph
    const puff = 1 + Math.sin(mt * Math.PI) * 0.06;
    const A = bodies[from], B = bodies[to], CA = paints[from], CB = paints[to];
    const p = posAttr.array, c = colAttr.array;
    for (let i = 0; i < p.length; i++) {
      p[i] = (A[i] + (B[i] - A[i]) * e) * puff;
      c[i] = CA[i] + (CB[i] - CA[i]) * e;
    }
    posAttr.needsUpdate = true; colAttr.needsUpdate = true;
    geo.computeVertexNormals();
    mat.roughness = lerp(KINDS[from].rough, KINDS[to].rough, e);
    mat.clearcoat = lerp(KINDS[from].coat, KINDS[to].coat, e);
    mat.bumpScale = lerp(KINDS[from].bump, KINDS[to].bump, e);
  }

  /* ----- loop: runs only while the stage is on screen ----- */
  let visible = true, running = false, prev = performance.now(), t = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now; t += dt;
    if (!dragging) {
      rotY += velY * dt;
      const idle = reduce ? 0 : 0.35;
      velY += (idle - velY) * Math.min(1, dt * 1.6); // friction back to idle spin
    }
    rotX += (targetX - rotX) * Math.min(1, dt * 6);
    spinner.rotation.y = rotY + scrollTwist;
    spinner.rotation.x = rotX;
    spinner.position.y = reduce ? 0 : Math.sin(t * 1.6) * 0.06;
    stepMorph(dt);
    renderer.render(scene, camera);
    if (visible && !document.hidden) requestAnimationFrame(frame); else running = false;
  }
  function wake() { if (!running && visible) { running = true; prev = performance.now(); requestAnimationFrame(frame); } }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(stage);
  document.addEventListener('visibilitychange', wake);

  // scrolling turns it too, like a jar being lifted off the shelf
  addEventListener('scroll', () => { scrollTwist = reduce ? 0 : scrollY * 0.004; }, { passive: true });

  stage.classList.add('is-3d');
  wake();
}
