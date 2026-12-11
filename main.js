import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// As cores ficam em sRGB e vão direto para o shader
THREE.ColorManagement.enabled = false;

// 1. CENA, CÂMERA, RENDERIZADOR E CONTROLES
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030306);

const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 120);
camera.position.set(0, 0.9, 7.4);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.2, 0);
controls.enableDamping = true;
controls.enablePan = false;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.1;
controls.minDistance = 3;
controls.maxDistance = 12;

// 2. UTILITÁRIOS
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ss = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function M(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));
  return new THREE.Matrix4().compose(V(x, y, z), q, V(1, 1, 1));
}
function MQ(pos, dir, spin = 0) {
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize());
  q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), spin));
  return new THREE.Matrix4().compose(pos, q, V(1, 1, 1));
}

// 3. NUVEM DE PONTOS (cada órgão da flor vira milhares de pontos coloridos)
class Cloud {
  constructor() {
    this.p = []; this.n = []; this.c = []; this.s = [];
    this.m = new THREE.Matrix4(); this.nm = new THREE.Matrix3(); this.stack = [];
    this._a = V(); this._b = V();
  }
  begin(m) { this.stack.push(this.m.clone()); this.m.multiply(m); this.nm.getNormalMatrix(this.m); }
  end() { this.m = this.stack.pop(); this.nm.getNormalMatrix(this.m); }
  add(p, n, c, size) {
    const a = this._a.copy(p).applyMatrix4(this.m);
    const b = this._b.copy(n).applyMatrix3(this.nm).normalize();
    this.p.push(a.x, a.y, a.z); this.n.push(b.x, b.y, b.z);
    this.c.push(c.r, c.g, c.b); this.s.push(size);
  }
  build(material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('aColor', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aSize', new THREE.Float32BufferAttribute(this.s, 1));
    return new THREE.Points(g, material);
  }
}

const pointScale = () =>
  (innerHeight * renderer.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));

const pointMaterial = new THREE.ShaderMaterial({
  uniforms: {
    uScale: { value: pointScale() },
    uTime: { value: 0 },
    uLight: { value: V(0.45, 0.75, 0.55).normalize() }
  },
  vertexShader: `
    attribute vec3 aColor;
    attribute float aSize;
    uniform float uScale;
    uniform float uTime;
    uniform vec3 uLight;
    varying vec3 vColor;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vec3 n = normalize(normalMatrix * normal);
      float diff = abs(dot(n, uLight));
      float rim = pow(1.0 - abs(n.z), 2.0);
      float depth = smoothstep(11.0, 5.5, -mv.z);
      float shimmer = 0.95 + 0.05 * sin(uTime * 2.4 + position.x * 41.0 + position.y * 29.0);
      vColor = aColor * (0.36 + 0.74 * diff + 0.22 * rim) * mix(0.5, 1.0, depth) * shimmer;
      gl_PointSize = aSize * uScale / -mv.z;
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragmentShader: `
    varying vec3 vColor;
    void main() {
      vec2 c = gl_PointCoord - 0.5;
      float d = dot(c, c);
      if (d > 0.25) discard;
      gl_FragColor = vec4(vColor * (1.05 - d * 1.2), 1.0);
    }
  `
});

// 4. TEMAS DE CORES (borda, centro, centro escuro, pintas e garganta)
const FLOWER_THEMES = {
  rose: { name: 'Rosa Lírio', swatch: '#f2559a', edge: '#fff3f6', center: '#f2559a', deep: '#c4206a', spot: '#6e0d38', throat: '#d8e878' },
  pearl: { name: 'Pérola', swatch: '#f7f1e8', edge: '#ffffff', center: '#fbf3ec', deep: '#f0d6e0', spot: '#a0705e', throat: '#dfe899' },
  solar: { name: 'Dourado', swatch: '#ffb703', edge: '#fff0b0', center: '#ffb012', deep: '#f07a12', spot: '#7a2505', throat: '#f2f2a0' },
  lavender: { name: 'Lavanda', swatch: '#bc93f7', edge: '#f6efff', center: '#bc93f7', deep: '#8452cf', spot: '#40166f', throat: '#e2eeaa' },
  crimson: { name: 'Carmesim', swatch: '#e82c58', edge: '#ffe3ea', center: '#e82c58', deep: '#9c1233', spot: '#3f0414', throat: '#dfe9a0' }
};
let currentThemeKey = 'rose';

// 5. PÉTALA (TÉPALA) PARAMÉTRICA
function petalColor(c, T, u, v, rnd, spots, ph) {
  const av = Math.abs(v);
  c.copy(T.center).lerp(T.deep, Math.max(0, 1 - av * 1.6) * 0.55 * (1 - u * 0.5));
  const wobble = 0.07 * Math.sin(u * 19 + ph) * Math.cos(v * 9 + ph);
  c.lerp(T.edge, ss(0.42, 0.9, av + 0.12 * u + wobble));       // margem clara
  c.lerp(T.edge, ss(0.82, 1.0, u) * 0.5);                      // ponta clara
  c.lerp(T.throat, ss(0.55, 0.05, u) * ss(0.14, 0.0, av) * 0.95); // faixa da garganta
  c.lerp(T.throat, ss(0.12, 0.0, u) * 0.6);
  for (const [su, sv, sr] of spots) {
    const du = (u - su) * 2.4, dv = v - sv;
    if (du * du + dv * dv < sr * sr) { c.lerp(T.spot, 0.85); break; }
  }
  c.multiplyScalar(0.9 + rnd() * 0.16); // granulação natural
}

function addPetal(cloud, T, rnd, o) {
  // Nervura central integrada: abre e depois recurva para trás
  const N = 96, Y = new Float32Array(N + 1), R = new Float32Array(N + 1), TH = new Float32Array(N + 1);
  const ds = o.length / N;
  for (let i = 0; i <= N; i++) {
    TH[i] = o.open + o.recurve * Math.pow(i / N, 1.6);
    if (i > 0) {
      Y[i] = Y[i - 1] + ds * Math.cos(TH[i]);
      R[i] = R[i - 1] + ds * Math.sin(TH[i]);
    }
  }
  const width = (u) => o.width * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.58)), 0.8);

  const pos = (u, v, out) => {
    u = Math.min(Math.max(u, 0), 1);
    const f = u * N, i = Math.min(N - 1, Math.floor(f)), t = f - i;
    const y = Y[i] + (Y[i + 1] - Y[i]) * t;
    const r = R[i] + (R[i + 1] - R[i]) * t;
    const th = TH[i] + (TH[i + 1] - TH[i]) * t;
    const av = Math.abs(v);
    const cup = o.cup * v * v * Math.sin(Math.PI * u);
    const groove = o.groove * Math.exp(-v * v * 40) * (1 - u);
    const ruffle = o.ruffle * Math.pow(av, 3) * Math.sin(u * o.freq + o.phase + av * 3) * Math.sin(Math.PI * Math.min(1, u * 1.3));
    const curl = -0.06 * o.length * Math.pow(av, 2.5) * u * u;
    const k = cup - groove + ruffle + curl;
    out.set(v * width(u), y + k * Math.sin(th), r - k * Math.cos(th));
  };

  const spots = [];
  for (let i = 0; i < o.spots; i++) {
    const su = 0.08 + rnd() * 0.55;
    spots.push([su, (rnd() * 2 - 1) * (0.6 - su * 0.35), 0.02 + rnd() * 0.045]);
  }

  const p = V(), pu = V(), pv = V(), n = V(), c = new THREE.Color(), e = 0.002;
  let placed = 0;
  while (placed < o.count) {
    const u = rnd(), v = rnd() * 2 - 1;
    if (rnd() > width(u) / o.width) continue; // densidade uniforme pela área
    placed++;
    pos(u, v, p); pos(u + e, v, pu); pos(u, v + e, pv);
    n.crossVectors(pu.sub(p), pv.sub(p)).normalize();
    petalColor(c, T, u, v, rnd, spots, o.phase);
    cloud.add(p, n, c, o.size * (0.8 + rnd() * 0.4));

    // Papilas: pequenos relevos na base interna da pétala
    if (u < 0.42 && Math.abs(v) < 0.5 && rnd() < 0.08) {
      p.addScaledVector(n, 0.004 + rnd() * 0.014 * o.length);
      c.copy(rnd() < 0.5 ? T.spot : T.deep);
      cloud.add(p, n, c, o.size * 1.2);
    }
  }
}

// 6. ÓRGÃOS AUXILIARES
function tubeCloud(cloud, curve, radiusAt, count, colorAt, size, rnd) {
  const p = V(), t = V(), a = V(), b = V(), n = V(), up = V(), c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const s = rnd();
    curve.getPoint(s, p); curve.getTangent(s, t);
    up.set(Math.abs(t.y) > 0.9 ? 1 : 0, Math.abs(t.y) > 0.9 ? 0 : 1, 0);
    a.crossVectors(t, up).normalize(); b.crossVectors(t, a);
    const ang = rnd() * Math.PI * 2;
    n.copy(a).multiplyScalar(Math.cos(ang)).addScaledVector(b, Math.sin(ang));
    p.addScaledVector(n, radiusAt(s));
    colorAt(c, s);
    c.multiplyScalar(0.88 + rnd() * 0.22);
    cloud.add(p, n, c, size * (0.8 + rnd() * 0.4));
  }
}

function ellipsoid(cloud, rx, ry, rz, count, colorAt, size, rnd) {
  const p = V(), n = V(), s = V(), c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const y = rnd() * 2 - 1, th = rnd() * Math.PI * 2, r = Math.sqrt(1 - y * y);
    s.set(r * Math.cos(th), y, r * Math.sin(th));
    p.set(s.x * rx, s.y * ry, s.z * rz);
    n.set(s.x / rx, s.y / ry, s.z / rz).normalize();
    colorAt(c);
    cloud.add(p, n, c, size * (0.8 + rnd() * 0.4));
  }
}

function addStamens(cloud, rnd, s) {
  const fil = new THREE.Color('#e9efc6');
  const anther = new THREE.Color('#8b3a17'), pollen = new THREE.Color('#d2601e');
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + 0.5 + (rnd() - 0.5) * 0.3;
    const reach = (0.55 + rnd() * 0.1) * s;
    const curve = new THREE.QuadraticBezierCurve3(
      V(0, 0.02 * s, 0),
      V(Math.cos(a) * 0.08 * s, reach * 0.75, Math.sin(a) * 0.08 * s),
      V(Math.cos(a) * reach * 0.55, reach, Math.sin(a) * reach * 0.55)
    );
    tubeCloud(cloud, curve, () => 0.006 * s, Math.round(260 * s), (c) => c.copy(fil), 0.011 * s, rnd);
    const tip = curve.getPoint(1);
    cloud.begin(M(tip.x, tip.y + 0.01 * s, tip.z, 0, -(a + Math.PI / 2), 0));
    ellipsoid(cloud, 0.06 * s, 0.014 * s, 0.02 * s, Math.round(320 * s),
      (c) => c.copy(anther).lerp(pollen, rnd()), 0.012 * s, rnd);
    cloud.end();
  }
  // Pistilo central com estigma verde
  const style = new THREE.QuadraticBezierCurve3(V(0, 0, 0), V(0.02 * s, 0.4 * s, 0), V(0.05 * s, 0.72 * s, 0.03 * s));
  tubeCloud(cloud, style, () => 0.009 * s, Math.round(320 * s), (c) => c.set('#dfe8b0'), 0.012 * s, rnd);
  const top = style.getPoint(1);
  cloud.begin(M(top.x, top.y, top.z));
  ellipsoid(cloud, 0.035 * s, 0.03 * s, 0.035 * s, Math.round(220 * s), (c) => c.set('#5d7a2a'), 0.012 * s, rnd);
  cloud.end();
}

function addFlower(cloud, T, rnd, s) {
  for (let i = 0; i < 6; i++) {
    const inner = i % 2 === 0;
    cloud.begin(M(0, 0, 0, 0, i * Math.PI / 3 + (rnd() - 0.5) * 0.12, 0));
    addPetal(cloud, T, rnd, {
      length: (inner ? 1.0 : 1.06) * s,
      width: (inner ? 0.24 : 0.19) * s,
      open: inner ? 0.5 : 0.62,
      recurve: (inner ? 1.35 : 1.55) + (rnd() - 0.5) * 0.2,
      cup: 0.06 * s, groove: 0.03 * s,
      ruffle: (inner ? 0.03 : 0.018) * s,
      freq: 24 + rnd() * 8, phase: rnd() * 6.28,
      spots: inner ? 60 : 45,
      count: Math.round(4500 * s * s),
      size: 0.016 * s
    });
    cloud.end();
  }
  cloud.begin(M(0, -0.05 * s, 0));
  ellipsoid(cloud, 0.05 * s, 0.09 * s, 0.05 * s, 300, (c) => c.set('#4f7d2c'), 0.014 * s, rnd);
  cloud.end();
  addStamens(cloud, rnd, s);
}

function addBud(cloud, T, rnd, s) {
  const L = 0.75 * s, R = 0.1 * s, p = V(), n = V(), c = new THREE.Color();
  const green = new THREE.Color('#6f8f30'), lime = new THREE.Color('#c8d36a');
  for (let i = 0, count = Math.round(2600 * s); i < count; i++) {
    const t = rnd(), a = rnd() * Math.PI * 2;
    const prof = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.85);
    const ridge = 1 + 0.09 * Math.pow(Math.abs(Math.cos(1.5 * a)), 4); // três sulcos
    p.set(Math.cos(a) * R * prof * ridge, t * L, Math.sin(a) * R * prof * ridge);
    n.set(Math.cos(a), (t - 0.5) * 0.6, Math.sin(a)).normalize();
    c.copy(green).lerp(lime, ss(0.1, 0.6, t)).lerp(T.deep, ss(0.7, 1.0, t) * 0.45);
    c.multiplyScalar(0.88 + rnd() * 0.2);
    cloud.add(p, n, c, 0.016 * s * (0.8 + rnd() * 0.4));
  }
}

function addLeaf(cloud, rnd, L, W) {
  const p = V(), pu = V(), pv = V(), n = V(), c = new THREE.Color();
  const g1 = new THREE.Color('#4a8a32'), g2 = new THREE.Color('#2a5a20');
  const pos = (u, v, out) => {
    const w = W * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.7)), 0.9);
    out.set(v * w, L * (u - 0.3 * u * u * u), L * 0.35 * u * u + 0.04 * L * v * v);
  };
  for (let i = 0, count = Math.round(L * W * 30000); i < count; i++) {
    const u = rnd(), v = rnd() * 2 - 1;
    pos(u, v, p); pos(u + 0.002, v, pu); pos(u, v + 0.002, pv);
    n.crossVectors(pu.sub(p), pv.sub(p)).normalize();
    c.copy(g1).lerp(g2, Math.abs(v) * 0.8).multiplyScalar(0.88 + rnd() * 0.2);
    cloud.add(p, n, c, 0.014 * (0.8 + rnd() * 0.4));
  }
}

function addStem(cloud, rnd, base, head, dir, radius, withLeaves) {
  const mid = base.clone().lerp(head, 0.5).multiply(V(0.6, 1, 0.6));
  const neck = head.clone().addScaledVector(dir, -0.35);
  const curve = new THREE.CatmullRomCurve3([base, mid, neck, head]);
  const len = curve.getLength();
  const g1 = new THREE.Color('#3f6e2c'), g2 = new THREE.Color('#5a8f3a');
  tubeCloud(cloud, curve, (s) => radius * (1.15 - 0.3 * s), Math.round(len * 2200),
    (c, s) => c.copy(g1).lerp(g2, s * 0.6), 0.014, rnd);
  if (!withLeaves) return;
  for (let k = 0; k < 4; k++) {
    const pt = curve.getPoint(0.15 + k * 0.13);
    cloud.begin(M(pt.x, pt.y, pt.z, 0.55 + rnd() * 0.25, rnd() * Math.PI * 2, 0));
    addLeaf(cloud, rnd, 0.5 + rnd() * 0.2, 0.055);
    cloud.end();
  }
}

// 7. COMPOSIÇÃO DO BUQUÊ
const FLOWERS = [
  { head: [0.05, 1.35, 0.15], dir: [0.1, 1, 0.35], s: 1.0, spin: 0.2 },
  { head: [1.15, 0.8, 0.35], dir: [1, 0.65, 0.35], s: 0.92, spin: 1.1 },
  { head: [-1.1, 0.85, 0.3], dir: [-1, 0.7, 0.3], s: 0.9, spin: 2.3 },
  { head: [0.55, 0.45, -1.05], dir: [0.45, 0.55, -1], s: 0.86, spin: 0.7 },
  { head: [-0.65, 0.3, -0.95], dir: [-0.55, 0.5, -1], s: 0.84, spin: 1.9 }
];
const BUDS = [
  { head: [0.45, 1.9, -0.35], dir: [0.2, 1, -0.15], s: 1.0 },
  { head: [-0.5, 1.75, -0.15], dir: [-0.25, 1, -0.05], s: 0.85 },
  { head: [1.35, 1.45, -0.45], dir: [0.45, 1, -0.2], s: 0.75 }
];

let bouquet = null;

function buildBouquet(themeKey) {
  const src = FLOWER_THEMES[themeKey] || FLOWER_THEMES.rose;
  const T = {};
  ['edge', 'center', 'deep', 'spot', 'throat'].forEach((k) => (T[k] = new THREE.Color(src[k])));

  const rnd = mulberry32(7); // mesma semente: a forma não muda ao trocar a cor
  const cloud = new Cloud();

  FLOWERS.forEach((f) => {
    const base = V((rnd() - 0.5) * 0.12, -2.2, (rnd() - 0.5) * 0.12);
    const head = V(...f.head), dir = V(...f.dir).normalize();
    addStem(cloud, rnd, base, head, dir, 0.024, true);
    cloud.begin(MQ(head, dir, f.spin));
    addFlower(cloud, T, rnd, f.s);
    cloud.end();
  });

  BUDS.forEach((b) => {
    const base = V((rnd() - 0.5) * 0.12, -2.2, (rnd() - 0.5) * 0.12);
    const head = V(...b.head), dir = V(...b.dir).normalize();
    addStem(cloud, rnd, base, head, dir, 0.016, false);
    cloud.begin(MQ(head, dir, 0));
    addBud(cloud, T, rnd, b.s);
    cloud.end();
  });

  if (bouquet) {
    scene.remove(bouquet);
    bouquet.geometry.dispose();
  }
  bouquet = cloud.build(pointMaterial);
  bouquet.position.y = -0.3;
  scene.add(bouquet);
}

buildBouquet(currentThemeKey);

// 8. ESTRELAS CINTILANTES
function createStarfield(count = 440) {
  const positions = new Float32Array(count * 3), sizes = new Float32Array(count), phases = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const radius = 9 + Math.random() * 24, theta = Math.random() * Math.PI * 2, phi = Math.acos(2 * Math.random() - 1);
    positions.set([radius * Math.sin(phi) * Math.cos(theta), radius * Math.cos(phi) + 1.5, radius * Math.sin(phi) * Math.sin(theta)], i * 3);
    sizes[i] = 0.05 + Math.pow(Math.random(), 2.2) * 0.14;
    phases[i] = Math.random() * Math.PI * 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      attribute float aSize; attribute float aPhase; uniform float uTime; varying float vTw;
      void main() {
        float w = 0.5 + 0.5 * sin(uTime * 2.2 + aPhase);
        vTw = 0.35 + 0.65 * pow(w, 1.6);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * (260.0 / max(1.0, -mv.z)) * (0.75 + 0.45 * w);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vTw;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(vec3(1.0, 0.97, 1.0), smoothstep(0.5, 0.0, d) * vTw);
      }`
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);
  return { points, mat };
}
const starfield = createStarfield();

// 9. MENU RECOLHÍVEL (mesmas classes do style.css)
function createThemeMenu() {
  const drawer = document.createElement('aside');
  drawer.className = 'color-drawer';
  drawer.setAttribute('aria-label', 'Trocar cor do lírio');

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'color-drawer__toggle';
  toggleBtn.setAttribute('aria-expanded', 'true');
  toggleBtn.innerHTML = '<span>trocar cor do lírio</span><span class="color-drawer__chevron">▾</span>';

  const panel = document.createElement('div');
  panel.className = 'color-drawer__panel';
  const wrap = document.createElement('div');
  wrap.className = 'color-drawer__buttons';

  Object.entries(FLOWER_THEMES).forEach(([key, theme]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `theme-btn ${key === currentThemeKey ? 'is-active' : ''}`;
    btn.dataset.theme = key;
    btn.innerHTML = `<span class="theme-swatch" style="background:${theme.swatch}"></span><span>${theme.name}</span>`;
    btn.addEventListener('click', () => {
      currentThemeKey = key;
      wrap.querySelectorAll('.theme-btn').forEach((el) => el.classList.toggle('is-active', el.dataset.theme === key));
      buildBouquet(key);
    });
    wrap.appendChild(btn);
  });

  toggleBtn.addEventListener('click', () => {
    const collapsed = drawer.classList.toggle('is-collapsed');
    toggleBtn.setAttribute('aria-expanded', String(!collapsed));
  });

  panel.appendChild(wrap);
  drawer.append(toggleBtn, panel);
  document.body.appendChild(drawer);
}
createThemeMenu();

// 10. RESPONSIVIDADE E ANIMAÇÃO
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  pointMaterial.uniforms.uScale.value = pointScale();
});

if (matchMedia('(prefers-reduced-motion: reduce)').matches) controls.autoRotate = false;

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  pointMaterial.uniforms.uTime.value = t;
  starfield.mat.uniforms.uTime.value = t;
  starfield.points.rotation.y = t * 0.025;
  if (bouquet) {
    bouquet.rotation.z = Math.sin(t * 0.8) * 0.02;
    bouquet.rotation.x = Math.sin(t * 0.6) * 0.015;
  }
  controls.update();
  renderer.render(scene, camera);
}
animate();