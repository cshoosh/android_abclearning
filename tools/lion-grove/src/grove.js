import * as T from 'three';
import {
  bridgeX,
  bridgeZ,
  falls,
  onBridge,
  riverWidth,
  riverX,
  sandWeight,
  trailX,
  walkBounds,
} from '../../../features/lion-grove/terrain';
import { materials } from './materials.js';
import { group, shape, egg, stroke, bake } from './sculpt.js';

let seed = 9017;
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const range = (a, b) => a + (b - a) * rand();
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
export function terrain(x, z) {
  const bank = T.MathUtils.smoothstep(Math.abs(x - riverX(z)) - riverWidth(z), -0.15, 0.8);
  const rolling =
    0.075 * Math.sin(0.56 * x + 0.22 * z) +
    0.09 * Math.sin(z * 0.51) +
    0.05 * Math.cos(x * 0.81 - z * 0.31);
  return T.MathUtils.lerp(-0.39, rolling + 0.19, bank);
}
function bridgeHeight(x) {
  return 0.32 + 0.29 * Math.cos(((x - bridgeX) / 2.55) * Math.PI * 0.5);
}
export function floorAt(x, z) {
  return onBridge(x, z) ? Math.max(terrain(x, z), bridgeHeight(x)) : terrain(x, z);
}
const trunks = [];
const brush = [];
export function canWalk(x, z) {
  if ((x / walkBounds.x) ** 2 + (z / walkBounds.z) ** 2 > 1) return false;
  if (Math.abs(x - riverX(z)) < riverWidth(z) + 0.13 && !onBridge(x, z)) return false;
  return trunks.every((t) => (x - t.x) ** 2 + (z - t.z) ** 2 > t.r * t.r);
}
// Curved, folded blade with a raised midrib. One mesh serves many species and scales.
function bladeGeometry() {
  const pos = [],
    idx = [],
    uv = [],
    N = 9;
  for (let i = 0; i <= N; i++) {
    const t = i / N,
      w = 0.16 * Math.pow(Math.sin(Math.PI * t), 0.74) * (1 - 0.23 * t) + 0.002;
    const h = 0.65 * Math.sin(t * Math.PI * 0.84) + 0.25 * t;
    for (const side of [-1, 0, 1]) {
      const scallop = 1 + 0.07 * Math.sin(i * 2.8 + side);
      uv.push(0.5 + side * 0.49, t);
      pos.push(side * w * scallop, h - Math.abs(side) * w * 0.42, t + 0.035 * side * Math.sin(t * 3));
    }
    if (i < N)
      for (let j = 0; j < 2; j++) {
        const a = i * 3 + j;
        idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4);
      }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.userData.surface = 'leaf';
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const blade = bladeGeometry();
const leaves = ['#36784c', '#438151', '#629c54', '#82b05b', '#37765a', '#a1bb5c'];
const crownCard = new T.PlaneGeometry(1, 1, 4, 3);
crownCard.userData.surface = 'crown';
const crownP = crownCard.attributes.position;
for (let i = 0; i < crownP.count; i++)
  crownP.setZ(i, 0.18 * (1 - 4 * crownP.getX(i) ** 2) - 0.1 * crownP.getY(i));
const petalGeometry = new T.IcosahedronGeometry(1, 0);
const stone = new T.IcosahedronGeometry(1, 1);
const canopy = new T.IcosahedronGeometry(1, 1);
const cp = canopy.attributes.position;
for (let i = 0; i < cp.count; i++) {
  const x = cp.getX(i),
    y = cp.getY(i),
    z = cp.getZ(i);
  const n = 1 + 0.085 * Math.sin(x * 6 + y * 3) * Math.cos(z * 5 - y);
  cp.setXYZ(i, x * n, y * n, z * n);
}
canopy.computeVertexNormals();
function plant(root, x, z, size, flower = false) {
  if (size > 0.52) brush.push({ x, z, radius: 0.24 + size * 0.38 });
  const base = group(root, x, terrain(x, z) - 0.025, z);
  base.rotation.y = range(0, 6);
  for (let j = 0; j < 8; j++) {
    const stalk = shape(
      base,
      blade,
      pick(leaves),
      0,
      0,
      0,
      range(0.78, 1.4) * size,
      size * range(0.7, 1.3),
      size * range(0.6, 1),
    );
    stalk.rotation.y = j * 2.4;
    stalk.rotation.z = range(-0.22, 0.22);
  }
  if (flower) {
    const y = size * 0.86;
    stroke(
      base,
      '#587f43',
      [
        [0, 0, 0],
        [0.025, y * 0.6, 0],
        [0, y, 0],
      ],
      [0.022, 0.02, 0.014],
      6,
    );
    const tint = pick(['#ff9878', '#ed705f', '#ffd87c', '#fff1c8']);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4;
      const petal = shape(
        base,
        petalGeometry,
        tint,
        Math.cos(a) * 0.085 * size,
        y + 0.025 * size,
        Math.sin(a) * 0.085 * size,
        0.095 * size,
        0.058 * size,
        0.11 * size,
      );
      petal.rotation.y = -a;
    }
    shape(base, stone, '#f4b840', 0, y + 0.063 * size, 0, 0.056 * size, 0.05 * size, 0.055 * size);
  }
}
function palm(root, x, z, h, angle) {
  const y = terrain(x, z),
    lean = 0.15 * h;
  const tree = group(root, x, y, z);
  tree.rotation.y = angle;
  stroke(
    tree,
    '#977451',
    [
      [0, -0.1, 0],
      [-0.07 * h, h * 0.32, 0.025 * h],
      [-0.016 * h, h * 0.67, 0.02 * h],
      [lean, h, 0],
    ],
    [0.061 * h, 0.045 * h, 0.032 * h, 0.027 * h],
    10,
  );
  for (let i = 0; i < 10; i++) {
    const crown = group(tree, lean, h, 0);
    crown.rotation.y = i * 2.4;
    crown.rotation.z = range(-0.14, 0.14);
    const length = range(0.33, 0.52) * h;
    const yAt = (t) => length * (0.32 * Math.sin(t * Math.PI) - 0.32 * t * t);
    stroke(
      crown,
      '#9baf59',
      [
        [0, 0, 0],
        [0, yAt(0.35), length * 0.35],
        [0, yAt(0.72), length * 0.72],
        [0, yAt(1), length],
      ],
      [0.035, 0.031, 0.019, 0.002],
      6,
    );
    for (let j = 1; j <= 8; j++) {
      const t = j / 9,
        width = (0.17 + 0.1 * Math.sin(t * Math.PI)) * (1 - 0.63 * t) * length;
      for (const side of [-1, 1]) {
        const leaf = shape(
          crown,
          blade,
          pick(leaves),
          0,
          yAt(t),
          length * t,
          0.59 * length,
          0.32 * width,
          width,
        );
        leaf.rotation.y = side * (1.18 - 0.34 * t);
        leaf.rotation.z = side * 0.28;
        leaf.rotation.x = 0.47;
      }
    }
  }
  trunks.push({ x, z, r: h * 0.07 + 0.3 });
}
function banyan(root, x, z, h) {
  const tree = group(root, x, terrain(x, z), z),
    wood = '#84674d';
  tree.rotation.y = rand() * 6;
  stroke(
    tree,
    wood,
    [
      [0, -0.14, 0],
      [0.08, h * 0.21, 0],
      [-0.18, h * 0.47, 0.11],
      [0.05, h * 0.8, 0],
    ],
    [h * 0.14, h * 0.083, h * 0.07, h * 0.039],
    12,
  );
  for (let j = 0; j < 5; j++) {
    const a = j * 1.26,
      r = h * range(0.19, 0.31),
      dx = Math.cos(a) * r,
      dz = Math.sin(a) * r;
    stroke(
      tree,
      wood,
      [
        [0, h * 0.4, 0],
        [dx * 0.3, h * 0.64, dz * 0.43],
        [dx * 0.8, h * 0.72, dz * 0.75],
        [dx, h * 0.89, dz],
      ],
      [h * 0.068, h * 0.05, h * 0.032, h * 0.008],
      9,
    );
    stroke(
      tree,
      '#856b4e',
      [
        [0, h * 0.2, 0],
        [dx * 0.38, 0.19, dz * 0.38],
        [dx * 0.72, -0.08, dz * 0.72],
      ],
      [h * 0.075, h * 0.063, 0.02],
      8,
    );
    for (let k = 0; k < 3; k++) {
      const q = h * range(0.24, 0.35);
      const tuft = shape(
        tree,
        crownCard,
        pick(['#e4ead5', '#e1e8c1', '#d5e1c1']),
        dx,
        h * (0.88 + k * 0.025),
        dz,
        q * 2.4,
        q * 1.17,
        1,
      );
      tuft.rotation.y = a + (k * Math.PI) / 3;
      tuft.rotation.x = range(-0.4, 0.28);
    }
    if (j % 2 === 0)
      stroke(
        tree,
        '#577951',
        [
          [dx, h * 0.86, dz],
          [dx * 0.93, h * 0.58, dz * 1.09],
          [dx * 0.98, h * 0.37, dz * 1.05],
        ],
        [0.027, 0.022, 0.009],
        6,
      );
  }
  trunks.push({ x, z, r: h * 0.12 + 0.42 });
}
function bridge(root) {
  for (let i = 0; i < 17; i++) {
    const x = bridgeX - 2.48 + i * 0.31;
    const g = new T.BoxGeometry(0.295, 0.12, 1.73 + range(-0.08, 0.08));
    shape(
      root,
      g,
      pick(['#976a48', '#b58252', '#aa774c']),
      x,
      bridgeHeight(x) - 0.064,
      bridgeZ,
    ).rotation.y = range(-0.024, 0.024);
  }
  for (const side of [-1, 1]) {
    const z = bridgeZ + side * 0.94;
    for (const dx of [-2.47, 0, 2.47]) {
      const x = bridgeX + dx,
        y = bridgeHeight(x);
      stroke(
        root,
        '#855f45',
        [
          [x, y - 0.34, z],
          [x + 0.015, y + 0.52, z],
        ],
        [0.079, 0.067],
        9,
      );
    }
    for (const dx of [-2.47, 0]) {
      const x = bridgeX + dx;
      stroke(
        root,
        '#b99a64',
        [
          [x, bridgeHeight(x) + 0.45, z],
          [x + 1.23, bridgeHeight(x + 1.23) + 0.22, z],
          [x + 2.47, bridgeHeight(x + 2.47) + 0.45, z],
        ],
        [0.021, 0.023, 0.021],
        7,
      );
    }
  }
}
function encloseClearing(root) {
  // The inside edge of each thicket meets its collision circle. Leave the stream channel clear.
  const clusters = Math.ceil((Math.PI * (walkBounds.x + walkBounds.z)) / 1.25);
  for (let i = 0; i < clusters; i++) {
    const angle = (i + range(-0.12, 0.12)) * ((2 * Math.PI) / clusters);
    const offset = range(0.08, 0.46);
    const x = Math.cos(angle) * (walkBounds.x + offset);
    const z = Math.sin(angle) * (walkBounds.z + offset);
    if (Math.abs(x - riverX(z)) < riverWidth(z) + 0.12) continue;
    const y = terrain(x, z);
    const width = range(2.1, 2.9);
    const height = range(1.05, 1.8);
    for (let layer = 0; layer < 3; layer++) {
      const tuft = shape(
        root,
        crownCard,
        pick(['#c3d7bb', '#d8dcb3', '#b2cab7']),
        x,
        y + height * 0.43,
        z,
        width,
        height,
        1,
      );
      tuft.rotation.y = Math.PI / 2 - angle + (layer * Math.PI) / 3;
      tuft.rotation.x = range(-0.22, 0.22);
    }
    trunks.push({ x, z, r: width * 0.46 });
    if (i % 3 === 0) {
      const insideX = x - 0.58 * Math.cos(angle),
        insideZ = z - 0.58 * Math.sin(angle);
      plant(root, insideX, insideZ, range(0.65, 0.98));
    }
  }
  // A fallen limb marks one trail end, a mossy rock outcrop the other.
  for (const sign of [-1, 1]) {
    const z = sign * (walkBounds.z - 0.45),
      x = trailX(z);
    const end = group(root, x, terrain(x, z), z);
    if (sign < 0) {
      stroke(
        end,
        '#84674d',
        [
          [-2.1, 0.16, 0.2],
          [-0.6, 0.34, 0],
          [1, 0.28, -0.1],
          [2.1, 0.45, -0.28],
        ],
        [0.3, 0.26, 0.22, 0.16],
        10,
      );
      stroke(
        end,
        '#84674d',
        [
          [0.65, 0.27, -0.08],
          [0.9, 0.61, 0.04],
          [1.25, 0.84, 0.1],
        ],
        [0.15, 0.1, 0.035],
        8,
      );
    } else {
      for (let j = -2; j <= 2; j++) {
        shape(
          end,
          stone,
          pick(['#82977e', '#a4ac8d', '#889784']),
          j * 0.9,
          0.13,
          j * 0.12,
          range(0.65, 0.95),
          range(0.48, 0.92),
          range(0.58, 0.84),
        ).rotation.y = range(0, 6);
      }
    }
    for (let j = -2; j <= 2; j++)
      trunks.push({
        x: x + j * 0.9,
        z: z + j * sign * 0.12,
        r: sign < 0 ? 0.72 : 0.95,
      });
  }
}

export function createGrove(scene, groundSegments = 150) {
  seed = 9017;
  trunks.length = 0;
  brush.length = 0;
  const land = new T.PlaneGeometry(56, 56, groundSegments, groundSegments);
  land.rotateX(-Math.PI / 2);
  const p = land.attributes.position;
  const colors = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    p.setY(i, terrain(x, z));
    colors.push(sandWeight(x, z), 1, 1);
  }
  land.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  land.computeVertexNormals();
  const floor = new T.Mesh(land, materials.floor);
  floor.receiveShadow = true;
  scene.add(floor);
  const forest = group(scene),
    understory = group(scene);
  bridge(forest);
  // A U-shaped limestone shelf carries a small waterfall at the head of the stream.
  for (let i = 0; i < 29; i++) {
    const x = falls.x + range(-2.3, 2.2),
      z = falls.z + range(-2.15, -0.6),
      h = range(1.1, 2.7);
    shape(
      forest,
      stone,
      pick(['#758a78', '#849582', '#9aa084']),
      x,
      h * 0.43,
      z,
      range(0.55, 1.18),
      h * 0.68,
      range(0.56, 1.08),
    );
    shape(forest, canopy, '#91a765', x, h * 0.99, z, 0.72, 0.24, 0.68);
    trunks.push({ x, z, r: 0.8 });
  }
  const waterMaterial = new T.MeshStandardMaterial({
    color: '#359d9b',
    roughness: 0.26,
    metalness: 0.04,
  });
  const flow = { value: 0 };
  waterMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.streamTime = flow;
    shader.vertexShader =
      'varying vec3 vRiver;\n' +
      shader.vertexShader.replace(
        '#include <worldpos_vertex>',
        '#include <worldpos_vertex>\n vRiver=(modelMatrix*vec4(transformed,1.)).xyz;',
      );
    shader.fragmentShader =
      'varying vec3 vRiver; uniform float streamTime;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      float wave=sin(vRiver.x*12.+sin(vRiver.z*4.-streamTime*1.4))+sin(vRiver.z*15.+vRiver.x*6.-streamTime);
      float light=smoothstep(1.62,1.95,wave);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.86,.68),light*.46);
      diffuseColor.rgb*=.82+.21*sin(vRiver.z*.8+vRiver.x*1.3);`,
      );
  };
  const surface = new T.Mesh(new T.PlaneGeometry(55, 55), waterMaterial);
  surface.rotation.x = -Math.PI / 2;
  surface.position.y = -0.095;
  surface.receiveShadow = true;
  surface.name = 'RiverSurface';
  scene.add(surface);
  const foam = group(scene);
  foam.name = 'RiverFoam';
  const arcs = [];
  for (let i = 0; i < 145; i++) {
    const z = range(-18, 17),
      x = riverX(z) + range(-1, 1) * riverWidth(z) * 0.8;
    const l = range(0.1, 0.43);
    stroke(
      foam,
      pick(['#84d3be', '#a4dbca', '#72c3b8']),
      [
        [x, -0.083, z],
        [x + l * 0.51, -0.08, z + 0.023],
        [x + l, -0.083, z],
      ],
      [0.003, 0.012, 0.002],
      5,
    );
  }
  bake(foam, false);
  for (let i = 0; i < 12; i++) {
    const x = falls.x + (i - 5.5) * 0.121,
      z = falls.z - 0.3 + 0.095 * Math.sin(i);
    stroke(
      forest,
      pick(['#c2e8d4', '#8ed1c4', '#abdbcd']),
      [
        [x, 2.48, z - 0.42],
        [x, 2.43, z - 0.12],
        [x, 2.13, z + 0.12],
        [x, 0.85, z + 0.25],
        [x, -0.06, z + 0.3],
      ],
      [0.085, 0.09, 0.085, 0.074, 0.08],
      8,
    );
    const drop = egg(scene, '#d8f1df', x, 0, z + 0.32, 0.026, 0.12, 0.028);
    const wrap = group(scene);
    wrap.name = 'WaterDrop' + i;
    wrap.add(drop);
    bake(wrap, false);
    arcs.push(wrap);
    shape(forest, canopy, '#c6e6d5', x, 0.01, z + 0.35, 0.18, 0.1, 0.2);
  }
  for (let i = 0; i < 55; i++) {
    const z = range(-16, 15),
      s = rand() < 0.5 ? -1 : 1,
      x = riverX(z) + s * (riverWidth(z) + range(-0.25, 0.36));
    if (onBridge(x, z)) continue;
    const r = range(0.09, 0.47);
    shape(
      understory,
      stone,
      pick(['#9aa58e', '#bbc0a4', '#849886']),
      x,
      terrain(x, z) + 0.01,
      z,
      r * 1.38,
      r * 0.69,
      r,
    ).rotation.y = rand() * 6;
  }
  // Keep the opening view clear of foreground trunks, while enclosing the walking area.
  for (const [x, z, h] of [
    [-4, -4.7, 6.4],
    [6, -5.1, 6.8],
    [-9, 1.5, 7.6],
    [9, 2.5, 6.6],
    [-3, 8.6, 6.7],
    [6, 9.6, 7.4],
    [-10, -6, 8],
    [0, -11, 7.5],
  ]) {
    palm(forest, x, z, h, range(0, 6));
  }
  for (let i = 0; i < 25; i++) {
    const a = i * 2.4,
      r = range(walkBounds.x + 2, walkBounds.x + 9);
    banyan(forest, Math.cos(a) * r, Math.sin(a) * r, range(4.7, 8.6));
  }
  banyan(forest, 6, -6.5, 6);
  banyan(forest, -10, 4.8, 6.5);
  for (let i = 0; i < 620; i++) {
    const x = range(-19, 19),
      z = range(-18, 17);
    if (Math.abs(x - riverX(z)) < riverWidth(z) + 0.44 || onBridge(x, z)) continue;
    const open = Math.abs(x - trailX(z)) < 2.1;
    if (open && rand() < 0.96) continue;
    const size = open ? range(0.09, 0.18) : range(0.16, Math.hypot(x, z) > 10 ? 1.7 : 1.05);
    plant(understory, x, z, size, rand() < 0.32);
  }
  for (let i = 0; i < 105; i++) {
    const z = range(-walkBounds.z, walkBounds.z),
      x = trailX(z) + (rand() < 0.5 ? -1 : 1) * range(1.5, 2.7);
    if (Math.abs(x - riverX(z)) > riverWidth(z) + 0.4) plant(understory, x, z, range(0.24, 0.65), true);
  }
  for (let i = 0; i < 80; i++) {
    const a = 2.4 * i,
      r = range(walkBounds.x + 0.7, walkBounds.x + 9),
      x = Math.sin(a) * r,
      z = Math.cos(a) * r;
    const w = range(1.5, 3.7);
    const bush = shape(
      understory,
      crownCard,
      pick(['#c3d7bb', '#d8dcb3', '#b2cab7']),
      x,
      terrain(x, z) + w * 0.25,
      z,
      w,
      w * 0.62,
      1,
    );
    bush.rotation.y = a + range(-0.5, 0.5);
  }
  encloseClearing(understory);
  bake(forest, true, 9);
  bake(understory, false, 8);
  const butterflies = [];
  for (const [x, z, color] of [
    [1.3, -1.65, '#ffab4f'],
    [-1.8, -4.6, '#70ceeb'],
    [3.7, 2, '#ffc056'],
    [-8, -3, '#ec9779'],
  ]) {
    const fly = group(scene, x, 1, z),
      wings = [];
    fly.name = 'Butterfly' + butterflies.length;
    for (const s of [-1, 1]) {
      const wing = group(fly);
      egg(wing, color, s * 0.09, 0.065, 0, 0.1, 0.09, 0.018).rotation.z = -s * 0.46;
      egg(wing, '#885836', s * 0.045, -0.015, 0, 0.052, 0.049, 0.019);
      bake(wing, false);
      wings.push(wing);
    }
    butterflies.push({ fly, wings, x, z });
  }
  return {
    brush,
    bounds: walkBounds,
    trunks,
    butterflies,
    update(t, player) {
      flow.value = t;
      foam.position.z = Math.sin(t * 0.47) * 0.065;
      arcs.forEach((a, i) => {
        a.position.y = 2.34 * (1 - ((t * 0.9 + i * 0.137) % 1));
      });
      butterflies.forEach(({ fly, wings, x, z }, i) => {
        fly.position.set(
          x + 0.72 * Math.sin(t * 0.8 + i),
          1.07 + 0.24 * Math.cos(t * 2.1 + i),
          z + 0.49 * Math.cos(t + i),
        );
        const near =
          1 -
          T.MathUtils.smoothstep(
            Math.hypot(player.x - fly.position.x, player.z - fly.position.z),
            0.4,
            1.2,
          );
        fly.position.y += near * 0.4;
        fly.rotation.y = t * 0.65 + i;
        wings.forEach((w, j) => {
          w.rotation.y = (j ? 1 : -1) * (0.52 + 0.49 * Math.sin(t * 21 + i));
        });
      });
    },
  };
}
