import Phaser from 'phaser';
import * as THREE from 'three';

const move = document.querySelector('#move');
const phaserStatus = document.querySelector('#phaser-status');
new Phaser.Game({
  type: Phaser.CANVAS, width: 320, height: 160, parent: 'phaser',
  backgroundColor: '#243052', audio: { noAudio: true },
  scene: { create() {
    const player = this.add.rectangle(40, 80, 32, 32, 0xeac36a);
    phaserStatus.textContent = 'Ready';
    move.disabled = false;
    move.addEventListener('click', () => {
      player.x = player.x >= 280 ? 40 : player.x + 40;
      phaserStatus.textContent = 'Player x: ' + player.x;
    });
  }}
});
const rotate = document.querySelector('#rotate');
const threeStatus = document.querySelector('#three-status');
try {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(320, 160);
  document.querySelector('#three').append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x243052);
  const camera = new THREE.PerspectiveCamera(60, 2, 0.1, 100);
  camera.position.z = 4;
  const cube = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshNormalMaterial());
  scene.add(cube);
  renderer.render(scene,camera);
  threeStatus.textContent = 'Ready';
  rotate.disabled = false;
  rotate.addEventListener('click', () => {
    cube.rotation.y += Math.PI / 4;
    cube.rotation.x += Math.PI / 8;
    renderer.render(scene,camera);
    threeStatus.textContent = 'Rotation: ' + Math.round(cube.rotation.y * 180 / Math.PI) + '°';
  });
} catch (err) {
  threeStatus.textContent = 'WebGL unavailable: ' + err.message;
}
