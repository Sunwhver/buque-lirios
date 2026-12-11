import * as THREE from 'three';

// 1. CENA, CÂMERA E RENDERIZADOR
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050508);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 1.4, 6.2);
camera.lookAt(0, 0.4, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// 2. ILUMINAÇÃO
const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xffe4f0, 2.1);
keyLight.position.set(3.5, 6, 4.5);
scene.add(keyLight);

const fillLight = new THREE.PointLight(0xff69b4, 1.4, 18);
fillLight.position.set(-3.5, 2.5, -2.5);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0x9ec5ff, 0.75);
rimLight.position.set(-2, 3, -5);
scene.add(rimLight);

// 3. GEOMETRIA PROCEDURAL DA PÉTALA
function createPetalGeometry({
  length = 1.15,
  maxWidth = 0.42,
  bloom = 0.65,
  cupDepth = 0.08,
  segmentsU = 22,
  segmentsV = 12
} = {}) {
  const geometry = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const indices = [];

  // Ângulo base de abertura conforme o parâmetro bloom [0..1]
  const baseAngle = THREE.MathUtils.lerp(0.18, 1.15, THREE.MathUtils.clamp(bloom, 0, 1));
  const curlFactor = THREE.MathUtils.lerp(0.15, 0.75, THREE.MathUtils.clamp(bloom, 0, 1));

  // Pré-calcula curva acumulada ao longo do comprimento u
  const stepU = 1 / segmentsU;
  const ds = length * stepU;
  const cumY = new Array(segmentsU + 1).fill(0);
  const cumR = new Array(segmentsU + 1).fill(0);

  for (let i = 1; i <= segmentsU; i++) {
    const uPrev = (i - 1) * stepU;
    // Curvatura progressiva da base para a ponta da pétala
    const theta = baseAngle + Math.pow(uPrev, 1.55) * curlFactor;
    cumR[i] = cumR[i - 1] + ds * Math.sin(theta);
    cumY[i] = cumY[i - 1] + ds * Math.cos(theta);
  }

  // Geração de vértices (u = comprimento [0..1], v = largura [-1..1])
  for (let i = 0; i <= segmentsU; i++) {
    const u = i / segmentsU;
    // Largura lanceolada típica de lírio (estreita na base, larga no meio, ponta afilada)
    const widthProfile = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.85)), 0.72) * maxWidth;
    // Leve ondulação na borda próxima à ponta
    const tipWave = Math.sin(u * Math.PI * 2) * 0.025 * u;

    for (let j = 0; j <= segmentsV; j++) {
      const v = (j / segmentsV) * 2 - 1; // -1 a +1
      const absV = Math.abs(v);

      // Concavidade transversal (calha) + leve elevação nas bordas
      const cupOffset =
        cupDepth * Math.sin(Math.PI * u) * (1 - Math.pow(absV, 1.6)) -
        0.04 * Math.pow(absV, 2.2) * u;

      const x = v * widthProfile;
      const y = cumY[i] + tipWave;
      const z = cumR[i] + cupOffset;

      positions.push(x, y, z);
      uvs.push((v + 1) * 0.5, u);
    }
  }

  // Índices dos triângulos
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

// 4. CONSTRUTOR DE LÍRIO INDIVIDUAL
function createLeafMesh(material, scale = 1) {
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.14 * scale, 0.25 * scale, 0.08 * scale, 0.55 * scale);
  leafShape.quadraticCurveTo(0.03 * scale, 0.78 * scale, 0, 0.95 * scale);
  leafShape.quadraticCurveTo(-0.03 * scale, 0.78 * scale, -0.08 * scale, 0.55 * scale);
  leafShape.quadraticCurveTo(-0.14 * scale, 0.25 * scale, 0, 0);

  const geo = new THREE.ShapeGeometry(leafShape, 12);
  // Leve curvatura no eixo Z para dar volume à folha
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    pos.setZ(i, Math.pow(y / (0.95 * scale), 2) * 0.14 * scale);
  }
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, material);
  return mesh;
}

function createLilyFlower({
  petalColor = 0xff5c9d,
  accentColor = 0xfff078,
  stemColor = 0x2a5c28,
  stemHeight = 2.4,
  stemCurveOffset = 0.18,
  bloom = 0.65,
  scale = 1
} = {}) {
  const flowerGroup = new THREE.Group();

  // Caule curvo com CatmullRomCurve3
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -stemHeight, 0),
    new THREE.Vector3(stemCurveOffset * 0.5, -stemHeight * 0.55, stemCurveOffset * 0.4),
    new THREE.Vector3(stemCurveOffset, -stemHeight * 0.18, 0),
    new THREE.Vector3(0, 0, 0)
  ]);

  const stemGeo = new THREE.TubeGeometry(curve, 20, 0.032 * scale, 10, false);
  const stemMat = new THREE.MeshStandardMaterial({
    color: stemColor,
    roughness: 0.68,
    metalness: 0.05,
    side: THREE.DoubleSide
  });
  const stemMesh = new THREE.Mesh(stemGeo, stemMat);
  flowerGroup.add(stemMesh);

  // Folhas ao longo do caule
  const leafHeights = [0.35, 0.62, 0.82];
  leafHeights.forEach((ratio, idx) => {
    const leafPivot = new THREE.Group();
    const pointOnCurve = curve.getPointAt(1 - ratio);
    leafPivot.position.copy(pointOnCurve);
    leafPivot.rotation.y = idx * 2.1 + 0.5;
    leafPivot.rotation.x = Math.PI * 0.36;

    const leafMesh = createLeafMesh(stemMat, scale * (1.1 - idx * 0.15));
    leafPivot.add(leafMesh);
    flowerGroup.add(leafPivot);
  });

  // Cabeça da flor (pétalas + centro)
  const headGroup = new THREE.Group();
  flowerGroup.add(headGroup);

  const petalMat = new THREE.MeshStandardMaterial({
    color: petalColor,
    roughness: 0.38,
    metalness: 0.04,
    side: THREE.DoubleSide
  });

  // 6 tépalas: 3 internas e 3 externas com leve variação de tamanho e abertura
  const totalPetals = 6;
  for (let i = 0; i < totalPetals; i++) {
    const isOuter = i % 2 === 1;
    const petalGeo = createPetalGeometry({
      length: (isOuter ? 1.12 : 1.04) * scale,
      maxWidth: (isOuter ? 0.39 : 0.43) * scale,
      bloom: Math.min(1, bloom + (isOuter ? 0.08 : -0.04)),
      cupDepth: 0.08 * scale
    });

    const petalPivot = new THREE.Group();
    petalPivot.rotation.y = (i / totalPetals) * Math.PI * 2 + (isOuter ? 0.12 : 0);

    const petalMesh = new THREE.Mesh(petalGeo, petalMat);
    petalPivot.add(petalMesh);
    headGroup.add(petalPivot);
  }

  // Estames / miolo central
  const stamenMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.45,
    emissive: accentColor,
    emissiveIntensity: 0.15
  });
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0xd96b27,
    roughness: 0.6
  });

  const stamenCount = 6;
  for (let i = 0; i < stamenCount; i++) {
    const angle = (i / stamenCount) * Math.PI * 2;
    const stamenGroup = new THREE.Group();
    stamenGroup.rotation.y = angle;

    const filamentGeo = new THREE.CylinderGeometry(0.008 * scale, 0.012 * scale, 0.55 * scale, 6);
    const filament = new THREE.Mesh(filamentGeo, stamenMat);
    filament.position.set(0.08 * scale, 0.26 * scale, 0);
    filament.rotation.z = -0.25;

    const antherGeo = new THREE.BoxGeometry(0.045 * scale, 0.09 * scale, 0.045 * scale);
    const anther = new THREE.Mesh(antherGeo, tipMat);
    anther.position.set(0.15 * scale, 0.52 * scale, 0);
    anther.rotation.z = -0.4;

    stamenGroup.add(filament, anther);
    headGroup.add(stamenGroup);
  }

  return { flowerGroup, headGroup };
}

// 5. MONTAGEM DO BUQUÊ (v1)
const bouquetGroup = new THREE.Group();
bouquetGroup.position.y = -0.2;
scene.add(bouquetGroup);

const flowerConfigs = [
  // Flor central principal
  {
    pos: [0, 1.35, 0],
    rot: [0.12, 0.2, -0.05],
    scale: 1.05,
    bloom: 0.78,
    stemHeight: 2.35,
    petalColor: 0xff5c9d,
    accentColor: 0xfff176
  },
  // Flores ao redor (camada intermediária)
  {
    pos: [0.62, 1.05, 0.35],
    rot: [0.22, 0.9, -0.34],
    scale: 0.92,
    bloom: 0.68,
    stemHeight: 2.05,
    petalColor: 0xf472b6,
    accentColor: 0xfde047
  },
  {
    pos: [-0.65, 1.0, 0.28],
    rot: [0.25, -0.8, 0.38],
    scale: 0.9,
    bloom: 0.62,
    stemHeight: 2.0,
    petalColor: 0xff85b3,
    accentColor: 0xfef08a
  },
  {
    pos: [0.15, 0.92, -0.68],
    rot: [-0.36, 2.1, 0.15],
    scale: 0.88,
    bloom: 0.58,
    stemHeight: 1.95,
    petalColor: 0xec4899,
    accentColor: 0xfacc15
  },
  // Botões / flores mais fechadas nas laterais
  {
    pos: [0.95, 0.55, -0.35],
    rot: [-0.15, 1.4, -0.52],
    scale: 0.76,
    bloom: 0.28,
    stemHeight: 1.6,
    petalColor: 0xf9a8d4,
    accentColor: 0xfef08a
  },
  {
    pos: [-0.88, 0.5, -0.42],
    rot: [-0.2, -1.7, 0.5],
    scale: 0.74,
    bloom: 0.22,
    stemHeight: 1.55,
    petalColor: 0xf472b6,
    accentColor: 0xfde047
  }
];

const animatedFlowers = [];

flowerConfigs.forEach((cfg, index) => {
  const { flowerGroup, headGroup } = createLilyFlower({
    petalColor: cfg.petalColor,
    accentColor: cfg.accentColor,
    stemHeight: cfg.stemHeight,
    stemCurveOffset: (index % 2 === 0 ? 1 : -1) * 0.14,
    bloom: cfg.bloom,
    scale: cfg.scale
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

// 6. RESPONSIVIDADE E LOOP DE ANIMAÇÃO
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const elapsedTime = clock.getElapsedTime();

  // Rotação contínua do buquê e balanço suave
  bouquetGroup.rotation.y = elapsedTime * 0.42;
  bouquetGroup.rotation.z = Math.sin(elapsedTime * 1.1) * 0.035;

  // Micro-oscilação orgânica na cabeça de cada flor
  animatedFlowers.forEach(({ headGroup, baseRotX, baseRotZ, phase }) => {
    headGroup.rotation.x = baseRotX + Math.sin(elapsedTime * 1.6 + phase) * 0.03;
    headGroup.rotation.z = baseRotZ + Math.cos(elapsedTime * 1.4 + phase) * 0.03;
  });

  renderer.render(scene, camera);
}

animate();