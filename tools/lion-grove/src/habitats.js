// Shared offline scenery authoring and web renderer. Each habitat batches its still scenery by material.
import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import specs from './habitats.json';
import { habitatTrails } from './trails.js';

export function groundAt(id, x, z) {
  const [a, b] = specs[id].waves;
  return a * Math.sin(x * 0.31 + z * 0.15) + b * Math.cos(z * 0.46) + specs[id].lift;
}
export function withinHabitat(id, x, z) {
  const [w, h] = specs[id].bounds;
  return (
    (x / w) ** 2 + (z / h) ** 2 <= 1 &&
    specs[id].islands.every(([cx, cz, rx, rz]) => ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 >= 1)
  );
}
const sphere = new T.SphereGeometry(1, 12, 9);
const rock = new T.IcosahedronGeometry(1, 1);
const stones = rock.attributes.position;
for (let i = 0; i < stones.count; i++) {
  const x = stones.getX(i),
    y = stones.getY(i),
    z = stones.getZ(i);
  const n = 1 + 0.18 * Math.sin(7 * x + 4 * z) * Math.cos(5 * y - z);
  stones.setXYZ(i, n * x, n * y, n * z);
}
rock.computeVertexNormals();
const cone = new T.ConeGeometry(1, 1, 10);
const stick = new T.CylinderGeometry(0.68, 1, 1, 7);
const leaf = new T.SphereGeometry(1, 8, 6);
const mat = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.87,
  side: T.DoubleSide,
});
const skyMat = new T.MeshBasicMaterial({
  vertexColors: true,
  side: T.DoubleSide,
});
const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = T.MathUtils.clamp;
export function createHabitat(scene, id) {
  let seed = { whale: 251, yak: 423, alligator: 875 }[id];
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const range = (a, b) => a + (b - a) * random(),
    pick = (a) => a[Math.floor(random() * a.length)];
  const root = new T.Group();
  scene.add(root);
  const spec = specs[id],
    [w, h] = spec.bounds,
    ocean = id === 'whale',
    alpine = id === 'yak';
  const trails = habitatTrails(id);
  const trailWidth = ocean ? 2.3 : alpine ? 1.32 : 2;
  const batches = new Map();
  const shade = new T.Color(),
    warm = new T.Color(),
    cool = new T.Color();
  function add(geo, col, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
    const key = Math.floor(x / 9) + ',' + Math.floor(z / 9);
    if (!batches.has(key)) batches.set(key, []);
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.deleteAttribute('uv');
    const matrix = new T.Matrix4().compose(
      v(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
      v(sx, sy, sz),
    );
    const pos = g.attributes.position,
      colors = [];
    shade.set(col);
    warm.copy(shade).multiplyScalar(1.13);
    cool.copy(shade).multiplyScalar(0.78);
    for (let i = 0; i < pos.count; i++) {
      shade.copy(cool).lerp(warm, clamp(0.55 + pos.getY(i) * 0.45 + 0.06 * Math.sin(4 * pos.getX(i)), 0, 1));
      colors.push(shade.r, shade.g, shade.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    g.applyMatrix4(matrix);
    batches.get(key).push(g);
  }
  function segment(a, b, r, c) {
    const d = b.clone().sub(a),
      mid = a.clone().add(b).multiplyScalar(0.5);
    const rot = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(v(0, 1, 0), d.clone().normalize()),
    );
    add(stick, c, mid.x, mid.y, mid.z, r, d.length(), r, rot.x, rot.y, rot.z);
  }
  function mesh(geo, material, name) {
    const m = new T.Mesh(geo, material);
    m.name = name;
    root.add(m);
    return m;
  }
  const dome = new T.SphereGeometry(49, 64, 28);
  const dc = [];
  const horizon = new T.Color(spec.sky),
    zenith = new T.Color(ocean ? '#187994' : alpine ? '#5685ba' : '#76afba');
  const lightDir = v(-0.43, 0.52, -0.72).normalize();
  for (let i = 0; i < dome.attributes.position.count; i++) {
    const p = v(0, 0, 0).fromBufferAttribute(dome.attributes.position, i).normalize();
    const t = clamp(p.y, 0, 1),
      glint = Math.max(0, p.dot(lightDir));
    const clouds =
      Math.sin(p.x * 18 + p.z * 4) * Math.cos(p.z * 14 - p.x * 2) + 0.46 * Math.sin(p.z * 31 + p.y * 40);
    shade
      .copy(horizon)
      .lerp(zenith, t)
      .lerp(
        new T.Color(ocean ? '#bcf6e8' : '#fff2cc'),
        clamp(
          0.37 * glint ** 12 +
            0.61 * glint ** 250 +
            (ocean ? 0.07 : 0.18) * Math.max(0, clouds - 0.15) * Math.sin(Math.PI * t),
          0,
          1,
        ),
      );
    dc.push(shade.r, shade.g, shade.b);
  }
  dome.setAttribute('color', new T.Float32BufferAttribute(dc, 3));
  mesh(dome, skyMat, 'Horizon');
  const backdropRadius = Math.max(38, w + spec.orbit + 15);
  const rim = new T.CylinderGeometry(backdropRadius, backdropRadius, 36, 96, 1, true);
  const rimUV = rim.attributes.uv;
  // Mirror alternate panels at the cylinder seams.
  for (let i = 0; i < rimUV.count; i++) {
    const u = rimUV.getX(i) * 8;
    rimUV.setX(i, Math.floor(u) % 2 === 0 ? u % 1 : 1 - (u % 1));
  }
  const horizonArt = mesh(rim, new T.MeshBasicMaterial({ side: T.DoubleSide }), 'HorizonPainting');
  horizonArt.position.y = 4;
  const g = new T.PlaneGeometry(72, 72, 125, 125);
  g.rotateX(-Math.PI / 2);
  const pts = g.attributes.position,
    palette = [],
    grass = new T.Color('#80a65e'),
    trail = new T.Color('#d5be93');
  const sandbar = new T.Color('#e3c697'),
    deepChannel = new T.Color('#378d9c'),
    shallows = new T.Color('#a3b583');
  for (let i = 0; i < pts.count; i++) {
    const x = pts.getX(i),
      z = pts.getZ(i),
      r = Math.hypot(x / w, z / h);
    const noise = 0.5 + 0.5 * Math.sin(z * 1.72 + Math.sin(x * 0.8)) * Math.sin(x * 1.2 - z * 0.31);
    const lane =
      r < 1
        ? 1 -
          T.MathUtils.smoothstep(
            trails.distance(x, z) + (noise - 0.5) * 0.42,
            trailWidth * 0.66,
            trailWidth + 0.63,
          )
        : 0;
    let height;
    if (ocean) {
      height = -1.65 + 0.28 * Math.sin(x * 0.6 + z * 0.24) + 0.14 * Math.cos(z * 0.91);
      const waves = Math.sin(x * 2.8 + Math.sin(z * 0.83) + z * 0.3) + Math.cos(z * 2.2 + Math.sin(x * 0.76));
      shade
        .set('#4faaa9')
        .lerp(trail, 0.24 + 0.21 * noise)
        .lerp(new T.Color('#b0ebcc'), 0.53 * Math.exp(-4 * Math.abs(waves - 0.55)));
      shade.lerp(sandbar, lane * (0.82 + 0.13 * noise));
    } else if (alpine) {
      height = groundAt(id, x, z) + Math.max(0, r - 1) * (0.87 + noise) * 2;
      shade.copy(grass).lerp(trail, lane);
      shade.multiplyScalar(0.81 + 0.29 * noise);
    } else {
      const bank = T.MathUtils.smoothstep(r, 0.98, 1.16);
      height = -0.04 + 0.012 * Math.sin(x * 3 + z) * Math.cos(z * 2) + bank * (0.5 + 0.25 * noise);
      shade.set('#719c7c').lerp(shallows, 0.35 + 0.31 * noise + 0.12 * Math.cos(x * 0.5 + z * 0.33));
      shade.lerp(deepChannel, lane * 0.96);
      shade.lerp(new T.Color('#849b5c'), bank).multiplyScalar(0.9 + 0.13 * noise);
    }
    pts.setY(i, height);
    palette.push(shade.r, shade.g, shade.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(palette, 3));
  g.computeVertexNormals();
  mesh(g, mat.clone(), 'Ground');
  function pine(x, y, z, H) {
    add(stick, '#775942', x, y + H * 0.26, z, 0.065 * H, H * 0.52, 0.065 * H);
    for (let j = 0; j < 4; j++)
      add(
        cone,
        ['#365f51', '#42785e', '#528866', '#72a078'][j],
        x,
        y + H * (0.35 + j * 0.16),
        z,
        H * (0.24 - j * 0.042),
        H * (0.48 - j * 0.06),
        H * (0.24 - j * 0.042),
        0,
        j * 0.7,
      );
  }
  function coral(x, y, z, size) {
    const color = pick(['#e47a68', '#dca75d', '#bd73a3', '#ef986f']);
    for (let j = 0; j < 6; j++) {
      const a = j * 2.4,
        base = v(x, y, z),
        knee = v(x + size * 0.31 * Math.cos(a), y + size * range(0.28, 0.62), z + size * 0.31 * Math.sin(a));
      segment(base, knee, 0.1 * size, color);
      for (const fork of [-1, 1]) {
        const tip = knee
          .clone()
          .add(
            v(size * (0.23 * Math.cos(a) + fork * 0.16), size * range(0.24, 0.5), size * 0.19 * Math.sin(a)),
          );
        segment(knee, tip, size * 0.068, color);
        add(sphere, color, tip.x, tip.y, tip.z, 0.054 * size, 0.07 * size, 0.054 * size);
      }
    }
  }
  function lily(x, z, size) {
    const green = pick(['#56854e', '#7aab58', '#629b52']);
    const pad = new T.CylinderGeometry(1, 1, 1, 18, 1, false, range(0, 6), 5.85);
    add(pad, green, x, 0.003, z, size, 0.03, size * 0.82);
    if (random() < 0.33) {
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4;
        add(
          leaf,
          '#f5bdc5',
          x + size * 0.21 * Math.sin(a),
          0.09,
          z + size * 0.21 * Math.cos(a),
          size * 0.13,
          0.1,
          size * 0.21,
          -0.24,
          a,
        );
      }
      add(sphere, '#eac264', x, 0.145, z, size * 0.13, 0.06, size * 0.13);
    }
  }
  function reeds(x, y, z, H) {
    for (let j = 0; j < 6; j++) {
      const a = j * 2.4,
        dx = Math.cos(a) * H * 0.32,
        dz = Math.sin(a) * H * 0.32;
      const top = v(x + dx, y + range(0.65, 1.3) * H, z + dz);
      segment(v(x + dx * 0.3, y, z + dz * 0.3), top, H * 0.018, '#758847');
      if (j % 3 === 0) add(leaf, '#875f3b', top.x, top.y, top.z, H * 0.055, H * 0.14, H * 0.055);
      else
        add(
          leaf,
          '#688c4c',
          x + dx,
          y + H * 0.44,
          z + dz,
          H * 0.065,
          H * 0.47,
          H * 0.029,
          dz * 0.55,
          a,
          -dx * 0.55,
        );
    }
  }
  function part(pieces, geo, color, x, y, z, sx, sy, sz, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.deleteAttribute('uv');
    g.scale(sx, sy, sz);
    g.rotateZ(rz);
    g.translate(x, y, z);
    const colors = [],
      tint = new T.Color(color);
    for (let n = 0; n < g.attributes.position.count; n++) colors.push(tint.r, tint.g, tint.b);
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    pieces.push(g);
  }

  // Each obstacle has a visible footprint and the same ellipse in both movement engines.
  for (const [x, z, rx, rz] of spec.islands) {
    const y = alpine ? groundAt(id, x, z) : ocean ? -1.56 : -0.1;
    add(
      rock,
      alpine ? '#899181' : ocean ? '#477c80' : '#78904e',
      x,
      y + 0.12,
      z,
      rx,
      ocean ? 2.85 : alpine ? 1.27 : 0.55,
      rz,
    );
    for (let j = 0; j < 5; j++) {
      const a = j * 2.4,
        px = x + rx * 0.62 * Math.cos(a),
        pz = z + rz * 0.61 * Math.sin(a);
      if (alpine) {
        add(rock, pick(['#a7a48b', '#849985']), px, groundAt(id, px, pz) + 0.22, pz, 0.52, 0.55, 0.48, 0, a);
      } else if (ocean) {
        if (j % 2 === 0) coral(px, 0.15, pz, 0.89);
      } else {
        reeds(px, 0.24, pz, range(0.72, 1.1));
      }
    }
  }

  const trailLife = [];
  const trailTracks = [];
  function encounter(point, index) {
    const { x, z } = point;
    const y = alpine ? groundAt(id, x, z) + 0.22 : ocean ? -0.96 : 0.16;
    const nest = new T.Group();
    nest.name = 'TrailLife' + index;
    nest.position.set(x, y, z);
    root.add(nest);
    if (ocean) {
      add(rock, '#528b87', x, -1.45, z, 0.79, 0.45, 0.65);
      for (let j = 0; j < 4; j++) {
        const a = j * 2.4;
        add(
          stick,
          '#c7a470',
          x + 0.27 * Math.cos(a),
          -1.0,
          z + 0.27 * Math.sin(a),
          0.105,
          0.53,
          0.115,
          0.16,
          a,
          0.1,
        );
      }
    } else if (!alpine) {
      lily(x, z, 0.63);
    } else {
      for (let j = 0; j < 6; j++) {
        const a = j * 2.4,
          px = x + 0.42 * Math.cos(a),
          pz = z + 0.42 * Math.sin(a);
        const py = groundAt(id, px, pz);
        segment(v(px, py, pz), v(px, py + 0.31, pz), 0.026, '#598748');
        for (let k = 0; k < 5; k++) {
          const b = k * 1.26;
          add(
            leaf,
            '#d69ed2',
            px + 0.066 * Math.cos(b),
            py + 0.32,
            pz + 0.066 * Math.sin(b),
            0.08,
            0.045,
            0.06,
          );
        }
        add(leaf, '#ffe09a', px, py + 0.35, pz, 0.05, 0.04, 0.05);
      }
    }
    const colors = ocean ? ['#a6e8e6', '#e4fff1'] : alpine ? ['#ec9941', '#ffd795'] : ['#4199a0', '#c0e4da'];
    // Bake a small mesh per guest and animate its local flight/swim cycle.
    for (let j = 0; j < 3; j++) {
      const pieces = [];
      if (ocean) {
        // Open hoops catch the light through their centres like air bubbles.
        const ring = new T.TorusGeometry(0.115 + j * 0.017, 0.013, 5, 14);
        part(pieces, ring, colors[0], 0, 0, 0, 1, 1, 1);
        part(pieces, leaf, colors[1], -0.066, 0.084, 0, 0.027, 0.016, 0.016);
        ring.dispose();
      } else {
        part(pieces, leaf, '#504f37', 0, 0, 0, 0.033, 0.034, alpine ? 0.11 : 0.24);
        for (const side of [-1, 1]) {
          part(
            pieces,
            leaf,
            colors[0],
            side * 0.11,
            0.048,
            0.015,
            alpine ? 0.16 : 0.21,
            0.025,
            alpine ? 0.13 : 0.044,
            side * 0.41,
          );
          part(
            pieces,
            leaf,
            colors[1],
            side * 0.089,
            0.036,
            -0.087,
            0.12,
            0.019,
            alpine ? 0.082 : 0.037,
            side * 0.3,
          );
        }
      }
      const guest = new T.Mesh(mergeVertices(mergeGeometries(pieces)), mat);
      for (const g of pieces) g.dispose();
      guest.name = 'TrailGuest' + index + '_' + j;
      nest.add(guest);
      const times = [],
        positions = [],
        sizes = [];
      for (let k = 0; k <= 64; k++) {
        const phase = (k / 16 + j / 3) % 1,
          a = 2 * Math.PI * phase;
        times.push(k * 0.2);
        positions.push(
          0.31 * Math.cos(a + j),
          ocean ? 0.12 + 1.18 * phase : 0.2 + 0.09 * Math.sin(2 * a),
          0.26 * Math.sin(a + j),
        );
        const scale = ocean ? Math.max(0.001, Math.min(1, phase * 8, (1 - phase) * 8)) : 1;
        sizes.push(scale, ocean ? scale : 0.81 + 0.35 * Math.sin(a * 4), scale);
      }
      trailTracks.push(
        new T.VectorKeyframeTrack(guest.name + '.position', times, positions),
        new T.VectorKeyframeTrack(guest.name + '.scale', times, sizes),
      );
    }
    trailLife.push({ nest, y });
  }

  trails.curves.forEach((curve, branch) => {
    // Stagger the markers and leave open sightlines at the junctions.
    const marks = Math.floor(curve.getLength() / 2.8);
    for (let i = 1; i < marks; i++) {
      const t = i / marks,
        p = curve.getPointAt(t),
        dir = curve.getTangentAt(t);
      const side = i % 2 === 0 ? -1 : 1,
        offset = (trailWidth + range(0.38, 0.95)) * side;
      const x = p.x - dir.z * offset,
        z = p.z + dir.x * offset;
      if (trails.distance(x, z) < trailWidth + 0.15 || !withinHabitat(id, x, z)) continue;
      if (ocean) {
        if (i % 4 === 0) coral(x, -1.53, z, 0.78);
        else add(rock, '#92aa92', x, -1.52, z, 0.48, 0.35, 0.37, 0, t * 3);
      } else if (alpine) {
        add(rock, '#ada78e', x, groundAt(id, x, z) + 0.07, z, 0.29, 0.24, 0.23, 0, t * 5);
      } else {
        if (i % 3 === 0) reeds(x, -0.02, z, 0.73);
        else lily(x, z, range(0.35, 0.58));
        lily(x - dir.z * side * 0.72 + dir.x * 0.42, z + dir.x * side * 0.72 + dir.z * 0.42, 0.27);
      }
    }
    encounter(curve.getPointAt(branch === 0 ? 0.3 : 0.49), branch);
  });

  // Offset groups form a continuous reef, mountain shoulder or reed bank around the playable ellipse.
  const rimCount = Math.ceil((Math.PI * (w + h)) / 1.15);
  for (let i = 0; i < rimCount; i++) {
    const a = (i * 2 * Math.PI) / rimCount,
      rad = range(1.018, 1.055),
      x = w * rad * Math.cos(a),
      z = h * rad * Math.sin(a);
    const y = alpine ? groundAt(id, x, z) : ocean ? -1.56 : 0.03;
    const size = range(0.8, 1.65);
    add(
      rock,
      pick(
        alpine
          ? ['#879682', '#a1a79b', '#858f89']
          : ocean
            ? ['#568e89', '#598f94', '#7aab99']
            : ['#849666', '#89a36c', '#859279'],
      ),
      x,
      y + size * 0.25,
      z,
      size * 1.55,
      size * (ocean ? 1.05 : alpine ? 0.56 : 0.27),
      size * 0.94,
      0.1,
      a,
      0.13,
    );
    if (ocean) {
      if (i % 3 === 0) coral(x, y + size * 0.9, z, size * 1.32);
      else
        for (let j = 0; j < 5; j++)
          add(
            leaf,
            pick(['#548e60', '#54976a', '#82a766']),
            x + 0.24 * j,
            y + size * 0.77,
            z + 0.12 * j,
            0.16,
            range(0.7, 1.4),
            0.05,
            0.17 * j,
            a,
            j * 0.12 - 0.2,
          );
    } else if (alpine) {
      if (i % 3 === 0) pine(x * 1.16, y, z * 1.16, range(2.8, 5));
    } else {
      reeds(x, y + 0.19, z, range(0.8, 1.65));
      if (i % 2 === 0) lily(x * 0.86, z * 0.86, range(0.26, 0.52));
    }
  }
  if (alpine) {
    // Connected ridgelines have snow above a broken, altitude-dependent snowline.
    for (let ring = 0; ring < 2; ring++) {
      const geo = new T.BufferGeometry(),
        pos = [],
        cols = [];
      const count = 124,
        rings = 8,
        points = [];
      for (let j = 0; j <= count; j++) {
        const a = (2 * Math.PI * j) / count;
        const summit =
          3.8 +
          ring * 2.8 +
          3.4 * Math.abs(Math.sin(4 * a + 0.8 * ring)) ** 3 +
          3.2 * Math.abs(Math.cos(7 * a - ring)) ** 7 +
          1.1 * Math.cos(17 * a);
        const column = [];
        for (let l = 0; l <= rings; l++) {
          const t = l / rings,
            // Keep the solid mountain skirt behind even an outward-facing camera at the trail edge.
            offset = spec.orbit + 1 + ring * 5 + t * (5 + ring) + 0.9 * Math.cos(11 * a + t * 4);
          column.push(v((w + offset) * Math.cos(a), -1 + (summit + 1) * t, (h + offset) * Math.sin(a)));
        }
        points.push(column);
      }
      for (let j = 0; j < count; j++)
        for (let l = 0; l < rings; l++) {
          for (const [dj, dl] of [
            [0, 0],
            [0, 1],
            [1, 1],
            [0, 0],
            [1, 1],
            [1, 0],
          ]) {
            const p = points[j + dj][l + dl];
            pos.push(p.x, p.y, p.z);
            const snow = T.MathUtils.smoothstep(
              p.y + 0.7 * Math.cos(p.x * 1.2 + p.z * 0.9),
              4.6 + ring * 1.7,
              5.6 + ring * 1.7,
            );
            shade.set(ring ? '#859ca8' : '#788b87').lerp(new T.Color('#eff5ee'), snow);
            cols.push(shade.r, shade.g, shade.b);
          }
        }
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
      geo.computeVertexNormals();
      mesh(geo, mat, 'MountainRange' + ring);
    }
  }
  for (let i = 0; i < 135; i++) {
    const a = range(0, 6.284),
      r = range(0.16, 0.95),
      x = w * r * Math.cos(a),
      z = h * r * Math.sin(a);
    if (trails.distance(x, z) < trailWidth || !withinHabitat(id, x, z)) continue;
    if (alpine) {
      const y = groundAt(id, x, z);
      add(leaf, '#5f864b', x, y + 0.12, z, 0.06, 0.18, 0.032, 0.2, a, 0.23);
      if (i % 2 === 0) {
        const c = pick(['#d9c257', '#aa91c2', '#ede2ae']);
        for (let k = 0; k < 5; k++)
          add(
            leaf,
            c,
            x + 0.047 * Math.sin(k * 1.26),
            y + 0.27,
            z + 0.047 * Math.cos(k * 1.26),
            0.047,
            0.03,
            0.052,
          );
      }
    } else if (ocean) {
      if (i % 5 === 0) coral(x, -1.5, z, range(0.22, 0.54));
      else add(rock, '#8cb4a5', x, -1.57, z, 0.24, 0.13, 0.18, 0, a);
    } else if (r > 0.72 && i % 2 === 0) lily(x, z, range(0.19, 0.38));
  }
  if (!alpine) {
    for (let i = 0; i < 30; i++) {
      const a = i * 2.4,
        offset = range(4, 13),
        x = (w + offset) * Math.cos(a),
        z = (h + offset) * Math.sin(a);
      if (ocean) {
        add(rock, '#538e93', x, -1, z, range(2.3, 4.5), range(2.2, 5.3), range(2.2, 4.4), 0.2, a);
      } else {
        const H = range(3.2, 5.8);
        segment(v(x, 0, z), v(x + 0.25, H * 0.8, z), H * 0.09, '#766444');
        for (let j = 0; j < 5; j++) {
          const b = j * 2.4,
            dx = Math.cos(b) * H * 0.21,
            dz = Math.sin(b) * H * 0.21;
          add(
            rock,
            pick(['#6e9768', '#80a16d', '#668f61']),
            x + dx,
            H * 0.86 + (j % 2) * 0.38,
            z + dz,
            H * 0.38,
            H * 0.27,
            H * 0.35,
            0.12,
            b,
          );
        }
      }
    }
  }
  for (const [key, parts] of batches) {
    const geo = mergeVertices(mergeGeometries(parts));
    mesh(geo, mat, 'Scenery' + key.replaceAll('-', 'm').replace(',', '_'));
    for (const p of parts) p.dispose();
  }
  const tracks = trailTracks;
  const wakes = [];
  if (id === 'alligator') {
    const ring = new T.RingGeometry(0.94, 1, 56).rotateX(-Math.PI / 2);
    const ripple = new T.MeshBasicMaterial({
      color: '#b7debc',
      transparent: true,
      opacity: 0.39,
      depthWrite: false,
      side: T.DoubleSide,
    });
    for (let j = 0; j < 3; j++) {
      const m = mesh(ring, ripple, 'Wake' + j);
      m.position.y = -3;
      wakes.push({ mesh: m, born: -10 });
    }
  }
  if (ocean) {
    for (let j = 0; j < 12; j++) {
      const c = new T.MeshBasicMaterial({
        color: '#bfe7df',
        transparent: true,
        opacity: 0.55,
      });
      const bubble = mesh(new T.SphereGeometry(range(0.024, 0.065), 8, 6), c, 'Bubble' + j);
      const x = Math.cos(j * 1.7) * w * 0.55,
        z = Math.sin(j * 1.7) * h * 0.6,
        phase = j % 4;
      const times = [],
        coords = [],
        scales = [];
      for (let f = 0; f <= 32; f++) {
        const t = ((f + phase * 8) % 32) / 32;
        times.push(f * 0.4);
        coords.push(x + 0.12 * Math.sin(t * 9 + j), -1.4 + t * 4.5, z + 0.1 * Math.cos(t * 8));
        const a = Math.min(1, t * 12, (1 - t) * 10);
        scales.push(a, a, a);
      }
      tracks.push(
        new T.VectorKeyframeTrack(bubble.name + '.position', times, coords),
        new T.VectorKeyframeTrack(bubble.name + '.scale', times, scales),
      );
    }
  }
  // Each school or flock moves as a group around a closed orbit.
  for (let i = 0; i < 3; i++) {
    const pieces = [];
    for (let j = 0; j < (ocean ? 5 : 3); j++) {
      const x = (j % 3) * 0.52,
        y = (j % 2) * 0.21,
        z = Math.floor(j / 2) * 0.54;
      if (ocean) {
        const c = ['#f5bd58', '#8bd6e1', '#f9ad80'][i];
        part(pieces, leaf, c, x, y, z, 0.22, 0.09, 0.06);
        part(pieces, cone, c, x - 0.23, y, z, 0.094, 0.14, 0.04, -Math.PI / 2);
        part(pieces, sphere, '#264e56', x + 0.13, y + 0.025, z + 0.048, 0.022, 0.022, 0.018);
      } else {
        const c = alpine ? '#435761' : '#db9f55';
        part(pieces, leaf, c, x, y, z, 0.13, 0.035, 0.034);
        for (const side of [-1, 1])
          part(
            pieces,
            leaf,
            alpine ? '#435761' : '#bedbd7',
            x - 0.03,
            y + 0.045,
            z + side * 0.11,
            0.065,
            0.025,
            0.17,
            side * 0.25,
          );
      }
    }
    const animal = mesh(mergeVertices(mergeGeometries(pieces)), mat, 'Visitors' + i);
    const times = [],
      positions = [],
      quats = [];
    for (let j = 0; j <= 32; j++) {
      const phase = (j * Math.PI) / 16 + i * 1.9,
        distance = alpine ? 3.2 : 1.75;
      const x = Math.cos(i * 2.1) * w * 0.55 + Math.cos(phase) * distance;
      const z = Math.sin(i * 2.1) * h * 0.6 + Math.sin(phase) * distance;
      times.push(j * 0.4);
      positions.push(x, (alpine ? 4.4 : ocean ? 0.6 : 0.65) + i * 0.27 + Math.sin(phase * 2) * 0.22, z);
      const q = new T.Quaternion().setFromAxisAngle(v(0, 1, 0), -phase - Math.PI / 2);
      quats.push(q.x, q.y, q.z, q.w);
    }
    tracks.push(
      new T.VectorKeyframeTrack(animal.name + '.position', times, positions),
      new T.QuaternionKeyframeTrack(animal.name + '.quaternion', times, quats),
    );
    for (const g of pieces) g.dispose();
  }
  const clip = new T.AnimationClip('Current', -1, tracks);
  const mixer = new T.AnimationMixer(root);
  mixer.clipAction(clip).play();
  let lastWake = -1,
    slot = 0;
  return {
    root,
    clip,
    update(time, position, moving) {
      mixer.setTime(time);
      for (const { nest, y } of trailLife) {
        const distance = Math.hypot(position.x - nest.position.x, position.z - nest.position.z);
        nest.position.y = y + 1.35 * (1 - T.MathUtils.smoothstep(distance, 0.9, 4));
      }
      if (wakes.length && moving && time - lastWake > 0.5) {
        const wake = wakes[slot];
        slot = (slot + 1) % wakes.length;
        lastWake = time;
        wake.born = time;
        wake.mesh.position.set(position.x, 0.013, position.z);
      }
      for (const wake of wakes) {
        const age = time - wake.born;
        wake.mesh.visible = age < 1.3;
        wake.mesh.scale.setScalar(0.4 + age * 0.5);
      }
    },
  };
}
