import * as THREE from 'three';

// 1. CENA, CÂMERA E RENDERIZADOR
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030306);

const camera = new THREE.PerspectiveCamera(
  42,
  window.innerWidth / window.innerHeight,
  0.1,
  120
);
camera.position.set(0, 1.45, 6.5);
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
renderer.toneMappingExposure = 1.06;
document.body.appendChild(renderer.domElement);

// 2. ILUMINAÇÃO
const ambientLight = new THREE.AmbientLight(0xfff6fa, 0.62);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xfff3f8, 2.2);
keyLight.position.set(3.8, 6.8, 4.8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const warmFill = new THREE.PointLight(0xff8ec0, 1.55, 18);
warmFill.position.set(-3.4, 2.4, 3.0);
scene.add(warmFill);

const rimLight = new THREE.DirectionalLight(0xc8deff, 0.9);
rimLight.position.set(-3.5, 3.2, -4.5);
scene.add(rimLight);

// 3. TEMAS DE CORES DOS LÍRIOS
const FLOWER_THEMES = {
  rose: {
    name: 'Rosa Lírio',
    swatch: '#ff70ab',
    variants: [
      { baseHex: '#eff7c2', midHex: '#ff70ab', tipHex: '#d4367b', spotHex: '#6e1740' },
      { baseHex: '#f5f8ce', midHex: '#ff8cc2', tipHex: '#e04b8e', spotHex: '#7a1c49' },
      { baseHex: '#e7f2ae', midHex: '#f763a0', tipHex: '#be266b', spotHex: '#5e1135' }
    ]
  },
  pearl: {
    name: 'Pérola',
    swatch: '#f7f1e8',
    variants: [
      { baseHex: '#e6efa4', midHex: '#fffaf6', tipHex: '#f6dde8', spotHex: '#946353' },
      { baseHex: '#edf3b2', midHex: '#ffffff', tipHex: '#fcebf2', spotHex: '#845546' },
      { baseHex: '#dfe899', midHex: '#faf3ed', tipHex: '#ecd0dc', spotHex: '#75493b' }
    ]
  },
  solar: {
    name: 'Dourado',
    swatch: '#ffb703',
    variants: [
      { baseHex: '#fff4b8', midHex: '#ffb012', tipHex: '#eb6812', spotHex: '#752205' },
      { baseHex: '#fff8c9', midHex: '#ffc629', tipHex: '#f59216', spotHex: '#802807' },
      { baseHex: '#f9eaab', midHex: '#fb8f08', tipHex: '#d91e0b', spotHex: '#631404' }
    ]
  },
  lavender: {
    name: 'Lavanda',
    swatch: '#bc93f7',
    variants: [
      { baseHex: '#eef6be', midHex: '#bc93f7', tipHex: '#8452cf', spotHex: '#431e78' },
      { baseHex: '#f4f9ce', midHex: '#cca9fa', tipHex: '#9565dc', spotHex: '#4d2387' },
      { baseHex: '#e5efae', midHex: '#a87af0', tipHex: '#7140bd', spotHex: '#381766' }
    ]
  },
  crimson: {
    name: 'Carmesim',
    swatch: '#e82c58',
    variants: [
      { baseHex: '#f3f7bd', midHex: '#e82c58', tipHex: '#9c1233', spotHex: '#470616' },
      { baseHex: '#f7f9ca', midHex: '#f2446c', tipHex: '#b0193d', spotHex: '#52081b' },
      { baseHex: '#e8eeab', midHex: '#cf1d48', tipHex: '#850c29', spotHex: '#3b0412' }
    ]
  }
};

let currentThemeKey = 'rose';

// 4. ESTRELAS CINTILANTES NO FUNDO
function createStarfield(count = 440) {
  const positions = new Float32Array(count * 3);
  const baseSizes = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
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

const starfield = createStarfield(440);

// 5. TEXTURA PROCEDURAL DA PÉTALA (LÍRIO)
function createLilyPetalTexture({
  baseHex = '#eff7c2',
  midHex = '#ff70ab',
  tipHex = '#d4367b',
  spotHex = '#6e1740',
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
  grad.addColorStop(0.25, midHex);
  grad.addColorStop(0.78, midHex);
  grad.addColorStop(1.0, tipHex);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Faixa central clara / nervura suave
  const centerGrad = ctx.createLinearGradient(canvas.width * 0.28, 0, canvas.width * 0.72, 0);
  centerGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  centerGrad.addColorStop(0.5, 'rgba(255, 252, 232, 0.3)');
  centerGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = centerGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Nervuras longitudinais delicadas
  ctx.strokeStyle = 'rgba(255, 245, 250, 0.13)';
  for (let i = 1; i <= 11; i++) {
    const xPos = (canvas.width / 12) * i;
    ctx.lineWidth = i === 6 ? 2.2 : 0.9;
    ctx.beginPath();
    ctx.moveTo(canvas.width * 0.5, canvas.height);
    ctx.quadraticCurveTo(xPos, canvas.height * 0.5, canvas.width * 0.5, 0);
    ctx.stroke();
  }

  // Pintas / manchas suaves de lírio
  for (let i = 0; i < 68; i++) {
    const t = 0.16 + rand() * 0.56;
    const y = canvas.height * (1 - t);
    const spread = (rand() - 0.5) * 0.58 * Math.sin(Math.PI * t);
    const x = canvas.width * (0.5 + spread);
    const r = 1.2 + rand() * 2.8;

    ctx.fillStyle = spotHex;
    ctx.globalAlpha = 0.22 + rand() * 0.4;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.9, r * 1.25, (rand() - 0.5) * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  return texture;
}

// 6. GEOMETRIA SUAVE, CURVA E ARREDONDADA DA PÉTALA
function createPetalGeometry({
  length = 1.52,
  maxWidth = 0.62,
  bloom = 0.85,
  cupDepth = 0.14,
  droop = 0.65,
  segmentsU = 64,
  segmentsV = 40
} = {}) {
  const geometry = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const indices = [];

  const b = THREE.MathUtils.clamp(bloom, 0, 1);

  // Curvatura contínua e arredondada: abre para fora e recurva suavemente no terço final
  const baseAngle = THREE.MathUtils.lerp(0.28, 1.12, b);
  const smoothBend = THREE.MathUtils.lerp(0.25, 1.18, b) * droop;

  const stepU = 1 / segmentsU;
  const ds = length * stepU;
  const cumY = new Array(segmentsU + 1).fill(0);
  const cumR = new Array(segmentsU + 1).fill(0);

  for (let i = 1; i <= segmentsU; i++) {
    const uPrev = (i - 1) * stepU;
    // Smoothstep suave evita quebras no ângulo ao longo do comprimento
    const smoothU = uPrev * uPrev * (3 - 2 * uPrev);
    const theta = baseAngle + Math.pow(smoothU, 1.15) * smoothBend;

    cumR[i] = cumR[i - 1] + ds * Math.sin(theta);
    cumY[i] = cumY[i - 1] + ds * Math.cos(theta);
  }

  for (let i = 0; i <= segmentsU; i++) {
    const u = i / segmentsU;

    // Silhueta arredondada e cheia de lírio, afinando suavemente perto da ponta
    const plumpBody = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.68)), 0.62);
    const roundedTip = Math.pow(Math.max(0, 1 - Math.pow(u, 1.25)), 0.45);
    const widthProfile = plumpBody * roundedTip * maxWidth * 1.32;

    // Ondulação orgânica bem suave e contínua (sem quinas)
    const gentleWave = Math.sin(u * Math.PI * 1.8) * 0.014 * Math.sin(Math.PI * u);

    for (let j = 0; j <= segmentsV; j++) {
      const v = (j / segmentsV) * 2 - 1; // -1 a +1
      const absV = Math.abs(v);

      // Perfil transversal arredondado (sem degrau nas bordas)
      const smoothEdge = 1 - Math.pow(absV, 8);
      const bowl = cupDepth * Math.sin(Math.PI * u) * (1 - Math.pow(absV, 2.0));
      const softRoll = 0.045 * Math.pow(absV, 2.2) * Math.sin(Math.PI * Math.pow(u, 0.8));

      const x = v * widthProfile;
      const y = cumY[i] + gentleWave * smoothEdge;
      const z = cumR[i] + bowl - softRoll;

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

// 7. CONSTRUTOR DE LÍRIO ORGÂNICO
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
  bloom = 0.85,
  droop = 0.65,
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
    roughness: 0.44,
    metalness: 0.02,
    side: THREE.DoubleSide
  });

  for (let i = 0; i < 6; i++) {
    const isOuter = i % 2 === 1;
    const petalGeo = createPetalGeometry({
      length: (isOuter ? 1.54 : 1.44) * scale,
      maxWidth: (isOuter ? 0.58 : 0.64) * scale,
      bloom: Math.min(1, bloom + (isOuter ? 0.06 : -0.02)),
      cupDepth: 0.14 * scale,
      droop: droop + (isOuter ? 0.1 : -0.05),
      segmentsU: 64,
      segmentsV: 40
    });

    const petalPivot = new THREE.Group();
    petalPivot.rotation.y = (i / 6) * Math.PI * 2 + (isOuter ? 0.12 : 0);

    const petalMesh = new THREE.Mesh(petalGeo, petalMat);
    petalMesh.castShadow = true;
    petalMesh.receiveShadow = true;
    petalPivot.add(petalMesh);
    headGroup.add(petalPivot);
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

  return { flowerGroup, headGroup, seed };
}

// 8. MONTAGEM DO BUQUÊ (v4)
const bouquetGroup = new THREE.Group();
bouquetGroup.position.y = -0.22;
scene.add(bouquetGroup);

const flowerConfigs = [
  { pos: [0, 1.38, 0], rot: [0.12, 0.2, -0.04], scale: 1.08, bloom: 0.9, droop: 0.72, stemHeight: 2.35, variantIdx: 0 },
  { pos: [0.68, 1.08, 0.38], rot: [0.22, 0.9, -0.32], scale: 0.96, bloom: 0.84, droop: 0.68, stemHeight: 2.05, variantIdx: 1 },
  { pos: [-0.7, 1.04, 0.3], rot: [0.24, -0.8, 0.36], scale: 0.94, bloom: 0.8, droop: 0.64, stemHeight: 2.0, variantIdx: 2 },
  { pos: [0.16, 0.96, -0.72], rot: [-0.34, 2.1, 0.14], scale: 0.92, bloom: 0.78, droop: 0.62, stemHeight: 1.95, variantIdx: 0 },
  { pos: [1.0, 0.58, -0.38], rot: [-0.15, 1.4, -0.5], scale: 0.82, bloom: 0.54, droop: 0.45, stemHeight: 1.6, variantIdx: 1 },
  { pos: [-0.94, 0.54, -0.45], rot: [-0.18, -1.7, 0.48], scale: 0.8, bloom: 0.5, droop: 0.42, stemHeight: 1.55, variantIdx: 2 }
];

const animatedFlowers = [];

function buildBouquet(themeKey) {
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
      droop: cfg.droop,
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

// 9. MENU RECOLHÍVEL À ESQUERDA
function createThemeMenu() {
  const drawer = document.createElement('aside');
  drawer.className = 'color-drawer';
  drawer.setAttribute('aria-label', 'Trocar cor do lírio');

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'color-drawer__toggle';
  toggleBtn.setAttribute('aria-expanded', 'true');

  const titleSpan = document.createElement('span');
  titleSpan.textContent = 'trocar cor do lírio';

  const chevronSpan = document.createElement('span');
  chevronSpan.className = 'color-drawer__chevron';
  chevronSpan.textContent = '▾';

  toggleBtn.append(titleSpan, chevronSpan);

  const panel = document.createElement('div');
  panel.className = 'color-drawer__panel';

  const buttonsWrap = document.createElement('div');
  buttonsWrap.className = 'color-drawer__buttons';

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

  toggleBtn.addEventListener('click', () => {
    const isCollapsed = drawer.classList.toggle('is-collapsed');
    toggleBtn.setAttribute('aria-expanded', String(!isCollapsed));
  });

  panel.appendChild(buttonsWrap);
  drawer.append(toggleBtn, panel);
  document.body.appendChild(drawer);
}

createThemeMenu();

// 10. RESPONSIVIDADE E LOOP DE ANIMAÇÃO
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const elapsedTime = clock.getElapsedTime();

  starfield.starMat.uniforms.uTime.value = elapsedTime;
  starfield.points.rotation.y = elapsedTime * 0.025;

  bouquetGroup.rotation.y = elapsedTime * 0.38;
  bouquetGroup.rotation.z = Math.sin(elapsedTime * 1.1) * 0.03;

  animatedFlowers.forEach(({ headGroup, baseRotX, baseRotZ, phase }) => {
    headGroup.rotation.x = baseRotX + Math.sin(elapsedTime * 1.5 + phase) * 0.025;
    headGroup.rotation.z = baseRotZ + Math.cos(elapsedTime * 1.3 + phase) * 0.025;
  });

  renderer.render(scene, camera);
}

animate();