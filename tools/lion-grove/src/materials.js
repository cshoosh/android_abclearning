import * as T from 'three';
import cameraRig from './camera.json';
import leafURL from './art/leaf.jpg';
import barkURL from './art/bark.jpg';
import mossURL from './art/moss.jpg';
import pathURL from './art/path.jpg';
import crownURL from './art/crown.webp';
import valleyURL from './art/valley.jpg';

export const materials = {};
export async function loadLandscapeArt(scene) {
  const loader = new T.TextureLoader();
  const [leaf, bark, moss, path, sky, crown] = await Promise.all(
    [leafURL, barkURL, mossURL, pathURL, valleyURL, crownURL].map((url) => loader.loadAsync(url)),
  );
  for (const tex of [leaf, bark, moss, path, sky]) {
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.wrapS = tex.wrapT = T.MirroredRepeatWrapping;
  }
  crown.colorSpace = T.SRGBColorSpace;
  crown.anisotropy = 4;
  materials.crown = new T.MeshBasicMaterial({
    map: crown,
    vertexColors: true,
    alphaTest: 0.39,
    side: T.DoubleSide,
  });
  materials.leaf = new T.MeshStandardMaterial({
    map: leaf,
    vertexColors: true,
    roughness: 0.66,
    side: T.DoubleSide,
  });
  materials.bark = new T.MeshStandardMaterial({
    map: bark,
    vertexColors: true,
    roughness: 1,
  });
  for (const mat of [materials.crown, materials.leaf, materials.bark]) applyCameraCutaway(mat);
  materials.floor = new T.MeshStandardMaterial({
    map: moss,
    roughness: 0.96,
    vertexColors: true,
  });
  materials.floor.onBeforeCompile = (shader) => {
    shader.uniforms.pathMap = { value: path };
    shader.fragmentShader = 'uniform sampler2D pathMap;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <map_fragment>',
        `
      vec2 tile = vMapUv * 19.;
      vec4 grass = texture2D(map, tile);
      vec4 sand = texture2D(pathMap, tile * .77);
      diffuseColor *= mix(grass * vec4(.76,1.13,1.04,1.),sand * vec4(1.,.97,.92,1.),vColor.r);`,
      )
      .replace('#include <color_fragment>', '');
  };
  const vista = new T.Mesh(
    new T.CylinderGeometry(49, 49, 29, 80, 1, true),
    new T.MeshBasicMaterial({ map: sky, side: T.BackSide, fog: false }),
  );
  vista.position.y = 3.4;
  vista.rotation.y = 0.86;
  scene.add(vista);
}

export function applyCameraCutaway(mat, distance = cameraRig.distance) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.orbitDistance = { value: distance };
    shader.vertexShader =
      'varying vec3 viewPoint;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nviewPoint = mvPosition.xyz;',
      );
    shader.fragmentShader =
      'varying vec3 viewPoint; uniform float orbitDistance;\n' +
      shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        if (-viewPoint.z < orbitDistance - 0.65) {
          vec2 atLion = viewPoint.xy * orbitDistance / max(0.1, -viewPoint.z);
          float edge = smoothstep(0.82, 1.16, length(atLion / vec2(1.25, 1.45)));
          float pattern = fract(0.5 + dot(mod(floor(gl_FragCoord.xy), 4.0), vec2(0.25, 0.5625)));
          if (edge <= pattern) discard;
        }`,
      );
  };
}
