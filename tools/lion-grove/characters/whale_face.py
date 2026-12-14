"""Resculpt the reef mascot forward of its cheeks, keeping the original flippers and swim rig."""

from math import pi, tau
from tempfile import TemporaryDirectory

import bmesh
import bpy
import numpy as np

from alligator_face import blend, hash_cell, smooth, texture

# Axial section just behind the eyes. The plane also grazes a flipper; retain
# that separate piece by following only the connected faces of the old snout.
CUT_Y, CUT_Z, SLOPE = -0.84, 0.95, 0.57


def open_cheeks(obj):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.00001)
    cut = bmesh.ops.bisect_plane(
        bm,
        geom=bm.verts[:] + bm.edges[:] + bm.faces[:],
        plane_co=(0, CUT_Y, CUT_Z),
        plane_no=(0, -1, SLOPE),
        dist=0.00001,
    )
    border = {edge for edge in cut["geom_cut"] if isinstance(edge, bmesh.types.BMEdge)}

    def forward(face):
        p = face.calc_center_median()
        return -p.y + SLOPE * p.z

    stack = [max(bm.faces, key=forward)]
    old = set(stack)
    while stack:
        face = stack.pop()
        for edge in face.edges:
            if edge in border:
                continue
            for other in edge.link_faces:
                if other not in old:
                    stack.append(other)
                    old.add(other)
    rim = {v for e in border if any(f in old for f in e.link_faces) for v in e.verts}
    image = next(
        n.image for n in obj.data.materials[0].node_tree.nodes if n.type == "TEX_IMAGE"
    )
    w, h = image.size
    pixels = np.empty(w * h * 4, dtype="f")
    image.pixels.foreach_get(pixels)
    pixels = pixels.reshape(h, w, 4)
    uv_layer = bm.loops.layers.uv.active
    points, colors, skin = [], [], []
    weights = bm.verts.layers.deform.active
    for v in rim:
        uv = next(loop for loop in v.link_loops if loop.face not in old)[uv_layer].uv
        points.append(tuple(v.co))
        colors.append(pixels[int(uv.y * h) % h, int(uv.x * w) % w, :3])
        skin.append([v[weights].get(i, 0) for i in range(len(obj.vertex_groups))])
    bmesh.ops.delete(bm, geom=list(old), context="FACES")
    bm.to_mesh(obj.data)
    bm.free()
    p = np.array(points)
    center = (p.min(0) + p.max(0)) / 2
    scale = np.ptp(p, axis=0) / 2
    angle = np.arctan2(
        (p[:, 2] - center[2]) / scale[2], (p[:, 0] - center[0]) / scale[0]
    )
    order = angle.argsort()
    return (
        center,
        angle[order],
        p[order],
        np.array(colors)[order],
        np.array(skin)[order],
    )


def sculpt(obj, rig):
    center, angles, rim, rim_color, rim_weights = open_cheeks(obj)
    head_group = obj.vertex_groups["Head"].index

    def interpolate(angle, values):
        return np.stack(
            [np.interp(angle, angles, channel, period=tau) for channel in values.T],
            axis=-1,
        )

    # Fair the broad forehead independently of the irregular reconstructed
    # section. Return exactly to the original contour at the join.
    circle = np.linspace(-pi, pi, 512, endpoint=False)

    def fair(values, radius):
        sampled = interpolate(circle, values)
        kernel = np.arange(-radius, radius + 1)
        coeff = np.exp(-0.5 * (kernel / (radius * 0.42)) ** 2)
        return sum(
            np.roll(sampled, int(k), axis=0) * w
            for k, w in zip(kernel, coeff / coeff.sum())
        )

    fair_rim = fair(rim, 45)
    fair_color = fair(rim_color, 15)

    def on_circle(angle, values):
        return np.stack(
            [np.interp(angle, circle, ch, period=tau) for ch in values.T], axis=-1
        )

    # Longitude runs cheek to cheek and latitude runs from chin to crown. Both
    # lips share the skull's coordinates and close into one seam at the cheeks.
    def coordinates(u, v):
        lon, lat = (u - 0.5) * pi, (v - 0.5) * pi
        x, z = np.sin(lon) * np.cos(lat), np.sin(lat)
        return (
            np.arctan2(z, x),
            np.hypot(x, z),
            np.maximum(0, np.cos(lat) * np.cos(lon)),
        )

    mouth_lat = 0.436

    def tubercles(u, v):
        # Small rounded rostral bumps from the mascot artwork, in two loose
        # rows between the brows. Pigment and contour use the same landmarks.
        bumps = np.zeros_like(u)
        for cx, cz, rx, rz in [
            (0.5, 0.534, 0.012, 0.014),
            (0.481, 0.60, 0.014, 0.017),
            (0.535, 0.626, 0.013, 0.016),
            (0.51, 0.695, 0.020, 0.022),
            (0.455, 0.72, 0.015, 0.019),
            (0.547, 0.772, 0.018, 0.023),
            (0.492, 0.81, 0.016, 0.020),
        ]:
            bumps += np.exp(-(((u - cx) / rx) ** 2 + ((v - cz) / rz) ** 2) * 1.4)
        return bumps

    def shell(u, v, upper):
        angle, radius, front = coordinates(u, v)
        contour = blend(
            interpolate(angle, rim), on_circle(angle, fair_rim), smooth(front / 0.38)
        )
        point = center + (contour - center) * radius[..., None]
        point[..., 1] -= 0.78 * front
        point[..., 2] += 0.205 * front + 0.115 * front * np.sin(pi * v) ** 0.5 * smooth(
            (v - 0.46) / 0.33
        )
        smile = np.cos((u - 0.5) * pi).clip(0, 1)
        band = np.exp(-(((v - mouth_lat) / 0.15) ** 2))
        point[..., 2] += band * (
            (0.014 if upper else -0.146) * smooth((smile - 0.29) / 0.71) ** 1.25
            - 0.030 * smile**3
            + 0.082 * np.exp(-(((smile - 0.65) / 0.20) ** 2)) * smile
        )
        if upper:
            bump = tubercles(u, v)
            point[..., 1] -= 0.024 * bump
            point[..., 2] += 0.017 * bump
        return point

    def normal(u, v, upper=True):
        eps = 0.0001
        du = shell(u + eps, v, upper) - shell(u - eps, v, upper)
        dv = shell(u, v + eps, upper) - shell(u, v - eps, upper)
        n = np.cross(du, dv)
        return n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 0.000001)

    def pigment(u, v, upper):
        angle, _, front = coordinates(u, v)
        lon = (u - 0.5) * pi
        # A blue mantle, pale jaw and fine ventral grooves follow the lip edge.
        blue = blend(
            np.array([0.215, 0.477, 0.72]),
            np.array([0.08, 0.245, 0.50]),
            smooth((v - 0.43) / 0.55),
        )
        cream = blend(
            np.array([0.81, 0.815, 0.755]),
            np.array([0.98, 0.923, 0.80]),
            smooth((v - 0.06) / 0.40),
        )
        phase = (lon + 0.11 * np.sin(2 * lon) * (mouth_lat - v)) * 14
        groove = (
            np.exp(-((np.sin(phase) / 0.12) ** 2))
            * smooth((mouth_lat - v - 0.015) / 0.10)
            * smooth(v / 0.23)
        )
        cream *= (1 - 0.19 * groove)[..., None]
        line = mouth_lat + 0.037 + 0.012 * np.cos(lon * 2)
        color = blend(cream, blue, smooth((v - line) / 0.026)) if upper else cream
        # Watercolor-like flecks beneath the mantle and little pearl spots near the cheeks.
        i, j = np.floor(u * 53), np.floor(v * 27)
        dx = u * 53 - i - 0.25 - 0.46 * hash_cell(i, j, 2)
        dy = v * 27 - j - 0.25 - 0.46 * hash_cell(i, j, 4)
        spot = smooth((0.20 - np.hypot(dx, dy)) / 0.13) * hash_cell(i, j, 5)
        intensity = (
            0.16 + 0.66 * np.exp(-(((v - line - 0.085) / 0.057) ** 2))
        ) * smooth((v - line) / 0.035)
        color = blend(color, np.array([0.76, 0.86, 0.94]), spot * intensity)
        if upper:
            bump = tubercles(u, v)
            color *= (1 - 0.21 * np.exp(-(((bump - 0.45) / 0.22) ** 2)) + 0.17 * bump)[
                ..., None
            ]
        grain = hash_cell(np.floor(u * 830), np.floor(v * 620))
        color *= (
            0.989 + 0.021 * grain + 0.014 * np.sin(u * 44 + v * 25) * np.cos(v * 36)
        )[..., None]
        edge = blend(
            interpolate(angle, rim_color),
            on_circle(angle, fair_color),
            smooth(front / 0.13),
        )
        return blend(edge, color, smooth(front / 0.38))

    vertices, faces, uv_coords, material_ids, weights = [], [], [], [], []

    def patch(point, u, v, material, uv=None, skin=None, reverse=False):
        start = len(vertices)
        shape = u.shape
        pos = point(u, v)
        vertices.extend(pos.reshape(-1, 3))
        tex = np.stack((u, v), -1) if uv is None else uv(u, v)
        uv_coords.extend(tex.reshape(-1, 2))
        if skin is None:
            sw = np.zeros((*shape, len(obj.vertex_groups)))
            sw[..., head_group] = 1
        else:
            sw = skin(u, v)
        weights.extend(sw.reshape(-1, len(obj.vertex_groups)))
        grid = np.arange(u.size).reshape(shape) + start
        quads = np.stack(
            (grid[:-1, :-1], grid[:-1, 1:], grid[1:, 1:], grid[1:, :-1]), -1
        ).reshape(-1, 4)
        faces.extend(quads[:, ::-1] if reverse else quads)
        material_ids.extend([material] * len(quads))
        return grid

    def skull_weights(u, v):
        angle, _, front = coordinates(u, v)
        skin = interpolate(angle, rim_weights)
        t = smooth(front / 0.37)
        skin *= (1 - t)[..., None]
        skin[..., head_group] += t
        return skin

    # Include the cut vertices' exact latitudes on both edges to seal the new
    # surface to the old whale even during the transition between swim clips.
    rim_v = 0.5 + np.arcsin(np.sin(angles)) / pi

    def grid(cols, rows):
        return np.meshgrid(np.linspace(0, 1, cols + 1), np.linspace(0, 1, rows + 1))

    for upper, low, high, mat in [(False, 0, mouth_lat, 1), (True, mouth_lat, 1, 0)]:
        parallels = np.linspace(low, high, 36)
        columns = np.linspace(0, 1, 73)
        u, v = np.meshgrid(columns[1:-1], parallels)
        core = patch(lambda u, v: shell(u, v, upper), u, v, mat, skin=skull_weights)
        # Only the outermost strip needs all the reconstructed rim vertices.
        # Triangulate that strip without carrying short, irregular rings across the face.
        for side, side_index in [(0, 0), (1, -1)]:
            on_side = (np.cos(angles) > 0) == bool(side)
            samples = np.unique(
                np.r_[parallels, rim_v[on_side & (rim_v > low) & (rim_v < high)]]
            )
            us = np.full_like(samples, side)
            edge = np.arange(len(samples)) + len(vertices)
            vertices.extend(shell(us, samples, upper))
            uv_coords.extend(np.stack((us, samples), axis=-1))
            weights.extend(skull_weights(us, samples))
            for row, (a, b) in enumerate(zip(parallels, parallels[1:])):
                shore = edge[(samples >= a) & (samples <= b)]
                lower, higher = core[row : row + 2, side_index]
                triangles = [
                    (lower, top, bottom) for bottom, top in zip(shore, shore[1:])
                ]
                triangles.append((lower, higher, shore[-1]))
                faces.extend(t[::-1] if side else t for t in triangles)
                material_ids.extend([mat] * len(triangles))

    def inside(u, v):
        row = np.full_like(u, mouth_lat)
        bottom, top = shell(u, row, False), shell(u, row, True)
        point = blend(bottom, top, v)
        arch = np.sin(pi * u) ** 1.6
        point[..., 1] += (
            0.145 * np.sin(pi * v)
            - 0.113 * np.exp(-(((v - 0.27) / 0.19) ** 2)) * np.sin(pi * v)
        ) * arch
        return point

    def mouth_color(u, v):
        tongue = np.exp(-(((u - 0.5) / 0.29) ** 4) - ((v - 0.27) / 0.22) ** 2)
        lip = np.exp(-((v / 0.09) ** 2))
        c = blend(np.array([0.27, 0.073, 0.11]), np.array([0.94, 0.52, 0.50]), tongue)
        return blend(c, np.array([0.61, 0.274, 0.28]), lip * 0.65)

    u, v = grid(72, 16)
    patch(
        inside, u, v, 2, skin=lambda u, v: skull_weights(u, np.full_like(v, mouth_lat))
    )

    def eye_color(u, v):
        x, z = 2 * u - 1, 2 * v - 1
        radius = np.hypot((x + 0.075) / 0.82, (z + 0.06) / 0.86)
        phi = np.arctan2(z + 0.06, x + 0.075)
        c = blend(
            np.array([1, 0.97, 0.888]),
            np.array([0.047, 0.083, 0.14]),
            smooth((1.02 - radius) / 0.055),
        )
        iris = blend(
            np.array([0.19, 0.61, 0.84]),
            np.array([0.062, 0.245, 0.425]),
            smooth((z + 0.5) / 1.08),
        )
        iris *= (1 + 0.068 * np.sin(51 * phi) * np.cos(radius * 4))[..., None]
        c = blend(c, iris, smooth((0.927 - radius) / 0.044))
        c = blend(c, np.array([0.018, 0.032, 0.065]), smooth((0.731 - radius) / 0.028))
        for cx, cz, r in [(-0.245, 0.32, 0.145), (0.16, -0.22, 0.049)]:
            c = blend(
                c,
                np.array([1, 0.997, 0.973]),
                smooth((r - np.hypot(x - cx, z - cz)) / 0.018),
            )
        return c

    for sign in (-1, 1):

        def eye_coords(a, r):
            dx, dz = np.cos(tau * a) * r, np.sin(tau * a) * r
            return 0.5 + sign * (0.185 + 0.085 * dx), 0.600 + 0.117 * dz - 0.005 * dx

        def eye_point(a, r):
            u, v = eye_coords(a, r)
            return (
                shell(u, v, True)
                + normal(u, v) * (0.010 + 0.033 * (1 - r * r))[..., None]
            )

        def eye_uv(a, r):
            return np.stack(
                (0.5 + 0.50 * r * np.cos(tau * a), 0.5 + 0.50 * r * np.sin(tau * a)), -1
            )

        a, r = grid(64, 14)
        patch(eye_point, a, r, 3, eye_uv, reverse=sign > 0)

        def eyelid(a, t):
            top = 0.5 + 0.5 * np.sin(tau * a)
            u, v = eye_coords(a, 0.965 + t * (0.22 + 0.17 * top))
            depth = 0.012 * (1 - t) + (0.012 + 0.012 * top) * np.sin(pi * t) - 0.004 * t
            return shell(u, v, True) + normal(u, v) * depth[..., None]

        a, t = grid(64, 9)
        patch(eyelid, a, t, 4, reverse=sign > 0)

        def brow(u, v):
            # A tapered blue ridge arches above each eye, seated in the mantle.
            x = 2 * u - 1
            su = 0.5 + sign * (0.181 + 0.071 * x)
            sv = (
                0.730
                + 0.020 * (1 - x * x)
                - 0.007 * x
                + (v - 0.5) * 0.041 * np.sin(pi * u)
            )
            h = -0.002 + 0.026 * np.sin(pi * u) * np.sin(pi * v)
            return shell(su, sv, True) + normal(su, sv) * h[..., None]

        u, v = grid(42, 9)
        patch(brow, u, v, 5, reverse=sign < 0)

    def lid_color(a, t):
        top = 0.5 + 0.5 * np.sin(tau * a)
        c = blend(np.array([0.23, 0.48, 0.66]), np.array([0.112, 0.30, 0.55]), top)
        return blend(np.array([0.033, 0.098, 0.173]), c, smooth(t / 0.50))

    with TemporaryDirectory() as tmp:
        mats = [
            texture(
                "Reef blue mantle",
                1024,
                768,
                lambda u, v: pigment(u, v, True),
                tmp,
                0.47,
            ),
            texture(
                "Ivory ventral pleats",
                768,
                512,
                lambda u, v: pigment(u, v, False),
                tmp,
                0.58,
            ),
            texture("Smile and tongue", 512, 128, mouth_color, tmp, 0.59),
            texture("Blue whale iris", 384, 384, eye_color, tmp, 0.25),
            texture("Blue eyelids", 256, 96, lid_color, tmp, 0.48),
            texture(
                "Brow ridge",
                64,
                64,
                lambda u, v: blend(
                    np.array([0.10, 0.28, 0.49]),
                    np.array([0.035, 0.10, 0.22]),
                    np.sin(pi * u) * np.sin(pi * v),
                ),
                tmp,
                0.52,
            ),
        ]
    mesh = bpy.data.meshes.new("Whale facial surfaces")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    face = bpy.data.objects.new("Reef whale face", mesh)
    bpy.context.collection.objects.link(face)
    for mat in mats:
        mesh.materials.append(mat)
    mesh.polygons.foreach_set("material_index", material_ids)
    mesh.polygons.foreach_set("use_smooth", [True] * len(faces))
    uv_layer = mesh.uv_layers.new(name="Face")
    loops = np.array([loop.vertex_index for loop in mesh.loops])
    uv_layer.data.foreach_set("uv", np.array(uv_coords, dtype="f")[loops].ravel())
    weights = np.asarray(weights)
    for idx, group in enumerate(obj.vertex_groups):
        dest = face.vertex_groups.new(name=group.name)
        for i in np.flatnonzero(weights[:, idx] > 0.00001):
            dest.add([int(i)], float(weights[i][idx]), "REPLACE")
    # Join duplicated UV seams, discard degenerate pole quads and orient every
    # open sheet towards the water. glTF exports one-sided face materials.
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.000009)
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    face.parent = rig
    face.modifiers.new("Swim skeleton", "ARMATURE").object = rig
    return face
