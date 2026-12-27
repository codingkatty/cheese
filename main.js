import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.set(0, 0, 5);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
const container = document.getElementById('canvas-container');
container.appendChild(renderer.domElement);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1.5);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 2);
dirLight.position.set(5, 10, 7.5);
scene.add(dirLight);

const mouse = { x: 0, y: 0 };
window.addEventListener('mousemove', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

let pivot;
const loader = new GLTFLoader();

loader.load(
    'assets/cheese.glb',
    (gltf) => {
        const cheese = gltf.scene;

        pivot = new THREE.Group();
        scene.add(pivot);
        pivot.add(cheese);

        const box = new THREE.Box3().setFromObject(cheese);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;

        cheese.position.sub(center);

        pivot.scale.setScalar(30);
        pivot.position.set(0, 2, 0);
    },
    undefined,
    (error) => console.error('Cheese load error:', error)
);

loader.load(
    'assets/ancient_doric_column.glb',
    (gltf) => {
        const column = gltf.scene;
        scene.add(column);

        const box = new THREE.Box3().setFromObject(column);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;

        column.scale.setScalar(0.8)
        column.position.y = -10;
    },
    undefined,
    (error) => console.error('Column load error:', error)
);

const maxAngle = 0.1;
const smoothness = 0.02;
const clock = new THREE.Clock();

let meow = 0

function animate() {
    const delta = clock.getDelta();

    meow += 5 * delta
    if (pivot) {
        pivot.rotation.y = Math.floor(meow / 0.25) * 0.25;
    }

    const targetRotY = -mouse.x * maxAngle;
    const targetRotX = mouse.y * maxAngle;

    camera.rotation.y = THREE.MathUtils.lerp(camera.rotation.y, targetRotY, smoothness);
    camera.rotation.x = THREE.MathUtils.lerp(camera.rotation.x, targetRotX, smoothness);

    renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
