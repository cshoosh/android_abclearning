"""Sculpt the pond mascot's face on the original skinned body in Blender."""

from math import pi, tau
from pathlib import Path
from tempfile import TemporaryDirectory

import bmesh
import bpy
import numpy as np
from mathutils import Vector


def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def blend(a, b, weight):
    return a + (b - a) * weight[..., None]


def hash_cell(i, j, seed=0):
    return np.mod(np.sin(i * 127.1 + j * 311.7 + seed) * 43758.5453, 1)


def scales(u, v):
    """Soft convex scutes with narrow irregular grooves and flecks in the hide."""
    i, j = np.floor(u), np.floor(v)
    nearest = np.full(u.shape, 12.0)
    second = nearest.copy()
    tone = np.zeros_like(u)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            a, b = i + dx, j + dy
            x = a + 0.18 + 0.64 * hash_cell(a, b)
            y = b + 0.18 + 0.64 * hash_cell(a, b, 5)
            dist = (x - u) ** 2 + (y - v) ** 2
            tone = np.where(dist < nearest, hash_cell(a, b, 2), tone)
            second = np.minimum(second, np.maximum(nearest, dist))
            nearest = np.minimum(nearest, dist)
    edge = smooth((np.sqrt(second) - np.sqrt(nearest)) / 0.21)
    return 0.78 + 0.15 * edge + 0.21 * (tone - 0.5) + 0.082 * np.cos(nearest * 4.6)


def texture(name, width, height, paint, directory, roughness=0.65, relief=None):
    y, x = np.indices((height, width), dtype=float)
    u, v = (x + 0.5) / width, (y + 0.5) / height
    rgb = paint(u, v)
    rgba = np.ones((height, width, 4), dtype="f")
    rgba[:, :, :3] = np.clip(rgb, 0, 1)
    img = bpy.data.images.new(name, width=width, height=height, alpha=False)
    img.pixels.foreach_set(rgba.ravel())
    img.filepath_raw = str(Path(directory) / (name + ".jpg"))
    img.file_format = "JPEG"
    img.save()
    tex = bpy.data.images.load(img.filepath_raw)
    tex.pack()
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    image = nodes.new("ShaderNodeTexImage")
    image.image = tex
    shader = nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Specular IOR Level"].default_value = 0.32
    mat.node_tree.links.new(image.outputs["Color"], shader.inputs["Base Color"])
    if relief is not None:
        height_field = relief(u, v)
        dy, dx = np.gradient(height_field)
        normal = np.stack((-dx * width, -dy * height, np.ones_like(dx)), axis=-1)
        normal /= np.linalg.norm(normal, axis=-1, keepdims=True)
        data = bpy.data.images.new(
            name + " relief", width=width, height=height, alpha=False, is_data=True
        )
        rgba[:, :, :3] = normal * 0.5 + 0.5
        data.pixels.foreach_set(rgba.ravel())
        data.filepath_raw = str(Path(directory) / (name + "-normal.png"))
        data.file_format = "PNG"
        data.save()
        bitmap = bpy.data.images.load(data.filepath_raw)
        bitmap.colorspace_settings.name = "Non-Color"
        bitmap.pack()
        source = nodes.new("ShaderNodeTexImage")
        source.image = bitmap
        normal_map = nodes.new("ShaderNodeNormalMap")
        mat.node_tree.links.new(source.outputs["Color"], normal_map.inputs["Color"])
        mat.node_tree.links.new(normal_map.outputs["Normal"], shader.inputs["Normal"])
    return mat


# Increasing lengthwise sections (tip to nape), giving y, half-width, bottom and top.
SKULL = np.array(
    [
        [-1.918, 0, 1.035, 1.035],
        [-1.905, 0.125, 1.008, 1.081],
        [-1.865, 0.238, 0.991, 1.125],
        [-1.783, 0.310, 0.975, 1.145],
        [-1.657, 0.314, 0.959, 1.145],
        [-1.49, 0.293, 0.942, 1.156],
        [-1.335, 0.323, 0.953, 1.221],
        [-1.23, 0.379, 0.993, 1.307],
        [-1.09, 0.416, 1.002, 1.369],
        [-0.958, 0.419, 0.929, 1.366],
        [-0.82, 0.362, 0.881, 1.288],
        [-0.69, 0.276, 0.876, 1.21],
        [-0.61, 0.145, 0.925, 1.128],
        [-0.585, 0, 1.022, 1.022],
    ]
)
JAW = np.array(
    [
        [-1.884, 0, 0.878, 0.878],
        [-1.875, 0.095, 0.852, 0.912],
        [-1.830, 0.210, 0.831, 0.925],
        [-1.745, 0.276, 0.804, 0.907],
        [-1.58, 0.294, 0.793, 0.890],
        [-1.42, 0.309, 0.792, 0.896],
        [-1.30, 0.343, 0.801, 0.913],
        [-1.17, 0.373, 0.841, 1.008],
        [-1.03, 0.384, 0.862, 1.070],
        [-0.88, 0.354, 0.838, 1.032],
        [-0.74, 0.251, 0.856, 1.041],
        [-0.65, 0.097, 0.901, 1.008],
        [-0.637, 0, 0.949, 0.949],
    ]
)


def section(table, t):
    pos = np.clip(t, 0, 1) * (len(table) - 1)
    i = np.minimum(pos.astype(int), len(table) - 2)
    f = (pos - i)[..., None]
    a, b = table[i], table[i + 1]
    m = (b - table[np.maximum(0, i - 1)]) * 0.5
    n = (table[np.minimum(len(table) - 1, i + 2)] - a) * 0.5
    return np.moveaxis(
        a + f * (m + f * (3 * (b - a) - 2 * m - n + f * (2 * (a - b) + m + n))), -1, 0
    )


def nostrils(x, y):
    dx = np.abs(x) - 0.164
    dy = y + 1.797 - 0.27 * dx
    return (dx / 0.043) ** 2 + (dy / 0.054) ** 2


def shield_pattern(x, y):
    result = np.zeros_like(x)
    for row in range(7):
        for side in (-1, 1):
            cy = -1.455 + row * 0.115
            cx = side * (0.052 + 0.009 * row)
            d = ((x - cx) / (0.048 + 0.004 * row)) ** 4 + ((y - cy) / 0.051) ** 4
            result = np.maximum(result, np.exp(-1.1 * d))
    return result


def jaw_surface(u, t, upper):
    a = (u - 0.5) * tau
    y, w, low, high = section(SKULL if upper else JAW, t)
    sx, cz = np.sin(a), np.cos(a)
    x = w * np.sign(sx) * abs(sx) ** 0.88
    z = low + (high - low) * (0.5 + 0.5 * np.sign(cz) * abs(cz) ** 0.72)
    if upper:
        top = smooth(cz / 0.64)
        d = nostrils(x, y)
        z += top * 0.025 * shield_pattern(x, y)
        z += top * (
            0.044 * np.exp(-(((d - 0.95) / 1.65) ** 2)) - 0.044 * np.exp(-d * 2)
        )
        z += (
            0.012
            * np.cos(36 * (y + 1.8))
            * smooth((-y - 1.26) / 0.16)
            * smooth((-cz - 0.04) / 0.49)
            * smooth(w / 0.24)
        )
    # The corners rise into the cheeks to form the mascot's smile.
    z += 0.031 * np.exp(-(((y + 1.22) / 0.22) ** 2)) * np.abs(sx) ** 3
    return x, y, z


def face_paint(u, t, upper):
    x, y, z = jaw_surface(u, t, upper)
    a = (u - 0.5) * tau
    c = np.cos(a)
    rng = hash_cell(np.floor(x * 530), np.floor(y * 530))
    if upper:
        # Dorsal olive darkens across the bridge and lightens towards the lip.
        olive = blend(
            np.array([0.59, 0.621, 0.115]),
            np.array([0.225, 0.294, 0.179]),
            smooth((c - 0.21) / 0.88) * (0.58 + 0.36 * smooth((y + 1.68) / 0.4)),
        )
        mottled = scales(u * 71 + np.sin(t * 9) * 0.52, t * 32)
        flecks = 0.057 * (rng - 0.5) + 0.042 * np.sin(y * 27 + x * 5) * np.cos(x * 17)
        color = olive * (mottled + flecks)[..., None]
        # Larger domed shields run from between the eyes onto the nape.
        shield = shield_pattern(x, y)
        color = blend(
            color,
            np.array([0.269, 0.330, 0.188]) * (0.85 + 0.32 * shield)[..., None],
            shield * 0.87,
        )
        color += 0.044 * np.exp(-(((shield - 0.42) / 0.13) ** 2))[..., None]
        lip = np.array([0.906, 0.771, 0.307]) * (0.97 + 0.04 * rng[..., None])
        color = blend(color, lip, smooth((0.35 - c) / 0.62))
        # Gold on the rounded leading lip meets the speckled top of the nose.
        color = blend(lip * 0.95, color, smooth(t / 0.135))
        color = blend(
            color,
            np.array([0.44, 0.19, 0.16]),
            smooth((-c - 0.83) / 0.16) * smooth(t / 0.22),
        )
        d = nostrils(x, y)
        dorsal = smooth(c / 0.54)
        color = blend(
            color,
            np.array([0.65, 0.62, 0.259]),
            np.exp(-(((d - 1.22) / 0.59) ** 2)) * dorsal * 0.8,
        )
        return blend(
            color, np.array([0.114, 0.115, 0.055]), smooth((1.00 - d) / 0.44) * dorsal
        )
    cream = blend(
        np.array([0.963, 0.806, 0.488]),
        np.array([0.820, 0.660, 0.374]),
        0.42 * smooth(-c),
    )
    cream = (
        cream * (0.95 + 0.07 * scales(u * 45, t * 25) + 0.018 * (rng - 0.5))[..., None]
    )
    return blend(
        cream,
        np.array([0.593, 0.257, 0.218]),
        smooth((c - 0.74) / 0.25) * smooth(t / 0.23),
    )


def eye_paint(u, v):
    x = (u - 0.5) * 2
    y = (v - 0.5) * 2
    radius = np.sqrt(((x + 0.14) / 0.72) ** 2 + ((y + 0.06) / 0.81) ** 2)
    phi = np.arctan2(y + 0.06, x + 0.14)
    white = np.array([0.98, 0.953, 0.843]) + np.zeros((*u.shape, 3))
    color = blend(white, np.array([0.19, 0.124, 0.054]), smooth((1.03 - radius) / 0.06))
    amber = blend(
        np.array([0.97, 0.733, 0.264]),
        np.array([0.589, 0.356, 0.103]),
        smooth((y + 0.50) / 1.03),
    )
    amber *= (1 + 0.033 * np.sin(47 * phi) * np.cos(radius * 3))[..., None]
    color = blend(color, amber, smooth((0.95 - radius) / 0.10))
    color = blend(
        color, np.array([0.054, 0.040, 0.021]), smooth((0.684 - radius) / 0.048)
    )
    for cx, cy, r in [(-0.28, 0.31, 0.14), (0.13, -0.27, 0.039)]:
        glint = ((x - cx) / r) ** 2 + ((y - cy) / r) ** 2
        color = blend(color, np.array([1, 0.994, 0.948]), smooth((1 - glint) / 0.2))
    return color


def orbit_paint(u, t):
    angle = u * tau
    c = np.cos(angle)
    shade = blend(
        np.array([0.61, 0.587, 0.204]),
        np.array([0.397, 0.444, 0.177]),
        smooth((t - 0.19) / 0.53),
    )
    shade *= scales(u * 32, t * 5)[..., None]
    liner = np.array([0.205, 0.177, 0.061]) * (1 + 0.19 * c[..., None])
    color = blend(liner, shade, smooth(t / 0.21))
    crease = np.exp(-(((t - 0.51) / 0.061) ** 2)) * smooth((c - 0.15) / 0.8)
    return blend(color, np.array([0.251, 0.256, 0.092]), 0.67 * crease)


def recolor_throat(obj, directory):
    """Carry the belly plates into the neck and remove stray face pixels in the body bake."""
    mesh = obj.data
    image_node = next(
        node for node in mesh.materials[0].node_tree.nodes if node.type == "TEX_IMAGE"
    )
    image = image_node.image
    width, height = image.size
    pixels = np.empty(width * height * 4, dtype="f")
    image.pixels.foreach_get(pixels)
    pixels = pixels.reshape(height, width, 4)
    uv = (
        np.array([loop.uv for loop in mesh.uv_layers.active.data]) * [width, height]
        - 0.5
    )
    xyz = np.array([vertex.co for vertex in mesh.vertices])
    mesh.calc_loop_triangles()
    for tri in mesh.loop_triangles:
        p = xyz[list(tri.vertices)]
        level = p[:, 2] - 0.46 * p[:, 1]
        if level.max() < 0.84 or level.min() > 1.32 or p[:, 1].min() > -0.34:
            continue
        a, b, c = uv[list(tri.loops)]
        lo = np.maximum(0, np.floor(np.minimum(np.minimum(a, b), c) - 1).astype(int))
        hi = np.minimum(
            [width, height], np.ceil(np.maximum(np.maximum(a, b), c) + 2).astype(int)
        )
        if np.any(lo >= hi):
            continue
        y, x = np.mgrid[lo[1] : hi[1], lo[0] : hi[0]]
        dx = x - a[0]
        dy = y - a[1]
        ab = b - a
        ac = c - a
        det = ab[0] * ac[1] - ab[1] * ac[0]
        if abs(det) < 0.00001:
            continue
        wb = (dx * ac[1] - dy * ac[0]) / det
        wc = (dy * ab[0] - dx * ab[1]) / det
        wa = 1 - wb - wc
        # Half-texel bleed keeps the new tint smooth at UV island edges.
        bleed = 1.2 / abs(det)
        mask = (
            (wa >= -bleed * np.linalg.norm(c - b))
            & (wb >= -bleed * np.linalg.norm(ac))
            & (wc >= -bleed * np.linalg.norm(ab))
        )
        if not mask.any():
            continue
        px, py, pz = np.moveaxis(
            wa[..., None] * p[0] + wb[..., None] * p[1] + wc[..., None] * p[2], -1, 0
        )
        h = pz - 0.46 * py
        weight = smooth((h - 0.84) / 0.265) * smooth((-0.32 - py) / 0.18)
        angle = np.arctan2(py + 0.78, px + 0.08)
        belly = smooth((-0.10 - np.sin(angle)) / 0.75)
        band = np.exp(-((np.sin(21.5 * h + 0.28 * np.cos(angle * 2)) / 0.105) ** 2))
        plate = np.exp(-((np.sin(3.4 * angle + 0.20 * np.sin(h * 16)) / 0.10) ** 2))
        dark = scales(angle * 5.3, h * 18)
        back = (
            np.array([0.455, 0.471, 0.222])
            * (dark + 0.045 * np.cos(angle * 9))[..., None]
        )
        cream = (
            np.array([0.895, 0.744, 0.464])
            * (0.98 - 0.13 * band - 0.08 * plate)[..., None]
        )
        shade = blend(back, cream, belly)
        region = pixels[lo[1] : hi[1], lo[0] : hi[0], :3]
        region[mask] = blend(region, shade, weight)[mask]
    atlas = bpy.data.images.new(
        "Pond body coat", width=width, height=height, alpha=False
    )
    atlas.pixels.foreach_set(pixels.ravel())
    atlas.file_format = "JPEG"
    atlas.filepath_raw = str(Path(directory) / "pond-body.jpg")
    atlas.save()
    packed = bpy.data.images.load(atlas.filepath_raw)
    packed.pack()
    image_node.image = packed


def trim_neck(obj):
    # Keep the body's actual throat, painted belly plates, UVs and animation.
    # Ease its last few rings inside the new skull before cutting the old face.
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    normal = Vector((0, -0.46, 1))
    base, end = 1.04, 1.285
    bmesh.ops.bisect_plane(
        bm,
        geom=bm.verts[:] + bm.edges[:] + bm.faces[:],
        plane_co=(0, 0, end),
        plane_no=normal.normalized(),
        clear_outer=True,
        dist=0.00001,
    )
    deform = bm.verts.layers.deform.active
    head = obj.vertex_groups["Head"].index
    for vert in bm.verts:
        p = vert.co
        t = float(smooth((normal.dot(p) - base) / (end - base)))
        if t == 0:
            continue
        target = Vector(
            (
                -0.06 + 0.43 * (p.x + 0.09),
                -0.935 + 0.52 * (p.y + 0.79),
                1.063 + 0.08 * (p.y + 0.79),
            )
        )
        vert.co = p.lerp(target, t)
        w = vert[deform]
        for group, amount in list(w.items()):
            w[group] = amount * (1 - t)
        w[head] = w.get(head, 0) + t
    bm.normal_update()
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def sculpt(obj, rig):
    positions = []
    quads = []
    uvs = []
    material_ids = []

    def surface(fn, material, columns, rows, uv=None):
        vs, us = np.mgrid[0 : rows + 1, 0 : columns + 1]
        u, v = us / columns, vs / rows
        x, y, z = np.broadcast_arrays(*fn(u, v))
        # Three-quarter resting pose, about the centre of the existing neck.
        x, y = (
            -0.075 + 0.981 * x - 0.194 * (y + 0.79),
            -0.79 + 0.194 * x + 0.981 * (y + 0.79),
        )
        start = len(positions)
        positions.extend(zip(x.flat, y.flat, z.flat))
        a, b = uv(u, v) if uv else (u, v)
        uvs.extend(zip(a.flat, b.flat))
        for j in range(rows):
            for i in range(columns):
                k = start + j * (columns + 1) + i
                quads.append((k, k + 1, k + columns + 2, k + columns + 1))
        material_ids.extend([material] * (rows * columns))

    def bulb(center, radii, material):
        def point(u, v):
            a = (u - 0.5) * tau
            b = (v - 0.5) * pi
            return (
                center[0] + radii[0] * np.sin(a) * np.cos(b),
                center[1] - radii[1] * np.cos(a) * np.cos(b),
                center[2] + radii[2] * np.sin(b),
            )

        surface(point, material, 32, 16)

    with TemporaryDirectory() as files:
        recolor_throat(obj, files)
        trim_neck(obj)
        materials = [
            texture(
                "Pond olive scales",
                1024,
                512,
                lambda u, v: face_paint(u, v, True),
                files,
                0.55,
                lambda u, v: 0.008 * scales(u * 71 + np.sin(v * 9) * 0.52, v * 32),
            ),
            texture(
                "Honey lower jaw", 640, 384, lambda u, v: face_paint(u, v, False), files
            ),
            texture("Amber iris", 384, 384, eye_paint, files, 0.35),
            texture(
                "Scaled eyelids",
                512,
                192,
                orbit_paint,
                files,
                0.60,
                lambda u, v: 0.004 * scales(u * 32, v * 5),
            ),
        ]

        def plain(name, color, roughness):
            mat = bpy.data.materials.new(name)
            mat.use_nodes = True
            shader = mat.node_tree.nodes.get("Principled BSDF")
            shader.inputs["Base Color"].default_value = (*color, 1)
            shader.inputs["Roughness"].default_value = roughness
            return mat

        materials.extend(
            [
                plain("Mouth recess", (0.136, 0.023, 0.020), 0.84),
                plain("Soft tongue", (0.57, 0.135, 0.109), 0.66),
                plain("Warm ivory", (0.91, 0.771, 0.468), 0.51),
            ]
        )
        surface(lambda u, v: jaw_surface(u, v, True), 0, 100, 100)
        surface(lambda u, v: jaw_surface(u, v, False), 1, 76, 72)

        # The palate closes at the hinge and the tongue rests on the lower jaw.
        def lining(u, v):
            # Fold the two sides of the cheek inward towards the throat.
            # Its front edge recedes under the tongue and the upper palate.
            y = -1.57 + 0.58 * v
            w = 0.055 + 0.269 * smooth(v)
            a = (u - 0.5) * tau
            return w * np.sin(a), y, 0.928 + 0.088 * np.cos(a)

        surface(lining, 4, 48, 32)
        bulb((0, -1.550, 0.908), (0.192, 0.257, 0.051), 5)
        for side in (-1, 1):
            normal = np.array([side * 0.49, -0.817, 0.304])
            normal /= np.linalg.norm(normal)
            horizontal = np.array([-normal[1], normal[0], 0])
            horizontal /= np.linalg.norm(horizontal)
            vertical = np.cross(normal, horizontal)
            center = np.array([side * 0.264, -1.227, 1.302])

            def orbital(ex, ez, depth):
                return tuple(
                    center[i]
                    + horizontal[i] * ex * 0.125
                    + vertical[i] * ez * 0.130
                    + normal[i] * depth
                    for i in range(3)
                )

            def disk(u, r):
                return np.sin(tau * u) * r, np.cos(tau * u) * r

            def eye(u, r):
                x, z = disk(u, r)
                return orbital(x, z, 0.060 * (1 - r * r))

            def gaze(u, r):
                x, z = disk(u, r)
                return 0.5 + side * x * 0.5, 0.5 + z * 0.5

            surface(eye, 2, 52, 15, uv=gaze)

            def lid(u, t):
                cap = 0.5 + 0.5 * np.cos(u * tau)
                r = 0.958 + (0.35 + 0.33 * cap) * np.sin(pi * t) - 0.37 * t * t
                x, z = disk(u, r)
                depth = (
                    0.009
                    + 0.051 * np.sin(pi * t) * (0.36 + 0.64 * cap)
                    - 0.205 * t**1.46
                )
                px, py, pz = orbital(x, z, depth)
                return px, py, pz - 0.096 * t * t

            surface(lid, 3, 52, 17)
            # Friendly, irregular interlocking teeth, smaller at the corners.
            for y, length in [
                (-1.875, 0.046),
                (-1.813, 0.057),
                (-1.705, 0.073),
                (-1.545, 0.058),
                (-1.405, 0.049),
            ]:
                for upper in (True, False):
                    where = y if upper else y + 0.056
                    table = SKULL if upper else JAW
                    t = np.interp(where, table[:, 0], np.linspace(0, 1, len(table)))
                    _, w, bottom, top = section(table, t)
                    if upper:
                        base = bottom + 0.030
                        length_here = length + 0.005
                        radius = 0.026
                    else:
                        base = top - 0.012
                        length_here = length * 0.64
                        radius = 0.021

                    def tooth(u, v):
                        a = (-tau if upper else tau) * u
                        taper = np.maximum(0, 1 - v) ** 0.68
                        return (
                            side * (w * 0.81 - 0.009 * v) + radius * np.cos(a) * taper,
                            where + 0.012 * v * v + radius * 0.85 * np.sin(a) * taper,
                            base + (-1 if upper else 1) * length_here * v,
                        )

                    surface(tooth, 6, 12, 8)
        mesh = bpy.data.meshes.new("Alligator facial sculpt")
        mesh.from_pydata(positions, [], quads)
        mesh.update()
        face = bpy.data.objects.new("Alligator face", mesh)
        bpy.context.collection.objects.link(face)
        for m in materials:
            mesh.materials.append(m)
        mesh.polygons.foreach_set(
            "material_index", np.asarray(material_ids, dtype=np.int32)
        )
        for poly in mesh.polygons:
            poly.use_smooth = True
        coat = mesh.uv_layers.new(name="Coat")
        corners = np.array([l.vertex_index for l in mesh.loops])
        coat.data.foreach_set("uv", np.asarray(uvs, dtype="f")[corners].ravel())
        face.vertex_groups.new(name="Head").add(range(len(positions)), 1.0, "REPLACE")
        face.parent = rig
        face.modifiers.new("Head skeleton", "ARMATURE").object = rig
        return face
