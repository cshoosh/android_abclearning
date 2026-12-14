"""Build the ABC Friends yak and its idle/walk clips: blender -b -P yak.py."""

from pathlib import Path
from math import sin, cos, pi, tau, exp
from tempfile import TemporaryDirectory
import random
import bpy
import numpy as np
from mathutils import Vector

root = Path(__file__).resolve().parents[3]
dest = Path(globals().get("export_path", root / "tools/lion-grove/src/art/yak.glb"))
bpy.ops.wm.read_factory_settings(use_empty=True)
rng = random.Random(5109)
tmp = TemporaryDirectory()
image = bpy.data.images.load(str(root / "assets/animals/yak.png"))
w, h = image.size
pixels = np.empty(w * h * 4, dtype="f")
image.pixels.foreach_get(pixels)
pixels = pixels.reshape(h, w, 4)[::-1]
ys, xs = np.where(pixels[:, :, 3] > 0.23)
pixels = pixels[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1]
height, width = pixels.shape[:2]


def sample(x, y):
    ix = np.clip(x * width / 550, 0, width - 1).astype(int)
    iy = np.clip(y * height / 388, 0, height - 1).astype(int)
    return pixels[iy, ix]


def smooth(x):
    t = np.clip(x, 0, 1)
    return t * t * (3 - 2 * t)


def mirror(t):
    return 1 - np.abs(t % 2 - 1)


def fur(u, v):
    # Sample the direction of the painted guard hairs along the flank.
    x = 277 + 106 * mirror(
        2 * u + 0.16 * np.sin(tau * v) + 0.052 * np.sin(2 * tau * u + 3 * v)
    )
    y = 156 + 105 * mirror(
        1.64 * v + 0.12 * np.sin(tau * u) + 0.048 * np.cos(3 * tau * u + 2 * v)
    )
    return sample(x, y)[:, :, :3]


def coated_material(name, rgb):
    H, W = rgb.shape[:2]
    art = bpy.data.images.new(name, width=W, height=H, alpha=False)
    data = np.ones((H, W, 4), dtype="f")
    data[:, :, :3] = np.clip(rgb, 0, 1)
    art.pixels.foreach_set(data.ravel())
    art.file_format = "JPEG"
    art.filepath_raw = str(Path(tmp.name) / (name + ".jpg"))
    art.save()
    tex = bpy.data.images.load(art.filepath_raw)
    tex.pack()
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = 0.92
    shader.inputs["Specular IOR Level"].default_value = 0.18
    sampler = mat.node_tree.nodes.new("ShaderNodeTexImage")
    sampler.image = tex
    mat.node_tree.links.new(sampler.outputs["Color"], shader.inputs["Base Color"])
    mat.node_tree.links.new(sampler.outputs["Color"], shader.inputs["Emission Color"])
    shader.inputs["Emission Strength"].default_value = 0.16
    return mat


def grid(width, height):
    y, x = np.indices((height, width))
    return (x + 0.5) / width, (y + 0.5) / height


# The face closes the front of the same surface that forms the neck and body.
# Positions are in head space. Positive relief projects towards the nose.
head_at = Vector((0, -0.94, 1.36))
head_turn = 0.32
head_lift = -0.08
skull_width, skull_height, skull_depth = 0.55, 0.52, 0.43


def oval(x, z, cx, cz, rx, rz):
    return ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2


def facial_landmarks(x, z):
    cheek = np.exp(-((x / 0.405) ** 4 + ((z - 1.21) / 0.225) ** 4))
    nose = (x / 0.328) ** 4 + ((z - 1.283) / 0.126) ** 2
    # The openings slant up and out toward the alae.
    dx = np.abs(x) - 0.210
    dz = z - 1.293 - dx * 0.42
    nostril = (dx / 0.066) ** 2 + (dz / 0.041) ** 2
    smile_height = 1.105 + 0.052 * (x / 0.245) ** 2
    mouth = (x / 0.245) ** 2 + ((z - smile_height) / 0.047) ** 2
    chin = oval(x, z, 0, 1.037, 0.274, 0.105)
    socket = oval(np.abs(x), z, 0.239, 1.498, 0.128, 0.153)
    return cheek, nose, nostril, mouth, chin, socket


def face_depth(x, z):
    cheek, nose, nostril, mouth, chin, socket = facial_landmarks(x, z)
    relief = (
        0.185 * cheek
        + 0.118 * np.exp(-0.84 * nose**2)
        - 0.074 * np.exp(-1.05 * nostril)
        - 0.056 * np.exp(-1.3 * mouth**2)
        + 0.131 * np.exp(-chin)
        - 0.020 * np.exp(-socket)
    )
    hemisphere = np.sqrt(
        np.maximum(
            0, 1 - (x / skull_width) ** 2 - ((z - head_at.z) / skull_height) ** 2
        )
    )
    return head_at.y - hemisphere * skull_depth - relief * smooth(hemisphere / 0.51)


def mix(base, shade, amount):
    return base + (shade - base) * amount[..., None]


def facial_color(coat_color, x, z):
    cheek, nose, nostril, mouth, chin, _ = facial_landmarks(x, z)
    muzzle = oval(x, z, 0, 1.194, 0.414, 0.243)
    grain = np.mean(coat_color, axis=-1, keepdims=True)
    cream = np.array([0.96, 0.735, 0.488]) * (0.88 + 0.27 * grain)
    color = mix(coat_color, cream, smooth((1.54 - muzzle) / 1.37))
    lip = np.array([0.886, 0.66, 0.47])
    color = mix(color, lip, 0.40 * np.exp(-1.6 * chin))
    color = mix(color, np.array([0.22, 0.062, 0.051]), smooth((1.16 - mouth) / 0.37))
    tongue = oval(x, z, 0, 1.091, 0.134, 0.032)
    color = mix(
        color, np.array([0.96, 0.44, 0.40]), smooth(1 - tongue) * smooth(1 - mouth)
    )
    leather = np.array([0.678, 0.407, 0.266]) * (0.95 + 0.14 * grain)
    color = mix(color, leather, smooth((1.13 - nose) / 0.43))
    # A shaded roll below the nose and small whisker follicles distinguish the
    # bare nose leather from the softer, short-haired muzzle on either side.
    under_pad = np.exp(-(((nose - 1.01) / 0.26) ** 2)) * smooth((1.292 - z) / 0.065)
    color = mix(color, np.array([0.53, 0.31, 0.19]), 0.44 * under_pad)
    for px, pz in [(0.241, 1.223), (0.275, 1.206), (0.250, 1.183)]:
        pore = oval(np.abs(x), z, px, pz, 0.007, 0.006)
        color = mix(color, np.array([0.55, 0.36, 0.23]), 0.52 * np.exp(-pore))
    return mix(color, np.array([0.052, 0.014, 0.009]), smooth((1.30 - nostril) / 1.18))


u, v = grid(640, 512)
coat = coated_material("Chestnut fleece", fur(u * 2, v))
u, v = grid(1024, 1024)
angle = (u - 0.5) * tau
reach = np.sin(np.minimum(v * 2, 1) * pi / 2)
x = skull_width * np.sin(angle) * reach
z = head_at.z + skull_height * np.cos(angle) * reach
# Comb the coat down the flanks and cheeks. Sampling in two directions avoids
# the pinwheel a radial head UV would otherwise put in the middle of the nose.
back = np.clip(v * 2 - 1, 0, 1)
# The source flank contains uninterrupted locks from withers to haunch.
# Let the direction of those hairs run down each side of the new skin.
flank_x = 278 + 120 * back + 6 * np.cos(angle)
flank_y = 221 - 64 * np.cos(angle) + 9 * back
base = sample(flank_x, flank_y)[..., :3]
cheek_fur = sample(312 + 58 * x + 6 * np.sin(5 * z), 208 - 72 * (z - 1.35))[..., :3]
base = mix(base, cheek_fur, smooth((0.52 - v) / 0.19))
color = mix(base, facial_color(base, x, z), smooth((0.51 - v) / 0.10))
hide = coated_material("Mountain yak hide", color)

# The sclera and amber iris follow the domed eyeball. Only pigment is painted.
u, v = grid(256, 192)
ex, ez = u * 2 - 1, v * 2 - 1
iris_radius = np.sqrt(((ex + 0.14) / 0.76) ** 2 + ((ez + 0.035) / 0.84) ** 2)
eye_color = np.zeros((*ex.shape, 3)) + np.array([0.97, 0.93, 0.84])
amber = np.array([0.52, 0.282, 0.095]) * (1.17 - 0.50 * ez[..., None])
eye_color = mix(
    eye_color, np.array([0.050, 0.021, 0.011]), smooth((1 - iris_radius) * 25)
)
eye_color = mix(eye_color, amber, smooth((0.88 - iris_radius) * 17))
eye_color = mix(
    eye_color, np.array([0.017, 0.009, 0.007]), smooth((0.71 - iris_radius) * 26)
)
for cx, cz, radius in [(-0.32, 0.29, 0.151), (0.10, -0.21, 0.056)]:
    glint = ((ex - cx) / radius) ** 2 + ((ez - cz) / radius) ** 2
    eye_color = mix(eye_color, np.array([0.98, 0.94, 0.84]), smooth((1 - glint) * 3.5))
eyes = coated_material("Amber eyes", eye_color)


def groom_material():
    # Each card carries a cluster of tapered fibres. An alpha cutoff lets the
    # ends break into individual hairs without mobile transparency sorting.
    u, t = grid(384, 512)
    hair_rng = random.Random(575)
    alpha = np.zeros_like(u)
    strands = np.zeros_like(u)
    for i in range(210):
        root_u = (i + hair_rng.random()) / 210
        tuft = round(root_u * 18) / 18
        length = (
            0.73 + 0.22 * (1 - abs(root_u - 0.53) * 1.5) + hair_rng.uniform(-0.09, 0.08)
        )
        travel = np.minimum(t / length, 1)
        center = (
            root_u
            + (tuft - root_u) * 0.60 * travel**4
            + 0.017 * np.sin(7 * t + root_u * 11) * travel
        )
        radius = hair_rng.uniform(0.007, 0.012) * (1 - 0.81 * travel**2)
        coverage = smooth((radius - np.abs(u - center)) * 480 + 0.5) * smooth(
            (length - t) * 210
        )
        alpha = np.maximum(alpha, coverage)
        strands += coverage * hair_rng.uniform(-0.019, 0.023)
    field = sample(307 + 54 * u + 7 * np.sin(4 * t), 153 + 107 * t)[..., :3]
    rgb = np.clip(field * (0.85 + 0.16 * t[..., None]) + strands[..., None], 0, 1)
    rgba = np.concatenate((rgb, alpha[..., None]), axis=2).astype("f")
    atlas = bpy.data.images.new(
        "Brushed guard hairs", width=u.shape[1], height=u.shape[0], alpha=True
    )
    atlas.pixels.foreach_set(rgba.ravel())
    atlas.file_format = "PNG"
    atlas.filepath_raw = str(Path(tmp.name) / "guard-hairs.png")
    atlas.save()
    tex = bpy.data.images.load(atlas.filepath_raw)
    tex.pack()
    mat = bpy.data.materials.new("Chestnut guard hairs")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    sampler = nodes.new("ShaderNodeTexImage")
    sampler.image = tex
    shader = nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = 0.97
    shader.inputs["Specular IOR Level"].default_value = 0.09
    cut = nodes.new("ShaderNodeMath")
    cut.operation = "GREATER_THAN"
    cut.inputs[1].default_value = 0.46
    link = mat.node_tree.links.new
    link(sampler.outputs["Color"], shader.inputs["Base Color"])
    link(sampler.outputs["Alpha"], cut.inputs[0])
    link(cut.outputs[0], shader.inputs["Alpha"])
    return mat


guard_hair = groom_material()


def tint_material():
    mat = bpy.data.materials.new("Horn, ear and hoof")
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    attr = mat.node_tree.nodes.new("ShaderNodeVertexColor")
    attr.layer_name = "Pigment"
    mat.node_tree.links.new(attr.outputs["Color"], shader.inputs["Base Color"])
    shader.inputs["Roughness"].default_value = 0.74
    return mat


pigment = tint_material()
verts, faces, coords, tints, joints, slots = [], [], [], [], [], []


def aim_head(p):
    x, y, z = Vector(p) - head_at
    y, z = (
        cos(head_lift) * y - sin(head_lift) * z,
        sin(head_lift) * y + cos(head_lift) * z,
    )
    return head_at + Vector(
        (
            cos(head_turn) * x - sin(head_turn) * y,
            sin(head_turn) * x + cos(head_turn) * y,
            z,
        )
    )


def surface(point, bone, material, cols=24, rows=14, color=None, uv=None):
    first = len(verts)
    for j in range(rows + 1):
        v = j / rows
        for i in range(cols + 1):
            u = i / cols
            p = point(u, v)
            if bone == "Neck":
                weight = head_influence(p[1])
                verts.append(tuple(Vector(p).lerp(aim_head(p), weight)))
                joints.append(weight)
            else:
                verts.append(tuple(aim_head(p) if bone == "Head" else p))
                joints.append(bone)
            coords.append(uv(u, v) if uv else (u, v))
            tints.append((*color(u, v), 1) if color else (1, 1, 1, 1))
    for j in range(rows):
        for i in range(cols):
            a = first + j * (cols + 1) + i
            faces.append((a, a + 1, a + cols + 2, a + cols + 1))
            slots.append(material)


def egg(center, size, bone, material=0, color=None, cols=24, rows=14, twist=0):
    cx, cy, cz = center
    rx, ry, rz = size

    def shape(u, v):
        a = (u - 0.5) * tau + twist
        b = (v - 0.5) * pi
        return (cx + rx * sin(a) * cos(b), cy - ry * cos(a) * cos(b), cz + rz * sin(b))

    surface(shape, bone, material, cols, rows, color)


def sweep(path, bone, material=0, color=None, sides=12, rings=12):
    def shape(u, t):
        p, r, s = path(t)
        q0 = Vector(path(max(0, t - 0.002))[0])
        q1 = Vector(path(min(1, t + 0.002))[0])
        direction = (q1 - q0).normalized()
        ref = Vector((0, 1, 0)) if abs(direction.y) < 0.90 else Vector((1, 0, 0))
        ex = ref.cross(direction).normalized()
        ey = direction.cross(ex)
        return Vector(p) + ex * (cos(tau * u) * r) + ey * (sin(tau * u) * s)

    surface(shape, bone, material, sides, rings, color)


def lock(base, tip, breadth, thick, bone="Body", sway=0):
    start, end = Vector(base), Vector(tip)

    def path(t):
        p = start.lerp(end, t)
        p.x += sway * sin(pi * t)
        r = 0.001 + breadth * (sin(pi * t) ** 0.58) * (1.35 - 0.76 * t)
        return p, r, r * thick

    sweep(path, bone, sides=8, rings=7)


# Ring zero starts at the muzzle, ring one-half at the temples. The remaining
# rings describe the nape, shoulders, belly and rump, without a collar seam.
outline = np.array(
    [
        [-0.94, 1.36, 0.55, 0.52],
        [-0.79, 1.34, 0.555, 0.541],
        [-0.61, 1.22, 0.542, 0.574],
        [-0.42, 1.11, 0.567, 0.642],
        [-0.15, 1.043, 0.551, 0.638],
        [0.23, 0.983, 0.522, 0.602],
        [0.57, 0.960, 0.482, 0.552],
        [0.84, 0.958, 0.394, 0.475],
        [0.996, 0.966, 0.254, 0.348],
        [1.094, 0.970, 0, 0],
    ]
)


def body_ring(t):
    step = t * (len(outline) - 1)
    i = min(int(step), len(outline) - 2)
    f = step - i
    a, b = outline[i : i + 2]
    m = (b - outline[max(0, i - 1)]) / 2 if i else np.array([0.15, 0, 0, 0])
    n = (outline[min(i + 2, len(outline) - 1)] - a) / 2
    return a + f * (m + f * (3 * (b - a) - 2 * m - n + f * (2 * (a - b) + m + n)))


def hide_point(u, v):
    a = (u - 0.5) * tau
    if v <= 0.5:
        r = sin(pi * v)
        x = skull_width * sin(a) * r
        z = head_at.z + skull_height * cos(a) * r
        return (x, face_depth(x, z), z)
    y, center_z, rx, rz = body_ring(2 * v - 1)
    return (rx * sin(a), y, center_z + rz * cos(a))


def head_influence(y):
    return float(smooth((-0.38 - y) / 0.55))


# Spend the longitudinal rings on the nose, lips and eye sockets. The broad
# back and shoulders need fewer cross-sections at the game's camera distance.
def hide_uv(u, v):
    front_rings = 52 / 76
    if v <= front_rings:
        return u, 0.5 * v / front_rings
    return u, 0.5 + 0.5 * (v - front_rings) / (1 - front_rings)


surface(lambda u, v: hide_point(*hide_uv(u, v)), "Neck", 1, 96, 76, uv=hide_uv)


for level in range(2):
    for i in range(32 if level == 0 else 24):
        n = 32 if level == 0 else 24
        a = (i + rng.uniform(-0.17, 0.17)) * tau / n
        x = 0.50 * sin(a)
        y = 0.10 - 0.87 * cos(a)
        z = (1.04 if level == 0 else 0.82) + rng.uniform(-0.055, 0.055)
        endz = z - rng.uniform(0.28, 0.43)
        lock(
            (x * 0.86, y * 0.89, z + 0.07),
            (x * 1.05 + 0.035 * sin(a + 1), y + 0.12, endz),
            rng.uniform(0.064, 0.095),
            0.43,
            sway=0.052 * sin(2 * a),
        )


# Eyelids share the socket's surface at their outer edge and curve over the
# eyeball. Both lids and cornea follow the skull around to the side in profile.
for s in (-1, 1):

    def eye_disk(u, r):
        a = (u - 0.5) * tau
        return sin(a) * r, cos(a) * r

    def eye_pos(ex, ez):
        return s * 0.258 + ex * 0.124, 1.519 + ez * 0.098 + ex * s * 0.013

    def eye_plane(x, z):
        return -1.302 + 0.55 * (s * x - 0.258) + 0.12 * (z - 1.519)

    def cornea(u, r):
        ex, ez = eye_disk(u, r)
        x, z = eye_pos(ex, ez)
        return x, eye_plane(x, z) - 0.057 * (1 - r * r), z

    def eye_uv(u, r):
        ex, ez = eye_disk(u, r)
        return (0.5 + s * ex / 2, 0.5 + ez / 2)

    surface(cornea, "Head", 3, 48, 14, uv=eye_uv)

    def eyelid(u, t):
        a = (u - 0.5) * tau
        cap = 0.5 + 0.5 * cos(a)
        radius = 0.93 + t * (0.18 + 0.13 * cap)
        ex, ez = eye_disk(u, radius)
        x, z = eye_pos(ex, ez)
        outer = face_depth(x, z) + 0.007
        inner = eye_plane(x, z) - 0.015
        edge = smooth(t)
        return x, inner + (outer - inner) * edge - 0.012 * sin(pi * t), z

    def lid_color(u, t):
        liner = np.array([0.047, 0.018, 0.009])
        fleece = np.array([0.139, 0.046, 0.018])
        return tuple(liner + (fleece - liner) * smooth(t * 1.6))

    surface(eyelid, "Head", 2, 48, 9, lid_color)

    # Short arched brows frame the eyes even where the forelock parts.
    def brow(t):
        x = s * (0.149 + 0.228 * t)
        z = 1.605 + 0.048 * sin(pi * t) + 0.011 * (1 - t)
        r = 0.003 + 0.024 * sin(pi * t) ** 0.74
        return (x, face_depth(x, z) - 0.011, z), r, r * 0.73

    sweep(brow, "Head", 2, lambda u, t: (0.096, 0.031, 0.010), sides=10, rings=18)


for s in [-1, 1]:
    # Ears have a recessed inner bowl and a raised furry lip.
    def ear(u, v):
        a = (u - 0.5) * tau
        b = (v - 0.5) * pi
        x = sin(a) * cos(b)
        z = sin(b)
        front = cos(a) * cos(b)
        bowl = 0.086 * exp(-3 * (x * x + z * z)) * max(0, front)
        return (
            s * 0.60 + 0.247 * x,
            -0.81 - 0.112 * front + bowl,
            1.50 + 0.113 * z * (1 - 0.29 * s * x) - s * 0.058 * x,
        )

    def ear_color(u, v):
        a = (u - 0.5) * tau
        b = (v - 0.5) * pi
        d = (sin(a) * cos(b)) ** 2 + sin(b) ** 2
        inner = smooth((0.76 - d) / 0.35) * max(0, cos(a))
        return tuple(
            np.array([0.124, 0.039, 0.016]) * (1 - inner)
            + np.array([0.58, 0.181, 0.095]) * inner
        )

    surface(ear, "Head", 2, 32, 20, ear_color)

    def horn(t):
        # Curvature changes sign near the tip, like the little swept-up horns in the portrait.
        p = (
            s * (0.32 + 0.537 * sin(t * pi * 0.83)),
            -0.79 + 0.13 * sin(pi * t) - 0.22 * t * t,
            1.665 - 0.036 * sin(pi * t) + 0.57 * t**1.7,
        )
        r = 0.171 * (1 - t) ** 0.68 * (1 + 0.025 * cos(28 * t)) + 0.002
        return p, r, r * 0.83

    def horn_color(u, t):
        high = (
            0.37
            + 0.55 * sin(t * 2.42)
            + 0.12 * sin(u * tau + 0.35)
            + 0.034 * cos(38 * t)
        )
        return (0.76 * high, 0.515 * high, 0.283 * high)

    sweep(horn, "Head", 2, horn_color, 20, 20)


# Wide, curved hair cards follow the skull. Overlapping rows hide the roots;
# their free tips separate into finer hairs at the brow, temples and brisket.
def fringe(root_x, tip_x, start, end, width, curl, lift):
    def ribbon(u, t):
        arc = start + (end - start) * t
        x = root_x + (tip_x - root_x) * smooth(t) + curl * sin(pi * t)
        across = 2 * u - 1
        x += width * across * (0.85 + 0.27 * sin(pi * t) - 0.69 * t**2)
        section = max(0, 1 - (x / skull_width) ** 2) ** 0.5
        z = head_at.z + skull_height * cos(arc) * section
        y = (
            face_depth(x, z)
            if arc >= 0
            else head_at.y - skull_depth * sin(arc) * section
        )
        offset = (
            0.63 * lift * (sin(pi * t) ** 0.8)
            - 0.004
            - 0.021 * (1 - t) ** 4
            + 0.024 * (1 - across**2) * sin(pi * t)
        )
        return x, y - offset * sin(arc), z + offset * cos(arc)

    # A rounded undercoat connects the lifted guard hairs to the forehead.
    # The outer card carries the free ends beyond this taper.
    def core(u, t):
        a = tau * u
        travel = 0.96 * t
        q = start + (end - start) * travel
        x, y, z = ribbon(0.5 + 0.47 * cos(a) * sin(pi * t) ** 0.48, travel)
        depth = (0.018 + 0.034 * (1 - sin(a))) * sin(pi * t) + 0.012
        return x, y + depth * sin(q), z - depth * cos(q)

    surface(
        core,
        "Head",
        0,
        10,
        14,
        uv=lambda u, t: (0.19 + root_x * 0.51 + 0.030 * cos(tau * u), 0.17 + 0.21 * t),
    )
    surface(ribbon, "Head", 4, 8, 16)


# The part starts above the right horn. The longest group falls obliquely
# between the eyes; shorter sweeps open up the outside edge of each eye.
for root_x, tip_x, start, end, width, curl, lift in [
    (-0.15, -0.47, -0.42, 1.38, 0.088, -0.08, 0.065),
    (-0.08, -0.38, -0.36, 1.12, 0.111, -0.10, 0.075),
    (0.01, -0.28, -0.35, 1.06, 0.105, -0.13, 0.068),
    (0.05, -0.20, -0.24, 1.18, 0.102, -0.12, 0.085),
    (0.12, -0.082, -0.21, 1.49, 0.112, -0.12, 0.103),
    (0.16, -0.030, -0.15, 1.37, 0.095, -0.065, 0.109),
    (0.19, 0.064, -0.14, 1.08, 0.087, 0.014, 0.096),
    (0.18, 0.30, -0.19, 1.01, 0.100, 0.110, 0.077),
    (0.18, 0.422, -0.24, 1.28, 0.100, 0.135, 0.065),
    (0.17, 0.48, -0.27, 1.43, 0.084, 0.155, 0.058),
    (0.11, -0.105, -0.38, 1.23, 0.078, -0.110, 0.126),
    (0.16, 0.17, -0.44, 0.85, 0.075, 0.095, 0.115),
]:
    fringe(root_x, tip_x, start, end, width, curl, lift)


def drape(start, middle, end, side, width):
    start, middle, end = map(Vector, (start, middle, end))
    tangent = Vector(side).normalized()

    def ribbon(u, t):
        p = (1 - t) ** 2 * start + 2 * t * (1 - t) * middle + t * t * end
        across = 2 * u - 1
        p += tangent * (across * width * (0.57 + 0.55 * sin(pi * t) - 0.54 * t**2))
        p.y -= 0.026 * (1 - across * across) * sin(pi * t)
        return p

    def core(u, t):
        a = tau * u
        p = ribbon(0.5 + 0.46 * cos(a) * sin(pi * t) ** 0.61, t * 0.87)
        p.y += 0.018 + (0.014 - 0.021 * sin(a)) * sin(pi * t)
        return p

    surface(
        core,
        "Head",
        0,
        8,
        9,
        uv=lambda u, t: (0.31 + start.x * 0.68 + 0.044 * cos(tau * u), 0.09 + 0.24 * t),
    )
    surface(ribbon, "Head", 4, 7, 12)


for sign in (-1, 1):
    for layer in range(3):
        for i in range(5):
            # Sideburns sweep downward and back around the ears, easing into the mane.
            x = 0.382 + 0.022 * i
            y = -1.215 + 0.083 * i + 0.034 * layer
            z = 1.52 + 0.043 * i - 0.165 * layer
            drape(
                (sign * x, y, z),
                (sign * (x + 0.135), y - 0.043, z - 0.17),
                (sign * (x + 0.044), y + 0.071, z - 0.336 - 0.04 * sin(i + layer)),
                (sign * 0.72, 0.70, 0.32 + 0.11 * sin(i + layer)),
                0.085,
            )
    for i in range(5):
        x = 0.052 + i * 0.071
        z = 1.04 + x * 0.22
        drape(
            (sign * x, -1.27 + 0.21 * x, z),
            (sign * (x + 0.03), -1.23, z - 0.21),
            (sign * (x + 0.016), -1.11, z - 0.36 - 0.077 * cos(i * 2.14)),
            (1, 0.20 * sign, 0.16),
            0.088,
        )


# Four independent hocks, fetlocks and cloven hooves.
legs = {}
for pair, y in [("Fore", -0.49), ("Hind", 0.66)]:
    for s, side in [(-1, "L"), (1, "R")]:
        tag = pair + side
        x = s * 0.335
        knee_y = y + (0.035 if pair == "Fore" else 0.085)
        legs[tag] = (x, y, knee_y)
        egg((x, y, 0.57), (0.169, 0.184, 0.31), tag, cols=22, rows=13)
        egg((x, knee_y, 0.30), (0.142, 0.146, 0.235), tag + "Shin", cols=22, rows=13)
        for j in range(7):
            a = tau * j / 7
            lock(
                (x + 0.092 * sin(a), knee_y + 0.10 * cos(a), 0.35),
                (
                    x + 0.149 * sin(a),
                    knee_y + 0.14 * cos(a),
                    0.157 + rng.uniform(-0.018, 0.018),
                ),
                0.052,
                0.65,
                tag + "Shin",
            )
        for half in [-1, 1]:

            def hoof(u, v):
                a = (u - 0.5) * tau
                b = (v - 0.5) * pi
                return (
                    x + half * 0.066 + 0.067 * sin(a) * cos(b),
                    knee_y - 0.042 - 0.172 * cos(a) * cos(b),
                    max(0.012, 0.092 + 0.115 * sin(b)),
                )

            surface(
                hoof,
                tag + "Shin",
                2,
                19,
                10,
                lambda u, v: (0.056 + 0.031 * v, 0.029 + 0.024 * v, 0.023 + 0.021 * v),
            )


# Raised tail stalk and a tapered brush with an overlapping, wavy outline.
def tail(t):
    return (
        (0.055 + 0.065 * t, 0.89 + 0.54 * t, 1 + 0.14 * t + 0.095 * sin(t * pi)),
        0.083 - 0.041 * t,
        0.079 - 0.038 * t,
    )


sweep(tail, "Tail", sides=14)
egg((0.12, 1.45, 1.05), (0.19, 0.187, 0.255), "TailTip", cols=26, rows=17)
for j in range(9):
    a = j * tau / 9
    lock(
        (0.12 + 0.12 * sin(a), 1.46 + 0.12 * cos(a), 1.12),
        (0.135 + 0.09 * sin(a), 1.49 + 0.10 * cos(a), 0.81 - 0.05 * cos(a)),
        0.052,
        0.72,
        "TailTip",
    )

mesh = bpy.data.meshes.new("Yak sculpt")
mesh.from_pydata(verts, [], faces)
mesh.update()
obj = bpy.data.objects.new("Yak", mesh)
bpy.context.collection.objects.link(obj)
for mat in [coat, hide, pigment, eyes, guard_hair]:
    mesh.materials.append(mat)
for poly, slot in zip(mesh.polygons, slots):
    poly.material_index = slot
    poly.use_smooth = True
uv = mesh.uv_layers.new(name="Paint")
indices = np.array([l.vertex_index for l in mesh.loops])
uv.data.foreach_set("uv", np.asarray(coords, dtype="f")[indices].ravel())
colors = mesh.color_attributes.new(name="Pigment", type="FLOAT_COLOR", domain="POINT")
colors.data.foreach_set("color", np.asarray(tints, dtype="f").ravel())
bpy.ops.object.armature_add()
rig = bpy.context.object
rig.name = "Mountain yak"
bpy.ops.object.mode_set(mode="EDIT")
bones = rig.data.edit_bones
bones.remove(bones[0])


def bone(name, start, end, parent=None):
    b = bones.new(name)
    b.head = start
    b.tail = end
    if parent:
        b.parent = bones[parent]


bone("Body", (0, 0, 0.86), (0, -0.38, 0.86))
bone("Head", (0, -0.53, 1.20), head_at, "Body")
bone("Tail", (0, 0.90, 1), (0.09, 1.30, 1.17), "Body")
bone("TailTip", (0.09, 1.30, 1.17), (0.12, 1.47, 0.89), "Tail")
for tag, (x, y, ky) in legs.items():
    bone(tag, (x, y, 0.72), (x, ky, 0.36), "Body")
    bone(tag + "Shin", (x, ky, 0.36), (x, ky, 0.08), tag)
bpy.ops.object.mode_set(mode="OBJECT")
for b in rig.data.bones:
    group = obj.vertex_groups.new(name=b.name)
    group.add([i for i, j in enumerate(joints) if j == b.name], 1, "REPLACE")
for i, weight in enumerate(joints):
    if isinstance(weight, float):
        if weight > 0:
            obj.vertex_groups["Head"].add([i], weight, "REPLACE")
        if weight < 1:
            obj.vertex_groups["Body"].add([i], 1 - weight, "REPLACE")
obj.parent = rig
skin = obj.modifiers.new("Skeleton", "ARMATURE")
skin.object = rig
rig.animation_data_create()
bpy.context.scene.render.fps = 24
for clip, end in [("Idle", 72), ("Walk", 32)]:
    action = bpy.data.actions.new(clip)
    rig.animation_data.action = action
    moving = clip == "Walk"
    for f in range(0, end + 1, 2):
        t = tau * f / end
        for b in rig.pose.bones:
            b.rotation_mode = "XYZ"
            b.rotation_euler = (0, 0, 0)
            b.location = (0, 0, 0)
            if b.name == "Body":
                b.location.z = (0.022 if moving else 0.009) * (
                    1 - cos(t * (2 if moving else 1))
                )
            elif b.name == "Head":
                b.rotation_euler.x = (0.038 if moving else 0.017) * sin(t)
                b.rotation_euler.z = 0.029 * sin(t + 0.3)
            elif b.name.startswith("Tail"):
                b.rotation_euler.z = (0.15 if b.name == "Tail" else 0.22) * sin(
                    t + (0.6 if b.name == "Tail" else -0.3)
                )
            elif moving:
                tag = b.name.removesuffix("Shin")
                phase = (
                    t
                    + tau
                    * {"ForeL": 0, "HindR": 0.14, "ForeR": 0.50, "HindL": 0.64}[tag]
                )
                b.rotation_euler.x = (
                    -0.40 * max(0, cos(phase))
                    if b.name.endswith("Shin")
                    else 0.37 * sin(phase)
                )
            b.keyframe_insert(data_path="rotation_euler", frame=f, group=b.name)
            if b.name == "Body":
                b.keyframe_insert(data_path="location", frame=f, group=b.name)
    track = rig.animation_data.nla_tracks.new()
    track.name = clip
    track.strips.new(clip, 0, action)
    rig.animation_data.action = None
    track.mute = True
for track in rig.animation_data.nla_tracks:
    track.mute = False
bpy.ops.object.select_all(action="DESELECT")
rig.select_set(True)
obj.select_set(True)
bpy.context.scene.frame_set(0)
bpy.ops.export_scene.gltf(
    filepath=str(dest),
    export_format="GLB",
    use_selection=True,
    export_animation_mode="NLA_TRACKS",
    export_image_format="AUTO",
    export_jpeg_quality=93,
)
