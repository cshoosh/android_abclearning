import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import modelBytes from 'friend-model';

export async function createLion(scene) {
  const model = await new GLTFLoader().parseAsync(modelBytes.buffer, '');
  const lion = model.scene;
  scene.add(lion);
  lion.traverse((part) => {
    if (!part.isMesh) return;
    part.receiveShadow = true;
    // The portrait carries the original mascot's painted lighting. Preserve its warm face color.
    if (part.material.name.includes('portrait')) {
      part.material.emissiveMap = part.material.map;
      part.material.emissive.setRGB(0.35, 0.35, 0.35);
      part.material.color.setRGB(0.68, 0.68, 0.68);
    }
  });
  const mixer = new T.AnimationMixer(lion);
  const idle = mixer.clipAction(T.AnimationClip.findByName(model.animations, 'Idle')).play();
  const walk = mixer.clipAction(T.AnimationClip.findByName(model.animations, 'Walk')).play();
  return {
    lion,
    animate(dt, stride, amount) {
      idle.weight = 1 - amount;
      walk.weight = amount;
      walk.time = ((stride / (2 * Math.PI)) % 1) * walk.getClip().duration;
      walk.timeScale = 0;
      mixer.update(dt);
    },
  };
}
