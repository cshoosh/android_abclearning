import * as T from 'three';
import cameraRig from './camera.json';
import { applyCameraCutaway, loadLandscapeArt } from './materials.js';
import { createGrove, canWalk as groveWalk, floorAt as groveFloor } from './grove.js';
import specs from './habitats.json';
import backdropURL from 'friend-backdrop';
import detailURL from 'friend-floor';
import { createHabitat, groundAt, withinHabitat } from './habitats.js';
import { createLion } from './lion.js';
import { createSoundscape } from './sound.js';
import { setupInput } from './input.js';

const canvas = document.querySelector('canvas'),
  status = document.querySelector('#status');
const copy = GROVE_STRINGS[document.documentElement.lang] || GROVE_STRINGS.en;
document.title = copy.title;
document.documentElement.dir = ['ur', 'ar'].includes(document.documentElement.lang) ? 'rtl' : 'ltr';
document.querySelector('h1').textContent = copy.title;
document.querySelector('#hint').textContent = matchMedia('(pointer:coarse)').matches
  ? copy.touch
  : copy.keys;
document.querySelector('#pad').ariaLabel = copy.move;
document.querySelector('#center').ariaLabel = copy.center;
document.querySelector('#center').title = copy.center;
document.querySelector('#retry').textContent = copy.retry;
document.querySelector('#retry').onclick = () => {
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage('retry');
  else if (window.parent !== window) window.parent.postMessage('lion-grove:retry', '*');
  else location.reload();
};
function fail(error) {
  console.error(error);
  status.hidden = false;
  status.querySelector('span').textContent = copy.error;
  document.querySelector('#retry').hidden = false;
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  fail('WebGL context lost');
});
status.querySelector('span').textContent = copy.loading;
async function play() {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene();
  scene.background = new T.Color('#c9dfce');
  scene.fog = new T.FogExp2('#98c6b8', 0.028);
  const sky = new T.HemisphereLight('#eff9fb', '#bf9d77', 1.7);
  scene.add(sky);
  const sun = new T.DirectionalLight('#fff1d9', 2.3);
  sun.position.set(-7, 15, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -17,
    right: 17,
    top: 17,
    bottom: -17,
    near: 0.2,
    far: 48,
  });
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.0003;
  scene.add(sun, sun.target);
  const fill = new T.DirectionalLight('#d4f4ed', 0.58);
  fill.position.set(2, 5, -7);
  scene.add(fill);
  const camera = new T.PerspectiveCamera(37, 1, 0.09, 80);
  const jungle = GROVE_FRIEND === 'lion';
  const orbitDistance = jungle ? cameraRig.distance : specs[GROVE_FRIEND].orbit;
  if (jungle) await loadLandscapeArt(scene);
  else scene.fog = new T.FogExp2(specs[GROVE_FRIEND].sky, GROVE_FRIEND === 'whale' ? 0.042 : 0.021);
  const grove = jungle ? createGrove(scene) : createHabitat(scene, GROVE_FRIEND);
  if (!jungle) {
    const obstruction = grove.root.children.find((child) => child.name.startsWith('Scenery'));
    applyCameraCutaway(obstruction.material, orbitDistance);
    const loader = new T.TextureLoader();
    const [backdrop, detail] = await Promise.all(
      [backdropURL, detailURL].map((url) => loader.loadAsync(url)),
    );
    backdrop.colorSpace = detail.colorSpace = T.SRGBColorSpace;
    const horizon = grove.root.getObjectByName('HorizonPainting').material;
    horizon.map = backdrop;
    horizon.fog = false;
    detail.wrapS = detail.wrapT = T.RepeatWrapping;
    detail.repeat.set(19, 19);
    const floor = grove.root.getObjectByName('Ground').material;
    floor.map = detail;
    floor.color.setScalar(1.32);
  }
  const floorAt = jungle ? groveFloor : (x, z) => groundAt(GROVE_FRIEND, x, z);
  const canWalk = jungle ? groveWalk : (x, z) => withinHabitat(GROVE_FRIEND, x, z);
  const sounds = createSoundscape(copy, grove);
  const { lion, animate } = await createLion(scene);
  lion.position.set(0.05, floorAt(0.05, 1.35), 1.35);
  lion.rotation.order = 'YXZ';
  lion.rotation.y = jungle ? 0.16 : specs[GROVE_FRIEND].spawnYaw;
  // The woodland shadow map is static. A soft contact shadow follows the cub.
  const shadowArt = document.createElement('canvas');
  shadowArt.width = shadowArt.height = 128;
  const ctx = shadowArt.getContext('2d'),
    g = ctx.createRadialGradient(64, 64, 3, 64, 64, 62);
  g.addColorStop(0, 'rgba(43,37,27,.68)');
  g.addColorStop(0.55, 'rgba(62,50,33,.28)');
  g.addColorStop(1, 'rgba(61,51,34,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1.65, 2.35, 8, 10),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(shadowArt),
      transparent: true,
      depthWrite: false,
    }),
  );
  shadow.geometry.rotateX(-Math.PI / 2);
  const shadowBase = shadow.geometry.attributes.position.clone();
  scene.add(shadow);
  shadow.visible = jungle || GROVE_FRIEND === 'yak';
  function groundShadow() {
    const pos = shadow.geometry.attributes.position,
      c = Math.cos(lion.rotation.y),
      s = Math.sin(lion.rotation.y);
    for (let i = 0; i < pos.count; i++) {
      const x = shadowBase.getX(i),
        z = shadowBase.getZ(i);
      const wx = lion.position.x + x * c + z * s + 0.085,
        wz = lion.position.z - x * s + z * c - 0.1;
      pos.setXYZ(i, wx, floorAt(wx, wz) + 0.025, wz);
    }
    pos.needsUpdate = true;
    shadow.frustumCulled = false;
  }
  let yaw = 0.32,
    pitch = cameraRig.pitch;
  let walkTarget = null;
  const aim = lion.position.clone(),
    camOffset = new T.Vector3(),
    move = new T.Vector3();
  const ray = new T.Raycaster(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), -0.15);
  const marker = new T.Mesh(
    new T.RingGeometry(0.12, 0.153, 36),
    new T.MeshBasicMaterial({
      color: '#fff4c3',
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.9,
    }),
  );
  marker.rotation.x = -Math.PI / 2;
  marker.visible = false;
  scene.add(marker);
  let markerLife = 0;
  const readInput = setupInput(
    canvas,
    (dx, dy) => {
      yaw -= dx * 0.008;
      pitch = T.MathUtils.clamp(pitch + dy * 0.004, 0.15, 0.9);
    },
    (event) => {
      let point;
      if (event) {
        const r = canvas.getBoundingClientRect();
        ray.setFromCamera(
          new T.Vector2(
            ((event.clientX - r.left) / r.width) * 2 - 1,
            1 - ((event.clientY - r.top) / r.height) * 2,
          ),
          camera,
        );
        point = ray.ray.intersectPlane(plane, new T.Vector3());
      } else
        point = lion.position
          .clone()
          .add(new T.Vector3(Math.sin(lion.rotation.y), 0, Math.cos(lion.rotation.y)));
      if (point && canWalk(point.x, point.z)) {
        walkTarget = point;
        marker.position.set(
          point.x,
          GROVE_FRIEND === 'alligator' ? 0.045 : floorAt(point.x, point.z) + 0.055,
          point.z,
        );
        markerLife = 0.9;
      }
    },
    () => {
      yaw = lion.rotation.y + 0.45;
      pitch = cameraRig.pitch;
    },
  );
  let renderScale = 1;
  function resize() {
    const w = innerWidth,
      h = innerHeight;
    renderer.setPixelRatio(renderScale * Math.min(devicePixelRatio || 1, 1.5, 1440 / Math.max(w, h)));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 50 : 38;
    camera.updateProjectionMatrix();
  }
  function look() {
    camOffset
      .set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
      .multiplyScalar(orbitDistance);
    aim.copy(lion.position);
    aim.y += cameraRig.targetHeight;
    camera.position.copy(aim).add(camOffset);
    camera.lookAt(aim);
  }
  window.addEventListener('resize', resize);
  resize();
  look();
  lion.visible = false;
  renderer.render(scene, camera);
  lion.visible = true;
  // Cache the forest's shadow once. Only the animated lion enters the smaller moving shadow map.
  sun.shadow.autoUpdate = false;
  scene.traverse((object) => {
    if (object.isMesh) object.castShadow = false;
  });
  lion.traverse((object) => {
    if (object.isMesh) object.castShadow = true;
  });
  const cubSun = new T.DirectionalLight('#fff1d9', 1.15);
  cubSun.castShadow = true;
  cubSun.shadow.mapSize.set(512, 512);
  Object.assign(cubSun.shadow.camera, {
    left: -2.8,
    right: 2.8,
    top: 2.8,
    bottom: -2.8,
    near: 0.2,
    far: 20,
  });
  cubSun.shadow.normalBias = 0.017;
  cubSun.shadow.bias = -0.0002;
  sun.intensity = 1.15;
  scene.add(cubSun, cubSun.target);
  renderer.shadowMap.autoUpdate = true;
  let last = 0,
    time = 0,
    stride = 0,
    energy = 0,
    windowStart = 0,
    frames = 0;
  function frame(stamp) {
    const dt = last ? Math.min(0.1, (stamp - last) / 1000) : 0;
    last = stamp;
    if (!windowStart) windowStart = stamp;
    frames++;
    if (stamp - windowStart > 1600) {
      const fps = (frames * 1000) / (stamp - windowStart);
      if (fps < 24 && renderScale > 0.53) {
        renderScale = Math.max(0.53, renderScale * 0.78);
        resize();
        if (renderScale < 0.7) cubSun.castShadow = false;
      }
      frames = 0;
      windowStart = stamp;
    }
    time += dt;
    const input = readInput();
    let speed = 0;
    if (input.lengthSq() > 0.008) {
      walkTarget = null;
      move.set(
        input.x * Math.cos(yaw) + input.y * Math.sin(yaw),
        0,
        -input.x * Math.sin(yaw) + input.y * Math.cos(yaw),
      );
      speed = input.length();
    } else if (walkTarget) {
      move.copy(walkTarget).sub(lion.position);
      move.y = 0;
      if (move.length() < 0.09) walkTarget = null;
      else {
        speed = Math.min(1, move.length() / 0.55);
        move.normalize();
      }
    }
    let travelled = 0;
    if (speed) {
      move.normalize();
      const step = speed * 2.45 * dt,
        x = lion.position.x,
        z = lion.position.z;
      if (canWalk(x + move.x * step, z)) lion.position.x += move.x * step;
      if (canWalk(lion.position.x, z + move.z * step)) lion.position.z += move.z * step;
      const distance = Math.hypot(lion.position.x - x, lion.position.z - z);
      if (dt && distance < 0.0001) {
        walkTarget = null;
        speed = 0;
      }
      travelled = distance;
      stride += distance * 5.8;
      const heading = Math.atan2(move.x, move.z) - lion.rotation.y;
      lion.rotation.y += Math.atan2(Math.sin(heading), Math.cos(heading)) * (1 - Math.exp(-dt * 11));
    }
    lion.position.y = floorAt(lion.position.x, lion.position.z);
    const { x, z } = lion.position,
      sy = Math.sin(lion.rotation.y),
      cy = Math.cos(lion.rotation.y);
    const fore = floorAt(x + 0.4 * sy, z + 0.4 * cy),
      hind = floorAt(x - 0.4 * sy, z - 0.4 * cy);
    lion.rotation.x = T.MathUtils.damp(lion.rotation.x, -Math.atan2(fore - hind, 0.8), 12, dt);
    cubSun.target.position.copy(lion.position);
    cubSun.position.copy(lion.position).add(camOffset.set(-3.5, 7.5, 3.5));
    energy = T.MathUtils.damp(energy, speed, 10, dt);
    animate(dt, stride, energy);
    look();
    markerLife -= dt;
    marker.visible = markerLife > 0;
    if (marker.visible) marker.material.opacity = Math.min(1, markerLife * 3);
    if (shadow.visible) groundShadow();
    grove.update(time, lion.position, travelled > 0.0001);
    sounds.update({
      position: lion.position,
      yaw,
      heading: lion.rotation.y,
      stride,
      move: travelled > 0.0001,
      time,
    });
    renderer.render(scene, camera);
    if (!document.hidden) raf = requestAnimationFrame(run);
  }
  let raf = 0;
  // Only one animation loop may run after repeated background/foreground transitions.
  const run = (stamp) => {
    raf = 0;
    frame(stamp);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (!raf) {
      last = 0;
      windowStart = 0;
      frames = 0;
      raf = requestAnimationFrame(run);
    }
  });
  status.hidden = true;
  document.body.dataset.ready = 'true';
  raf = requestAnimationFrame(run);
}
requestAnimationFrame(() =>
  requestAnimationFrame(() => {
    play().catch(fail);
  }),
);
