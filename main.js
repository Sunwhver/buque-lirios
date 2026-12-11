import * as THREE from 'three';

// 1. CENA, CÂMERA E RENDERIZADOR
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030305);

const camera = new THREE.PerspectiveCamera(
  42,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 1.35, 5.6);
camera.lookAt(0, 0.55, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
document.body.appendChild(renderer.domElement);

// 2. ILUMINAÇÃO
const ambientLight = new THREE.AmbientLight(0xfff5fa, 0.55);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xfff0f6, 2.3);
keyLight.position.set(3.5, 6.5, 4.5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const warmFill = new THREE.PointLight(0xff7eb3, 1.6, 16);
warmFill.position.set(-3.2, 2.2, 2.8);
scene.add(warmFill);

const rimLight = new THREE.DirectionalLight(0xb8d4ff, 0.9);
rimLight.position.set(-3.5, 3.0, -4.5);
scene.add(rimLight);

// 3. TEXTURA PROCEDURAL DA PÉTALA (LÍRIO)
function createLilyPetalTexture({
  baseHex = '#e8f5a8',
  midHex = '#ff5c9d',
  tipHex = '#c92a76',
  spotHex = '#6b123b',
  seed = 1
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Pseudo-aleatório determinístico por flor
  let s = seed * 9301 + 49297;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };

  // No UV da pétala: y = 0 é a ponta, y = 1 é a base
  const grad = ctx.createLinearGradient(0, canvas.height, 0, 0);
  grad.addColorStop(0.0, baseHex);
  grad.addColorStop(0.26, midHex);
  grad.addColorStop(0.75, midHex);
  grad.addColorStop(1.0, tipHex);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Faixa central mais clara / nervura suave
  const centerGrad = ctx.createLinearGradient(canvas.width * 0.32, 0, canvas.width * 0.68, 0);
  centerGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  centerGrad.addColorStop(0.5, 'rgba(255, 248, 220, 0.24)');
  centerGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = centerGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Nervuras longitudinais delicadas
  ctx.strokeStyle = 'rgba(255, 235, 245, 0.14)';
  for (let i = 1; i <= 9; i++) {
    const xPos = (canvas.width / 10) * i;
    ctx.lineWidth = i === 5 ? 2.2 : 1.1;
    ctx.beginPath();
    ctx.moveTo(canvas.width * 0.5, canvas.height);
    ctx.quadraticCurveTo(xPos, canvas.height * 0.5, canvas.width * 0.5, 0);
    ctx.stroke();
  }

  // Pintas / manchas características de lírio na metade inferior/média
  for (let i = 0; i < 65; i++) {
    const t = 0.18 + rand() * 0.58; // evita ponta extrema e base absoluta
    const y = canvas.height * (1 - t);
    // Concentra mais perto do centro da largura
    const spread = (rand() - 0.5) * 0.65 * Math.sin(Math.PI * t);
    const x = canvas.width * (0.5 + spread);
    const r = 1.4 + rand() * 3.2;

    ctx.fillStyle = spotHex;
    ctx.globalAlpha = 0.25 + rand() * 0.45;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.85, r * 1.25, (rand() - 0.5) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  return texture;
}

// 4. GEOMETRIA ORGÂNICA DA PÉTALA
function createPetalGeometry({
  length = 1.18,
  maxWidth = 0.44,
  bloom = 0.7,
  cupDepth = 0.11,
  segmentsU = 44,
  segmentsV = 28
} = {}) {
  const geometry = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const indices = [];

  const clampedBloom = THREE.MathUtils.clamp(bloom, 0, 1);
  const baseAngle = THREE.MathUtils.lerp(0.14, 1.05, clampedBloom);
  const curlFactor = THREE.MathUtils.lerp(0.12, 0.72, clampedBloom);

  const stepU = 1 / segmentsU;
  const ds = length * stepU;
  const cumY = new Array(segmentsU + 1).fill(0);
  const cumR = new Array(segmentsU + 1).fill(0);

  for (let i = 1; i <= segmentsU; i++) {
    const uPrev = (i - 1) * stepU;
    const theta = baseAngle + Math.pow(uPrev, 1.45) * curlFactor;
    cumR[i] = cumR[i - 1] + ds * Math.sin(theta);
    cumY[i] = cumY[i - 1] + ds * Math.cos(theta);
  }

  for (let i = 0; i <= segmentsU; i++) {
    const u = i / segmentsU;

    // Contorno lanceolado elegante com ponta afilada (afila ao chegar em u = 1)
    const taperTip = Math.pow(1 - Math.pow(u, 3.2), 0.55);
    const widthProfile = Math.sin(Math.PI * Math.pow(u, 0.78)) * taperTip * maxWidth;

    // Ondulação suave nas bordas (sem quinas)
    const edgeRuffle = Math.sin(u * Math.PI * 3) * 0.018 * Math.sin(Math.PI * u);

    for (let j = 0; j <= segmentsV; j++) {
      const v = (j / segmentsV) * 2 - 1; // -1 a +1
      const absV = Math.abs(v);

      // Calha suave ao longo do eixo central e leve recurvatura das bordas
      const groove = cupDepth * Math.sin(Math.PI * u) * (1 - Math.pow(absV, 1.8));
      const borderLift = 0.035 * Math.pow(absV, 2.4) * Math.sin(Math.PI * u);

      const x = v * widthProfile;
      const y = cumY[i] + edgeRuffle * absV;
      const z = cumR[i] + groove - borderLift;

      positions.push(x, y, z);
      uvs.push((v + 1) * 0.5, u);
    }
  }

  const rowStride = segmentsV + 1;
  for (let i = 0; i < segmentsU; i++) {
    for (let j = 0; j < segmentsV; j++) {
      const a = i * rowStride + j;
      const b = (i + 1) * rowStride + j;
      const c = (i + 1) * rowStride + (j + 1);
      const d = i * rowStride + (j + 1);

      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

// 5. CONSTRUTOR DE LÍRIO ORGÂNICO
function createLeafMesh(material, scale = 1) {
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.13 * scale, 0.22 * scale, 0.1 * scale, 0.55 * scale, 0, 0.98 * scale);
  leafShape.bezierCurveTo(-0.1 * scale, 0.55 * scale, -0.13 * scale, 0.22 * scale, 0, 0);

  const geo = new THREE.ShapeGeometry(leafShape, 24);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / (0.98 * scale);
    const x = pos.getX(i);
    // Curvatura natural para baixo na ponta e leve calha central
    const arch = Math.pow(y, 1.7) * 0.22 * scale;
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
  bloom = 0.7,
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

  // Caule curvo suave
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

  // Folhas ao longo do caule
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

  // Cabeça da flor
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
    roughness: 0.42,
    metalness: 0.02,
    side: THREE.DoubleSide
  });

  // 6 tépalas (3 internas e 3 externas)
  for (let i = 0; i < 6; i++) {
    const isOuter = i % 2 === 1;
    const petalGeo = createPetalGeometry({
      length: (isOuter ? 1.16 : 1.08) * scale,
      maxWidth: (isOuter ? 0.41 : 0.45) * scale,
      bloom: Math.min(1, bloom + (isOuter ? 0.07 : -0.04)),
      cupDepth: 0.11 * scale,
      segmentsU: 44,
      segmentsV: 28
    });

    const petalPivot = new THREE.Group();
    petalPivot.rotation.y = (i / 6) * Math.PI * 2 + (isOuter ? 0.1 : 0);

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
      new THREE.Vector3(0.06 * s, 0.28 * s, 0.02 * s),
      new THREE.Vector3(0.18 * s, 0.52 * s, 0.04 * s)
    ]);

    const filamentGeo = new THREE.TubeGeometry(filamentCurve, 16, 0.007 * s, 8, false);
    const filament = new THREE.Mesh(filamentGeo, filamentMat);

    // Antera ovalada (esfera alongada) em vez de caixa
    const antherGeo = new THREE.SphereGeometry(0.024 * s, 12, 10);
    antherGeo.scale(0.8, 2.2, 0.8);
    const anther = new THREE.Mesh(antherGeo, antherMat);
    anther.position.set(0.19 * s, 0.54 * s, 0.04 * s);
    anther.rotation.z = -0.55;

    stamenGroup.add(filament, anther);
    headGroup.add(stamenGroup);
  }

  return { flowerGroup, headGroup };
}

// 6. MONTAGEM DO BUQUÊ (v2)
const bouquetGroup = new THREE.Group();
bouquetGroup.position.y = -0.25;
scene.add(bouquetGroup);

const palettes = [
  { baseHex: '#eff7b8', midHex: '#ff66a3', tipHex: '#c4236e', spotHex: '#5e0e34' },
  { baseHex: '#f5f8c8', midHex: '#ff7eb6', tipHex: '#d4357e', spotHex: '#6b123b' },
  { baseHex: '#e6f2a2', midHex: '#f45d9b', tipHex: '#b31b62', spotHex: '#520b2d' }
];

const flowerConfigs = [
  { pos: [0, 1.35, 0], rot: [0.1, 0.2, -0.04], scale: 1.05, bloom: 0.8, stemHeight: 2.35, paletteIdx: 0 },
  { pos: [0.62, 1.05, 0.35], rot: [0.22, 0.9, -0.32], scale: 0.92, bloom: 0.7, stemHeight: 2.05, paletteIdx: 1 },
  { pos: [-0.65, 1.0, 0.28], rot: [0.24, -0.8, 0.36], scale: 0.9, bloom: 0.65, stemHeight: 2.0, paletteIdx: 2 },
  { pos: [0.15, 0.92, -0.68], rot: [-0.34, 2.1, 0.14], scale: 0.88, bloom: 0.6, stemHeight: 1.95, paletteIdx: 0 },
  { pos: [0.95, 0.55, -0.35], rot: [-0.15, 1.4, -0.5], scale: 0.78, bloom: 0.3, stemHeight: 1.6, paletteIdx: 1 },
  { pos: [-0.88, 0.5, -0.42], rot: [-0.18, -1.7, 0.48], scale: 0.76, bloom: 0.25, stemHeight: 1.55, paletteIdx: 2 }
];

const animatedFlowers = [];

flowerConfigs.forEach((cfg, index) => {
  const { flowerGroup, headGroup } = createLilyFlower({
    palette: palettes[cfg.paletteIdx],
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
    phase: index * 0.85
  });
});

// 7. RESPONSIVIDADE E LOOP DE ANIMAÇÃO
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const elapsedTime = clock.getElapsedTime();

  bouquetGroup.rotation.y = elapsedTime * 0.4;
  bouquetGroup.rotation.z = Math.sin(elapsedTime * 1.1) * 0.03;

  animatedFlowers.forEach(({ headGroup, baseRotX, baseRotZ, phase }) => {
    headGroup.rotation.x = baseRotX + Math.sin(elapsedTime * 1.5 + phase) * 0.025;
    headGroup.rotation.z = baseRotZ + Math.cos(elapsedTime * 1.3 + phase) * 0.025;
  });

  renderer.render(scene, camera);
}

animate();