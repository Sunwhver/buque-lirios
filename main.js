import * as THREE from 'three';

// ==========================================
// 1. CENA, CÂMERA E RENDERIZADOR
// ==========================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030306);

const camera = new THREE.PerspectiveCamera(
  42,
  window.innerWidth / window.innerHeight,
  0.1,
  120
);
camera.position.set(0, 1.45, 6.4);
camera.lookAt(0, 0.55, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
document.body.appendChild(renderer.domElement);

// ==========================================
// 2. ILUMINAÇÃO
// ==========================================
const ambientLight = new THREE.AmbientLight(0xfff6fa, 0.58);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xfff2f7, 2.35);
keyLight.position.set(3.8, 6.8, 4.8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const warmFill = new THREE.PointLight(0xff85b8, 1.65, 18);
warmFill.position.set(-3.4, 2.4, 3.0);
scene.add(warmFill);

const rimLight = new THREE.DirectionalLight(0xc2d9ff, 0.95);
rimLight.position.set(-3.5, 3.2, -4.5);
scene.add(rimLight);

// ==========================================
// 3. TEMAS DE CORES DOS LÍRIOS
// ==========================================
const FLOWER_THEMES = {
  rose: {
    name: 'Rosa Lírio',
    swatch: '#ff66a3',
    variants: [
      { baseHex: '#f1f8be', midHex: '#ff66a3', tipHex: '#c21e6a', spotHex: '#5c0c32' },
      { baseHex: '#f6f9cb', midHex: '#ff82b8', tipHex: '#d4337c', spotHex: '#691139' },
      { baseHex: '#e7f3a6', midHex: '#f25796', tipHex: '#ad185e', spotHex: '#4f092a' }
    ]
  },
  pearl: {
    name: 'Pérola',
    swatch: '#f5efe6',
    variants: [
      { baseHex: '#e7f09e', midHex: '#fff9f5', tipHex: '#f3d6e4', spotHex: '#8d5b4c' },
      { baseHex: '#edf3ae', midHex: '#ffffff', tipHex: '#fce7f0', spotHex: '#7d4e3d' },
      { baseHex: '#dfe993', midHex: '#f9f2ec', tipHex: '#e8c5d5', spotHex: '#6e4335' }
    ]
  },
  solar: {
    name: 'Dourado',
    swatch: '#ffb703',
    variants: [
      { baseHex: '#fff3b0', midHex: '#ffaa00', tipHex: '#e85d04', spotHex: '#6a1b00' },
      { baseHex: '#fff7c2', midHex: '#ffc300', tipHex: '#f48c06', spotHex: '#752200' },
      { baseHex: '#f9e79f', midHex: '#fb8500', tipHex: '#d00000', spotHex: '#590d00' }
    ]
  },
  lavender: {
    name: 'Lavanda',
    swatch: '#b589f6',
    variants: [
      { baseHex: '#eef6b8', midHex: '#b589f6', tipHex: '#7b46c9', spotHex: '#3b186e' },
      { baseHex: '#f4f9c9', midHex: '#c7a2fa', tipHex: '#8c5ad6', spotHex: '#451d7d' },
      { baseHex: '#e5efa8', midHex: '#9f6ee8', tipHex: '#6835b5', spotHex: '#31125e' }
    ]
  },
  crimson: {
    name: 'Carmesim',
    swatch: '#e61c4b',
    variants: [
      { baseHex: '#f3f7b7', midHex: '#e61c4b', tipHex: '#8f0828', spotHex: '#3d0210' },
      { baseHex: '#f7f9c6', midHex: '#f23561', tipHex: '#a60d31', spotHex: '#470314' },
      { baseHex: '#e8eea5', midHex: '#cc123e', tipHex: '#780520', spotHex: '#33010c' }
    ]
  }
};

let currentThemeKey = 'rose';

// ==========================================
// 4. ESTRELAS CINTILANTES NO FUNDO
// ==========================================
function createStarfield(count = 420) {
  const positions = new Float32Array(count * 3);
  const baseSizes = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    // Distribuição esférica ampla ao redor do buquê
    const radius = 9 + Math.random() * 24;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.cos(phi) + 1.5;
    positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

    baseSizes[i] = 0.05 + Math.pow(Math.random(), 2.2) * 0.14;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(baseSizes, 1));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  // Sprite circular suave para não gerar quadrados nas estrelas
  const spriteCanvas = document.createElement('canvas');
  spriteCanvas.width = 64;
  spriteCanvas.height = 64;
  const sCtx = spriteCanvas.getContext('2d');
  const grad = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.35, 'rgba(255, 248, 255, 0.85)');
  grad.addColorStop(0.7, 'rgba(210, 225, 255, 0.22)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 64, 64);

  const starTexture = new THREE.CanvasTexture(spriteCanvas);
  starTexture.colorSpace = THREE.SRGBColorSpace;

  const starMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uMap: { value: starTexture }
    },
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      varying float vTwinkle;

      void main() {
        float wave = 0.5 + 0.5 * sin(uTime * 2.2 + aPhase);
        vTwinkle = 0.35 + 0.65 * pow(wave, 1.6);

        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * (260.0 / max(1.0, -mvPosition.z)) * (0.75 + 0.45 * wave);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      varying float vTwinkle;

      void main() {
        vec4 tex = texture2D(uMap, gl_PointCoord);
        gl_FragColor = vec4(tex.rgb, tex.a * vTwinkle);
      }
    `
  });

  const points = new THREE.Points(starGeo, starMat);
  scene.add(points);
  return { points, starMat };
}

const starfield = createStarfield(450);

// ==========================================
// 5. TEXTURA PROCEDURAL DA PÉTALA (LÍRIO)
// ==========================================
function createLilyPetalTexture({
  baseHex = '#f1f8be',
  midHex = '#ff66a3',
  tipHex = '#c21e6a',
  spotHex = '#5c0c32',
  seed = 1
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  let s = seed * 9301 + 49297;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };

  // y = canvas.height é a base (u = 0), y = 0 é a ponta (u = 1)
  const grad = ctx.createLinearGradient(0, canvas.height, 0, 0);
  grad.addColorStop(0.0, baseHex);
  grad.addColorStop(0.24, midHex);
  grad.addColorStop(0.76, midHex);
  grad.addColorStop(1.0, tipHex);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Faixa central clara / nervura suave
  const centerGrad = ctx.createLinearGradient(canvas.width * 0.3, 0, canvas.width * 0.7, 0);
  centerGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  centerGrad.addColorStop(0.5, 'rgba(255, 250, 225, 0.28)');
  centerGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = centerGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Nervuras longitudinais orgânicas
  ctx.strokeStyle = 'rgba(255, 240, 248, 0.14)';
  for (let i = 1; i <= 11; i++) {
    const xPos = (canvas.width / 12) * i;
    ctx.lineWidth = i === 6 ? 2.4 : 1.0;
    ctx.beginPath();
    ctx.moveTo(canvas.width * 0.5, canvas.height);
    ctx.quadraticCurveTo(xPos, canvas.height * 0.5, canvas.width * 0.5, 0);
    ctx.stroke();
  }

  // Pintas / manchas naturais de lírio
  for (let i = 0; i < 72; i++) {
    const t = 0.16 + rand() * 0.58;
    const y = canvas.height * (1 - t);
    const spread = (rand() - 0.5) * 0.62 * Math.sin(Math.PI * t);
    const x = canvas.width * (0.5 + spread);
    const r = 1.3 + rand() * 3.0;

    ctx.fillStyle = spotHex;
    ctx.globalAlpha = 0.24 + rand() * 0.45;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.85, r * 1.3, (rand() - 0.5) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  return texture;
}

// ==========================================
// 6. GEOMETRIA ORGÂNICA DE PÉTALA GRANDE E CAINTE
// ==========================================
function createPetalGeometry({
  length = 1.48,
  maxWidth = 0.58,
  bloom = 0.82,
  cupDepth = 0.12,
  segmentsU = 52,
  segmentsV = 34
} = {}) {
  const geometry = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const indices = [];

  const b = THREE.MathUtils.clamp(bloom, 0, 1);

  // Ângulo inicial abre bastante para fora e curva suavemente para baixo na ponta
  const startAngle = THREE.MathUtils.lerp(0.32, 1.28, b);
  const bendProgress = THREE.MathUtils.lerp(0.28, 1.05, b);

  const stepU = 1 / segmentsU;
  const ds = length * stepU;
  const cumY = new Array(segmentsU + 1).fill(0);
  const cumR = new Array(segmentsU + 1).fill(0);

  for (let i = 1; i <= segmentsU; i++) {
    const uPrev = (i - 1) * stepU;
    // Ao passar de ~1.57 rad (90°), cos(theta) fica negativo e a ponta cai suavemente
    const theta = startAngle + Math.pow(uPrev, 1.35) * bendProgress;
    cumR[i] = cumR[i - 1] + ds * Math.sin(theta);
    cumY[i] = cumY[i - 1] + ds * Math.cos(theta);
  }

  for (let i = 0; i <= segmentsU; i++) {
    const u = i / segmentsU;

    // Perfil largo e natural de lírio com ponta afilada suave (sem quina seca)
    const bodyCurve = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.68);
    const tipSmooth = Math.pow(Math.max(0, 1 - u), 0.52);
    const widthProfile = bodyCurve * tipSmooth * maxWidth * 1.28;

    // Ondulação orgânica suave nas bordas ao longo do comprimento
    const waveAlongLength =
      Math.sin(u * Math.PI * 2.5) * 0.022 * Math.sin(Math.PI * u) +
      Math.cos(u * Math.PI * 4.0) * 0.008 * u;

    for (let j = 0; j <= segmentsV; j++) {
      const v = (j / segmentsV) * 2 - 1; // -1 a +1
      const absV = Math.abs(v);

      // Suaviza o final de v perto das bordas para evitar degraus geométricos
      const edgeFade = 1 - Math.pow(absV, 6);
      const groove = cupDepth * Math.sin(Math.PI * u) * (1 - Math.pow(absV, 1.85));
      const borderCurl = 0.055 * Math.pow(absV, 2.2) * Math.sin(Math.PI * Math.pow(u, 0.85));

      const x = v * widthProfile;
      const y = cumY[i] + waveAlongLength * edgeFade;
      const z = cumR[i] + groove - borderCurl;

      positions.push(x, y, z);
      uvs.push((v + 1) * 0.5, u);
    }
  }

  const rowStride = segmentsV + 1;
  for (let i = 0; i < segmentsU; i++) {
    for (let j = 0; j < segmentsV; j++) {
      const a = i * rowStride + j;
      const bIdx = (i + 1) * rowStride + j;
      const c = (i + 1) * rowStride + (j + 1);
      const d = i * rowStride + (j + 1);

      indices.push(a, bIdx, d);
      indices.push(bIdx, c, d);
    }
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

// ==========================================
// 7. CONSTRUTOR DE LÍRIO ORGÂNICO
// ==========================================
function createLeafMesh(material, scale = 1) {
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.14 * scale, 0.24 * scale, 0.1 * scale, 0.58 * scale, 0, 1.05 * scale);
  leafShape.bezierCurveTo(-0.1 * scale, 0.58 * scale, -0.14 * scale, 0.24 * scale, 0, 0);

  const geo = new THREE.ShapeGeometry(leafShape, 24);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / (1.05 * scale);
    const x = pos.getX(i);
    const arch = Math.pow(y, 1.7) * 0.24 * scale;
    const channel = Math.abs(x) * 0.12 * Math.sin(Math.PI * y);
    pos.setZ(i, arch + channel);
  }
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createLilyFlower({
  palette,
  stemHeight = 2.4,
  stemCurveOffset = 0.16,
  bloom = 0.82,
  scale = 1,
  seed = 1
} = {}) {
  const flowerGroup = new THREE.Group();

  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x2d5e27,
    roughness: 0.62,
    metalness: 0.03,
    side: THREE.DoubleSide
  });

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -stemHeight, 0),
    new THREE.Vector3(stemCurveOffset * 0.45, -stemHeight * 0.55, stemCurveOffset * 0.35),
    new THREE.Vector3(stemCurveOffset, -stemHeight * 0.18, 0),
    new THREE.Vector3(0, 0, 0)
  ]);

  const stemGeo = new THREE.TubeGeometry(curve, 36, 0.028 * scale, 14, false);
  const stemMesh = new THREE.Mesh(stemGeo, stemMat);
  stemMesh.castShadow = true;
  flowerGroup.add(stemMesh);

  const leafHeights = [0.32, 0.58, 0.8];
  leafHeights.forEach((ratio, idx) => {
    const leafPivot = new THREE.Group();
    leafPivot.position.copy(curve.getPointAt(1 - ratio));
    leafPivot.rotation.y = idx * 2.15 + 0.4;
    leafPivot.rotation.x = Math.PI * 0.38;

    const leafMesh = createLeafMesh(stemMat, scale * (1.12 - idx * 0.14));
    leafPivot.add(leafMesh);
    flowerGroup.add(leafPivot);
  });

  const headGroup = new THREE.Group();
  flowerGroup.add(headGroup);

  const petalTexture = createLilyPetalTexture({
    baseHex: palette.baseHex,
    midHex: palette.midHex,
    tipHex: palette.tipHex,
    spotHex: palette.spotHex,
    seed
  });

  const petalMat = new THREE.MeshStandardMaterial({
    map: petalTexture,
    roughness: 0.4,
    metalness: 0.02,
    side: THREE.DoubleSide
  });

  const petalMeshes = [];

  for (let i = 0; i < 6; i++) {
    const isOuter = i % 2 === 1;
    const petalGeo = createPetalGeometry({
      length: (isOuter ? 1.48 : 1.38) * scale,
      maxWidth: (isOuter ? 0.55 : 0.6) * scale,
      bloom: Math.min(1, bloom + (isOuter ? 0.08 : -0.03)),
      cupDepth: 0.12 * scale,
      segmentsU: 52,
      segmentsV: 34
    });

    const petalPivot = new THREE.Group();
    petalPivot.rotation.y = (i / 6) * Math.PI * 2 + (isOuter ? 0.12 : 0);

    const petalMesh = new THREE.Mesh(petalGeo, petalMat);
    petalMesh.castShadow = true;
    petalMesh.receiveShadow = true;
    petalPivot.add(petalMesh);
    headGroup.add(petalPivot);
    petalMeshes.push(petalMesh);
  }

  // Estames curvos e anteras orgânicas
  const filamentMat = new THREE.MeshStandardMaterial({
    color: 0xeef5b5,
    roughness: 0.45
  });
  const antherMat = new THREE.MeshStandardMaterial({
    color: 0xc95b1e,
    roughness: 0.65
  });

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + 0.25;
    const stamenGroup = new THREE.Group();
    stamenGroup.rotation.y = angle;

    const s = scale;
    const filamentCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.04 * s, 0),
      new THREE.Vector3(0.07 * s, 0.3 * s, 0.02 * s),
      new THREE.Vector3(0.21 * s, 0.56 * s, 0.04 * s)
    ]);

    const filamentGeo = new THREE.TubeGeometry(filamentCurve, 16, 0.007 * s, 8, false);
    const filament = new THREE.Mesh(filamentGeo, filamentMat);

    const antherGeo = new THREE.SphereGeometry(0.025 * s, 12, 10);
    antherGeo.scale(0.8, 2.2, 0.8);
    const anther = new THREE.Mesh(antherGeo, antherMat);
    anther.position.set(0.22 * s, 0.58 * s, 0.04 * s);
    anther.rotation.z = -0.58;

    stamenGroup.add(filament, anther);
    headGroup.add(stamenGroup);
  }

  return { flowerGroup, headGroup, petalMeshes, seed };
}

// ==========================================
// 8. MONTAGEM DO BUQUÊ (v3)
// ==========================================
const bouquetGroup = new THREE.Group();
bouquetGroup.position.y = -0.22;
scene.add(bouquetGroup);

const flowerConfigs = [
  { pos: [0, 1.38, 0], rot: [0.12, 0.2, -0.04], scale: 1.08, bloom: 0.88, stemHeight: 2.35, variantIdx: 0 },
  { pos: [0.68, 1.08, 0.38], rot: [0.22, 0.9, -0.32], scale: 0.96, bloom: 0.8, stemHeight: 2.05, variantIdx: 1 },
  { pos: [-0.7, 1.04, 0.3], rot: [0.24, -0.8, 0.36], scale: 0.94, bloom: 0.76, stemHeight: 2.0, variantIdx: 2 },
  { pos: [0.16, 0.96, -0.72], rot: [-0.34, 2.1, 0.14], scale: 0.92, bloom: 0.74, stemHeight: 1.95, variantIdx: 0 },
  { pos: [1.0, 0.58, -0.38], rot: [-0.15, 1.4, -0.5], scale: 0.82, bloom: 0.48, stemHeight: 1.6, variantIdx: 1 },
  { pos: [-0.94, 0.54, -0.45], rot: [-0.18, -1.7, 0.48], scale: 0.8, bloom: 0.44, stemHeight: 1.55, variantIdx: 2 }
];

const animatedFlowers = [];

function buildBouquet(themeKey) {
  // Limpa flores anteriores ao trocar de tema
  while (bouquetGroup.children.length > 0) {
    const child = bouquetGroup.children[0];
    bouquetGroup.remove(child);
  }
  animatedFlowers.length = 0;

  const theme = FLOWER_THEMES[themeKey] || FLOWER_THEMES.rose;

  flowerConfigs.forEach((cfg, index) => {
    const palette = theme.variants[cfg.variantIdx % theme.variants.length];
    const { flowerGroup, headGroup, seed } = createLilyFlower({
      palette,
      stemHeight: cfg.stemHeight,
      stemCurveOffset: (index % 2 === 0 ? 1 : -1) * 0.14,
      bloom: cfg.bloom,
      scale: cfg.scale,
      seed: index + 1
    });

    flowerGroup.position.set(...cfg.pos);
    flowerGroup.rotation.set(...cfg.rot);
    bouquetGroup.add(flowerGroup);

    animatedFlowers.push({
      headGroup,
      baseRotX: headGroup.rotation.x,
      baseRotZ: headGroup.rotation.z,
      phase: index * 0.85 + seed * 0.2
    });
  });
}

buildBouquet(currentThemeKey);

// ==========================================
// 9. MENU DE TEMAS NA INTERFACE
// ==========================================
function createThemeMenu() {
  const container = document.createElement('aside');
  container.className = 'theme-switcher';
  container.setAttribute('aria-label', 'Seletor de tema dos lírios');

  const label = document.createElement('span');
  label.className = 'theme-switcher__label';
  label.textContent = 'Tema dos lírios';
  container.appendChild(label);

  const buttonsWrap = document.createElement('div');
  buttonsWrap.className = 'theme-switcher__buttons';

  Object.entries(FLOWER_THEMES).forEach(([key, theme]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `theme-btn ${key === currentThemeKey ? 'is-active' : ''}`;
    btn.dataset.theme = key;

    const swatch = document.createElement('span');
    swatch.className = 'theme-swatch';
    swatch.style.backgroundColor = theme.swatch;

    const text = document.createElement('span');
    text.textContent = theme.name;

    btn.append(swatch, text);
    btn.addEventListener('click', () => {
      currentThemeKey = key;
      buttonsWrap.querySelectorAll('.theme-btn').forEach((el) => {
        el.classList.toggle('is-active', el.dataset.theme === key);
      });
      buildBouquet(key);
    });

    buttonsWrap.appendChild(btn);
  });

  container.appendChild(buttonsWrap);
  document.body.appendChild(container);
}

createThemeMenu();

// ==========================================
// 10. RESPONSIVIDADE E LOOP DE ANIMAÇÃO
// ==========================================
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const elapsedTime = clock.getElapsedTime();

  // Cintilação das estrelas e rotação sutil do céu estrelado
  starfield.starMat.uniforms.uTime.value = elapsedTime;
  starfield.points.rotation.y = elapsedTime * 0.025;

  // Rotação contínua do buquê e balanço suave
  bouquetGroup.rotation.y = elapsedTime * 0.38;
  bouquetGroup.rotation.z = Math.sin(elapsedTime * 1.1) * 0.03;

  // Micro-oscilação orgânica na cabeça de cada flor
  animatedFlowers.forEach(({ headGroup, baseRotX, baseRotZ, phase }) => {
    headGroup.rotation.x = baseRotX + Math.sin(elapsedTime * 1.5 + phase) * 0.025;
    headGroup.rotation.z = baseRotZ + Math.cos(elapsedTime * 1.3 + phase) * 0.025;
  });

  renderer.render(scene, camera);
}

animate();