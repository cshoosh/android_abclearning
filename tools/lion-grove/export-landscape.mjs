// Offline authoring only. The mobile engine reads Godot mesh resources.
import { build } from 'esbuild';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { MeshoptSimplifier } from 'meshoptimizer';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const output = process.argv[2];
const bundled = await build({
  absWorkingDir: dir,
  stdin: {
    contents: `export * as T from 'three'; export {falls} from '../../features/lion-grove/terrain'; export {clay} from './src/sculpt.js'; export {materials} from './src/materials.js'; export {createGrove} from './src/grove.js'; export {createHabitat} from './src/habitats.js';`,
    resolveDir: dir,
  },
  loader: { '.jpg': 'empty', '.webp': 'empty' },
  bundle: true,
  write: false,
  format: 'esm',
});
const { T, falls, clay, materials, createGrove, createHabitat } = await import(
  'data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].contents).toString('base64')
);
clay.name = 'Paint';
for (const surface of ['floor', 'leaf', 'bark', 'crown']) {
  materials[surface] = new T.MeshStandardMaterial({ vertexColors: true });
  materials[surface].name = surface;
}
const scene = new T.Scene();
const sky = new T.Mesh(new T.CylinderGeometry(49, 49, 29, 56, 1, true), new T.MeshBasicMaterial());
sky.material.name = 'sky';
sky.position.y = 3.4;
sky.rotation.y = 0.86;
scene.add(sky);
const grove = createGrove(scene, 84);
await MeshoptSimplifier.ready;
let triangles = 0;
scene.traverse((mesh) => {
  if (!mesh.isMesh) return;
  if (mesh.name === 'RiverSurface') mesh.material.name = 'water';
  const geo = mesh.geometry;
  // Preserve small near-field silhouettes and continuous ground boundaries while reducing distant foliage.
  if (geo.index && geo.index.count > 240 && mesh.material.name !== 'floor') {
    const original = Uint32Array.from(geo.index.array);
    const [indices] = MeshoptSimplifier.simplify(
      original,
      geo.attributes.position.array,
      3,
      Math.floor((original.length * 0.26) / 3) * 3,
      0.008,
    );
    const [map, count] = MeshoptSimplifier.compactMesh(indices);
    for (const [name, attr] of Object.entries(geo.attributes)) {
      const array = new attr.array.constructor(count * attr.itemSize);
      for (let i = 0; i < attr.count; i++) {
        if (map[i] === 0xffffffff) continue;
        for (let k = 0; k < attr.itemSize; k++)
          array[map[i] * attr.itemSize + k] = attr.array[i * attr.itemSize + k];
      }
      geo.setAttribute(name, new T.BufferAttribute(array, attr.itemSize));
    }
    geo.setIndex(new T.BufferAttribute(indices, 1));
  }
  triangles += (geo.index?.count ?? geo.attributes.position.count) / 3;
});
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((data) => {
      this.result = data;
      this.onloadend?.();
    });
  }
};
const glb = await new GLTFExporter().parseAsync(scene, {
  binary: true,
  onlyVisible: true,
});
await writeFile(path.join(output, 'landscape.glb'), Buffer.from(glb));
await writeFile(
  path.join(output, 'habitat.json'),
  JSON.stringify({
    camera: JSON.parse(await readFile(path.join(dir, 'src/camera.json'), 'utf8')),
    friends: JSON.parse(await readFile(path.join(dir, 'src/habitats.json'), 'utf8')),
    bounds: grove.bounds,
    falls,
    trunks: grove.trunks,
    brush: grove.brush,
    butterflies: grove.butterflies.map(({ x, z }) => [x, z]),
  }),
);
console.log('Exported landscape triangles', triangles);

for (const id of ['whale', 'yak', 'alligator']) {
  const scene = new T.Scene();
  const { clip } = createHabitat(scene, id);
  const bytes = await new GLTFExporter().parseAsync(scene, { binary: true, animations: [clip] });
  await writeFile(path.join(output, id + '-habitat.glb'), Buffer.from(bytes));
}
