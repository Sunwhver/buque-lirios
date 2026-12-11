import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050508);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 1.5, 6);
camera.lookAt(0, 0.5, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const mainLight = new THREE.DirectionalLight(0xffd6e7, 2.2);
mainLight.position.set(3, 5, 4);
scene.add(mainLight);

const rimLight = new THREE.PointLight(0xff66aa, 1.5, 15);
rimLight.position.set(-3, 2, -3);
scene.add(rimLight);

const bouquetGroup = new THREE.Group();
scene.add(bouquetGroup);

const stemGeometry = new THREE.CylinderGeometry(0.03, 0.04, 2.5, 12);
const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x2d5a27, roughness: 0.7 });
const stem = new THREE.Mesh(stemGeometry, stemMaterial);
stem.position.y = -0.5;
bouquetGroup.add(stem);

const budGeometry = new THREE.ConeGeometry(0.35, 0.9, 6);
const budMaterial = new THREE.MeshStandardMaterial({ color: 0xe84a8a, roughness: 0.4 });
const bud = new THREE.Mesh(budGeometry, budMaterial);
bud.position.y = 1.0;
bouquetGroup.add(bud);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const elapsedTime = clock.getElapsedTime();

  bouquetGroup.rotation.y = elapsedTime * 0.6;
  bouquetGroup.rotation.z = Math.sin(elapsedTime * 1.2) * 0.04;

  renderer.render(scene, camera);
}

animate();