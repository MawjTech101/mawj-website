"""Sculpts the shapes the sea assembles into and exports one keycap per quad.

Run:  python blender/shape_arabic.py <rubik-medium.ttf> <arabic.ttf>
      blender -b --factory-startup -P blender/build_shapes.py -- <arabic.ttf> public/ocean [shape]

Every shape is sculpted as a mesh, retopologised with QuadriFlow so the quads
run in clean rows, and then each quad becomes the seat of one keycap. The site
reads the result as int16: x y z scale | qx qy qz qw | tone, 9 values per key.
"""
import json
import math
import os
import random
import struct
import sys

import bmesh
import bpy
from mathutils import Matrix, Quaternion, Vector
from mathutils.bvhtree import BVHTree

argv = sys.argv[sys.argv.index("--") + 1:]
ARABIC_FONT, OUT = argv[:2]
ONLY = argv[2] if len(argv) > 2 else None
POS_RANGE = 24.0  # int16 full scale, in key pitches
SCALE_RANGE = 2.0
MAX_KEYS = 3900

# The palette of a shape, see SHAPES in src/components/ocean/shapes.ts.
BODY, LIGHT, DEEP, ACCENT, EXTRA, EXTRA_2 = range(6)

bpy.ops.wm.read_factory_settings(use_empty=True)


# ------------------------------------------------------------------ helpers
def activate(obj):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def join(objs, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    objs[0].name = name
    return objs[0]


def apply_modifier(obj, kind, **props):
    activate(obj)
    mod = obj.modifiers.new(kind.lower(), kind)
    for k, v in props.items():
        setattr(mod, k, v)
    bpy.ops.object.modifier_apply(modifier=mod.name)


def fuse(obj, voxel, smooth):
    apply_modifier(obj, "REMESH", mode="VOXEL", voxel_size=voxel)
    if smooth:
        apply_modifier(obj, "SMOOTH", factor=0.5, iterations=smooth)


def quadflow(obj, faces, symmetry=False):
    activate(obj)
    bpy.ops.object.quadriflow_remesh(
        mode="FACES", target_faces=faces, use_mesh_symmetry=symmetry,
        use_preserve_sharp=False, use_preserve_boundary=False, smooth_normals=False, seed=3,
    )


def quadflow_islands(obj, faces):
    """QuadriFlow never returns on a mesh in several pieces, so do them in turn."""
    name = obj.name
    activate(obj)
    bpy.ops.mesh.separate(type="LOOSE")
    islands = [(part, sum(p.area for p in part.data.polygons)) for part in bpy.context.selected_objects]
    total = sum(area for _, area in islands)
    parts = []
    for part, area in islands:
        if area < total * 0.03:  # a bubble the voxel remesh left inside a letter
            bpy.data.objects.remove(part)
            continue
        quadflow(part, round(faces * area / total))
        parts.append(part)
    return join(parts, name)


def capsule_chain(points, radii, name, step=0.12):
    """A fleshy tube through `points`, as overlapping spheres to be fused later."""
    bm = bmesh.new()
    for (a, ra), (b, rb) in zip(zip(points, radii), list(zip(points, radii))[1:]):
        a, b = Vector(a), Vector(b)
        n = max(2, int((b - a).length / step))
        for i in range(n + 1):
            m = Matrix.Translation(a.lerp(b, i / n))
            bmesh.ops.create_icosphere(bm, subdivisions=2, radius=ra + (rb - ra) * i / n, matrix=m)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


# ------------------------------------------------------------ quad -> keycap
def seat(corners, up_hint):
    """Turns four corners into (centre, scale, rotation) for a keycap."""
    c = sum(corners, Vector()) / len(corners)
    n = Vector()
    for i, a in enumerate(corners):
        b = corners[(i + 1) % len(corners)]
        n += (a - c).cross(b - c)
    area = n.length / 2
    n.normalize()
    if len(corners) == 4:
        e1 = (corners[1] - corners[0]) + (corners[2] - corners[3])
        e2 = (corners[2] - corners[1]) + (corners[3] - corners[0])
        width, depth = e1.length / 2, e2.length / 2
        options = [e1, e2, -e1, -e2]
    else:
        e1 = corners[1] - corners[0]
        width = depth = math.sqrt(area)
        options = [e1, -e1]
    # Legends read upright: pick the quad edge closest to "up".
    hint = up_hint - n * up_hint.dot(n)
    if hint.length < 0.2:
        hint = Vector((0, 1, 0)) - n * n.y
    y = max(options, key=lambda e: e.normalized().dot(hint))
    y = (y - n * y.dot(n)).normalized()
    x = y.cross(n).normalized()
    rot = Matrix((x, y, n)).transposed().to_quaternion()
    s = 0.55 * min(width, depth) + 0.45 * math.sqrt(area)
    return c - n * s * 0.16, s, rot


def seats_from(obj, tone_of, up_hint=Vector((0, 0, 1)), splits=None):
    obj.data.update()
    verts = obj.data.vertices
    out = []
    for p in obj.data.polygons:
        corners = [obj.matrix_world @ verts[i].co for i in p.vertices]
        for tile in split_long(corners, splits.get(p.index) if splits else None):
            c, s, q = seat(tile, up_hint)
            out.append((c, s, q, tone_of(p.index, c, p.normal)))
    return out


def split_ratio(corners, pitch=None):
    if len(corners) != 4:
        return (1, 1)
    a = ((corners[1] - corners[0]).length + (corners[2] - corners[3]).length) / 2
    b = ((corners[2] - corners[1]).length + (corners[3] - corners[0]).length) / 2
    if pitch:
        return (max(1, round(a / pitch)), max(1, round(b / pitch)))
    return (max(1, round(a / b)), 1) if a > b else (1, max(1, round(b / a)))


def median_edge(mesh):
    lengths = sorted((mesh.vertices[e.vertices[0]].co - mesh.vertices[e.vertices[1]].co).length for e in mesh.edges)
    return lengths[len(lengths) // 2]


def split_long(corners, ratio=None):
    """Stretched quads would leave gaps between caps, so tile them instead."""
    n, m = ratio or split_ratio(corners)
    if n == m == 1:
        return [corners]
    a, b, c, d = corners
    at = lambda u, v: a.lerp(b, u).lerp(d.lerp(c, u), v)
    return [
        [at(i / n, j / m), at((i + 1) / n, j / m), at((i + 1) / n, (j + 1) / m), at(i / n, (j + 1) / m)]
        for i in range(n) for j in range(m)
    ]


def export(name, seats, manifest, order=None):
    order = order or sorted(range(len(seats)), key=lambda i: seats[i][0].z)
    if len(order) > MAX_KEYS:
        raise SystemExit(f"{name}: {len(order)} keys is over the {MAX_KEYS} budget")
    blob = bytearray()
    for i in order:
        c, s, q, tone = seats[i]
        row = [c.x / POS_RANGE, c.z / POS_RANGE, -c.y / POS_RANGE, s / SCALE_RANGE, q.x, q.z, -q.y, q.w]
        blob += struct.pack("<9h", *[int(max(-1, min(1, v)) * 32767) for v in row], tone)
    with open(os.path.join(OUT, f"{name}.bin"), "wb") as f:
        f.write(blob)
    scales = sorted(s for _, s, _, _ in seats)
    zs = [c.z for c, *_ in seats]
    manifest[name] = len(order)
    print(f"SHAPE {name:8s} {len(order)} keys  scale {scales[0]:.2f}/{scales[len(scales)//2]:.2f}/{scales[-1]:.2f}  z {min(zs):.1f}..{max(zs):.1f}")
    return order


# ------------------------------------------------------------------- words
def puff_text(name, text, font, size, thin, faces):
    """Type, inflated until it looks like something you could surf on."""
    curve = bpy.data.curves.new(name, "FONT")
    curve.body = text
    curve.font = bpy.data.fonts.load(font)
    curve.size = size
    curve.align_x = "CENTER"
    curve.extrude = 0.7
    curve.bevel_depth = 0.5
    curve.offset = -thin
    curve.bevel_resolution = 4
    curve.resolution_u = 24
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    activate(obj)
    bpy.ops.object.convert(target="MESH")
    obj = bpy.context.active_object
    obj.data.transform(Matrix.Rotation(math.radians(90), 4, "X"))
    zs = [v.co.z for v in obj.data.vertices]
    ys = [v.co.y for v in obj.data.vertices]
    xs = [v.co.x for v in obj.data.vertices]
    print(f"{name}: {max(xs) - min(xs):.1f} wide, {max(zs) - min(zs):.1f} tall")
    obj.data.transform(Matrix.Translation((-(min(xs) + max(xs)) / 2, -(min(ys) + max(ys)) / 2, -min(zs))))
    fuse(obj, 0.12, 5)
    obj = quadflow_islands(obj, faces)

    def tone(i, c, n):
        if n.z > 0.45:
            return LIGHT  # foam settles on whatever faces up
        return DEEP if n.y > 0.5 else BODY

    return seats_from(obj, tone)


def build_mawj():
    """The studio's own name. shape_arabic.py put the joined letters on C, B, A."""
    return puff_text("mawj", "CBA", ARABIC_FONT, 17.5, 0.3, 2700)


# ----------------------------------------------------------------- Plant AI
def leaf(name, length, width, fold, droop):
    """An ovate leaf with a crease down its spine, solid so both sides get keys."""
    rows, cols = 22, 12
    bm = bmesh.new()
    grid = []
    for side in (1, -1):
        layer = []
        for i in range(rows + 1):
            t = i / rows
            half = width / 2 * (math.sin(math.pi * min(1, t ** 0.72)) ** 0.82 if 0 < t < 1 else 0.0)
            half = max(half, 0.03)
            row = []
            for j in range(cols + 1):
                u = j / cols * 2 - 1
                x = u * half
                y = length * t
                z = fold * abs(x) - droop * t * t * length + 0.05 * math.sin(t * 16) * abs(u)
                puff = 0.13 * math.sqrt(max(0.0, 1 - u * u)) * math.sin(math.pi * min(1, t * 0.98 + 0.01)) ** 0.5
                row.append(bm.verts.new((x, y, z + side * (puff + 0.05))))
            layer.append(row)
        grid.append(layer)
    for side, layer in enumerate(grid):
        for i in range(rows):
            for j in range(cols):
                f = (layer[i][j], layer[i][j + 1], layer[i + 1][j + 1], layer[i + 1][j])
                bm.faces.new(f if side == 0 else f[::-1])
    top, bottom = grid
    for i in range(rows):
        bm.faces.new((top[i][0], top[i + 1][0], bottom[i + 1][0], bottom[i][0]))
        bm.faces.new((top[i][cols], bottom[i][cols], bottom[i + 1][cols], top[i + 1][cols]))
    for j in range(cols):
        bm.faces.new((top[0][j], bottom[0][j], bottom[0][j + 1], top[0][j + 1]))
        bm.faces.new((top[rows][j], top[rows][j + 1], bottom[rows][j + 1], bottom[rows][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


LEAVES = [
    # azimuth, attach height, stem reach, pitch, length, width
    (-95, 11.2, 1.0, 58, 6.6, 4.6),
    (28, 10.4, 1.7, 34, 6.4, 4.7),
    (158, 9.4, 1.9, 30, 6.6, 4.8),
    (-40, 7.9, 2.3, 14, 6.0, 4.4),
    (-140, 7.4, 2.2, 10, 6.1, 4.5),
    (95, 8.6, 1.6, 28, 5.8, 4.2),
]
SICK_LEAF = 3
POT_PITCH = 0.5
SOIL_Z = 3.8
STEM_SIZE = 0.42
VIEWER = Vector((0, -1, 0.3))
MOST_ROLL = math.radians(46)


def lathe(profile, pitch, tone_at):
    """Rows of keys around the z axis, laid by hand so that they stay perfect."""
    seats = []
    for (r0, z0), (r1, z1) in zip(profile, profile[1:]):
        steps = max(1, round(math.hypot(r1 - r0, z1 - z0) / pitch))
        for k in range(steps):
            ra, rb = (r0 + (r1 - r0) * t / steps for t in (k, k + 1))
            za, zb = (z0 + (z1 - z0) * t / steps for t in (k, k + 1))
            n = max(6, round(2 * math.pi * (ra + rb) / 2 / pitch))
            for i in range(n):
                a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
                ring = ((ra, a0, za), (ra, a1, za), (rb, a1, zb), (rb, a0, zb))
                corners = [Vector((r * math.cos(a), r * math.sin(a), z)) for r, a, z in ring]
                c, s, q = seat(corners, Vector((0, 0, 1)))
                seats.append((c, s, q, tone_at((ra + rb) / 2, (za + zb) / 2)))
    return seats


def build_pot():
    profile = [(2.05, 0.0), (2.2, 0.8), (2.36, 1.6), (2.52, 2.4), (2.68, 3.2), (2.98, 3.75), (3.0, 4.3)]
    seats = lathe(profile, POT_PITCH, lambda r, z: ACCENT if z < 3.3 else LIGHT)
    for ring_r in (0.45, 1.0, 1.5, 2.0, 2.5):  # soil
        n = max(4, round(2 * math.pi * ring_r / POT_PITCH))
        for i in range(n):
            a = 2 * math.pi * i / n
            at = Vector((ring_r * math.cos(a), ring_r * math.sin(a), SOIL_Z + 0.12 * math.sin(i * 2.4)))
            seats.append((at, 0.5, Quaternion((0, 0, 1), a), DEEP))
    return seats


def stem(points, count):
    seats = []
    for i in range(count):
        t = i / max(1, count - 1) * (len(points) - 1)
        k = min(int(t), len(points) - 2)
        p = points[k].lerp(points[k + 1], t - k)
        d = (points[k + 1] - points[k]).normalized()
        for turn in range(4):
            out = Quaternion(d, turn * math.pi / 2) @ d.orthogonal().normalized()
            x = d.cross(out).normalized()
            rot = Matrix((x, d, out)).transposed().to_quaternion()
            seats.append((p + out * STEM_SIZE * 0.16, STEM_SIZE * 0.72, rot, DEEP))
    return seats


def pose_leaf(azimuth, height, reach, pitch, thirst):
    """Where a leaf hangs: up and open when it is watered, down and out when it is not."""
    a = math.radians(azimuth)
    outward = Vector((math.cos(a), math.sin(a), 0))
    height = height * (1 - 0.2 * thirst)
    reach = reach + 1.5 * thirst
    pitch = pitch - thirst * (52 + pitch * 0.55)
    root = Vector((outward.x * 0.35, outward.y * 0.35, SOIL_Z))
    tip = outward * reach + Vector((0, 0, height))
    bend = root.lerp(tip, 0.5) + Vector((outward.x * -0.35, outward.y * -0.35, 1.0 + 2.6 * thirst))
    points = [root * (1 - t) ** 2 + bend * 2 * t * (1 - t) + tip * t ** 2 for t in (i / 10 for i in range(11))]
    turn = Matrix.Rotation(a - math.pi / 2, 4, "Z") @ Matrix.Rotation(math.radians(pitch), 4, "X")
    turn = face_viewer(turn, MOST_ROLL * (1 - 0.35 * thirst))
    return points, Matrix.Translation(tip) @ turn, turn.to_3x3() @ Vector((0, 1, 0))


def face_viewer(turn, most):
    """Rolls a leaf about its own spine, so that it is not seen from its edge."""
    axis, up = (turn.to_3x3() @ Vector(v) for v in ((0, 1, 0), (0, 0, 1)))
    wish = VIEWER - axis * VIEWER.dot(axis)
    angle = up.angle(wish)
    if angle > math.radians(125):
        return turn
    side = 1 if up.cross(wish).dot(axis) > 0 else -1
    return Matrix.Rotation(side * min(angle, most), 4, axis) @ turn


def leaf_tones(obj, is_sick):
    """The leaf of a peacock plant: a pale spine, and dark feathers to both sides."""
    tones = []
    for p in obj.data.polygons:
        c = sum((obj.data.vertices[i].co for i in p.vertices), Vector()) / len(p.vertices)
        if abs(c.x) < 0.26:
            tones.append(EXTRA_2 if is_sick else LIGHT)
            continue
        feather = math.sin((c.y - abs(c.x) * 0.9) * 2 * math.pi / 1.55)
        tones.append(DEEP if feather > 0.15 else EXTRA if is_sick else BODY)
    return tones


def build_plant():
    """Two poses with the same keys in the same order: watered, and thirsty."""
    fresh = build_pot()
    dry = list(fresh)
    for k, (azimuth, height, reach, pitch, length, width) in enumerate(LEAVES):
        obj = leaf(f"leaf{k}", length, width, 0.26, 0.055)
        quadflow(obj, 330)
        tones = leaf_tones(obj, k == SICK_LEAF)
        count = None
        for seats, thirst in ((fresh, 0.0), (dry, 1.0)):
            points, matrix, axis = pose_leaf(azimuth, height, reach, pitch, thirst)
            count = count or round(sum((b - a).length for a, b in zip(points, points[1:])) / (STEM_SIZE * 0.62))
            seats += stem(points, count)
            obj.matrix_world = matrix
            seats += seats_from(obj, lambda i, c, n: tones[i], up_hint=axis)
    return fresh, dry


# ------------------------------------------------------------------- Native
PAN_R = 5.9
FOOD_R = 5.35
FOOD_PITCH = 0.29
PAN_TILT = math.radians(56)
PAN_AT = Vector((0, 0, 7.3))
EGGS = [(-2.0, 1.75, 1.95), (2.1, 1.9, 1.8), (0.25, -2.0, 2.05)]
YOLK_R = 0.98
HERBS = [(-0.1, 1.9), (0.1, 3.9), (-3.9, 0.0), (-2.9, -2.4), (3.5, -0.6), (2.9, -3.1), (-1.0, -4.2), (4.2, 1.9), (0.3, 0.35), (-3.7, 3.0), (-1.6, -0.6)]


def egg_edge(x, y, egg):
    """Below 1 inside the white of an egg. Whites run, so the edge is not a circle."""
    ex, ey, r = egg
    a = math.atan2(y - ey, x - ex)
    return math.hypot(x - ex, y - ey) / (r * (1 + 0.13 * math.sin(3 * a + ex) + 0.08 * math.sin(5 * a - ey)))


def food_at(x, y):
    """Height and colour of the shakshuka at one place."""
    h = 0.1 * math.sin(x * 1.9 + 1) * math.sin(y * 2.3) + 0.07 * math.sin(x * 4.1 - y * 3.3)
    tone = EXTRA
    for egg in EGGS:
        edge = egg_edge(x, y, egg)
        if edge < 1:
            h, tone = h * 0.3 + 0.34 * (1 - edge ** 4), LIGHT
        off = math.hypot(x - egg[0], y - egg[1]) / YOLK_R
        if off < 1:
            h, tone = 0.34 + 0.72 * math.sqrt(1 - off * off), ACCENT
    return h, tone


def build_pan():
    """A pan of shakshuka, tilted so that one can look into it."""
    wall = [(4.7, -1.55), (5.35, -0.9), (PAN_R, 0.35), (PAN_R + 0.34, 0.72)]
    seats = lathe(wall, 0.5, lambda r, z: BODY)
    seats += lathe([(PAN_R + 0.34, 0.72), (PAN_R - 0.1, 0.78), (FOOD_R, 0.0)], 0.42, lambda r, z: DEEP if z < 0.6 else BODY)
    n = int(FOOD_R / FOOD_PITCH) + 1
    half = FOOD_PITCH / 2
    for i in range(-n, n + 1):
        for j in range(-n, n + 1):
            x, y = i * FOOD_PITCH, j * FOOD_PITCH
            if math.hypot(x, y) > FOOD_R - 0.05:
                continue
            ring = ((x - half, y - half), (x + half, y - half), (x + half, y + half), (x - half, y + half))
            _, tone = food_at(x, y)
            corners = [Vector((cx, cy, food_at(cx, cy)[0])) for cx, cy in ring]
            c, _, q = seat(corners, Vector((0, 1, 0)))
            seats.append((c, FOOD_PITCH * (1.2 if tone == ACCENT else 1.08), q, tone))
    for k, (x, y) in enumerate(HERBS):  # parsley, two leaves and a tip
        h = food_at(x, y)[0]
        for turn in range(3):
            a = k * 2.1 + (turn - 1) * 1.05
            at = Vector((x + math.cos(a) * 0.42, y + math.sin(a) * 0.42, h + 0.3))
            q = Quaternion((0, 0, 1), a - math.pi / 2) @ Quaternion((1, 0, 0), 0.3)
            seats.append((at, 0.48, q, EXTRA_2))
    seats += build_handle()
    tilt = Matrix.Rotation(PAN_TILT, 4, "X")
    spin = tilt.to_quaternion()
    return [(tilt @ c + PAN_AT, s, spin @ q, tone) for c, s, q, tone in seats]


def build_handle(length=6.4, pitch=0.46, angle=math.radians(38)):
    """Runs up and to the right: a bar with rounded sides and a hole to hang it by."""
    along = Vector((math.cos(angle), math.sin(angle), 0.1)).normalized()
    across = Vector((-math.sin(angle), math.cos(angle), 0))
    up = along.cross(across).normalized()
    seats = []
    rows = round(length / pitch)
    for i in range(rows + 1):
        middle = along * (PAN_R + 0.15 + pitch * i) + Vector((0, 0, 0.1))
        for lane in (-1, 0, 1):
            if lane and i == rows or lane == 0 and i == rows - 2:
                continue
            for lift in (-1, 1):
                q = Matrix((along, up.cross(along) * lift, up * lift)).transposed().to_quaternion()
                seats.append((middle + across * lane * pitch + up * lift * 0.2, pitch * 1.08, q, DEEP))
            if lane:
                q = Matrix((along, up * -lane, across * lane)).transposed().to_quaternion()
                seats.append((middle + across * lane * pitch * 1.4, pitch * 1.04, q, DEEP))
    return seats


# ------------------------------------------------------------------ snowLEX
# The mark of snowLEX, measured in the pixels of its own file (522 x 522) from the middle: two squares, and one arm that
# comes back eight times.
MARK = 0.043  # one pixel of the mark, in key pitches
FLAKE_AT = 8.8
FLAKE_TURN = math.radians(-30)  # how far it still has to turn when it comes in
SQUARE = [(-43, -43), (43, -43), (43, 43), (-43, 43)]
ARM = [((0, 60), (0, 137), DEEP), ((0, 137), (0, 157), ACCENT)]
ARM += [((0, 137), (x * 31, 167), ACCENT) for x in (-1, 1)]
ARM += [((x * 20.5, 154), (x * 20.5, 107), DEEP) for x in (-1, 1)]
NODES = [((0, 166), EXTRA), ((-37, 173), EXTRA), ((37, 173), EXTRA), ((-20.5, 97), EXTRA_2), ((20.5, 97), EXTRA_2)]
BAR_KEY, BAR_PITCH = 0.42, 0.37
NODE_R, NODE_KEY, NODE_KEYS = 0.41, 0.31, 9
FLOCKS, FALL = 330, 13.0
CAMERA_AT = 41  # how far the camera is from the flake, see shots.ts


def on_flake(x, y, turn, lift=0.0):
    a = math.radians(turn)
    return Vector(((x * math.cos(a) - y * math.sin(a)) * MARK, lift, (x * math.sin(a) + y * math.cos(a)) * MARK))


def bar(a, b, tone):
    """A straight line of the mark: four rows of keys around it."""
    d = (b - a).normalized()
    count = max(2, round((b - a).length / BAR_PITCH) + 1)
    seats = []
    for i in range(count):
        for out in (Vector((0, -1, 0)), Vector((0, 1, 0)), d.cross(Vector((0, 1, 0))), Vector((0, 1, 0)).cross(d)):
            rot = Matrix((d.cross(out).normalized(), d, out)).transposed().to_quaternion()
            seats.append((a.lerp(b, i / (count - 1)) + out * 0.04, BAR_KEY, rot, tone))
    return seats


def node(at, tone):
    """The open circle at the end of a line."""
    seats = []
    for i in range(NODE_KEYS):
        a = 2 * math.pi * i / NODE_KEYS
        away = Vector((math.cos(a), 0, math.sin(a)))
        for out, r in ((Vector((0, -1, 0)), NODE_R), (Vector((0, 1, 0)), NODE_R), (away, NODE_R + 0.03)):
            along = Vector((-math.sin(a), 0, math.cos(a)))
            y = along if out is away else away
            rot = Matrix((y.cross(out).normalized(), y, out)).transposed().to_quaternion()
            seats.append((at + away * r + out * (0.0 if out is away else 0.05), NODE_KEY, rot, tone))
    return seats


def build_flake():
    seats = []
    for turn in (0, 45):
        corners = [on_flake(x, y, turn) for x, y in SQUARE]
        for a, b in zip(corners, corners[1:] + corners[:1]):
            seats += bar(a, b, BODY)
    for turn in range(0, 360, 45):
        for a, b, tone in ARM:
            seats += bar(on_flake(*a, turn), on_flake(*b, turn), tone)
        for at, tone in NODES:
            seats += node(on_flake(*at, turn), tone)
    return seats


def build_snow():
    """Two poses: the flake turns upright while the snow around it falls into the sea."""
    dice = random.Random(8)
    flake = build_flake()
    spin = Quaternion((0, 1, 0), FLAKE_TURN)
    middle = Vector((0, 0, FLAKE_AT))
    high = [(spin @ c + middle, s, spin @ q, tone) for c, s, q, tone in flake]
    low = [(c + middle, s, q, tone) for c, s, q, tone in flake]
    while len(high) < len(flake) + FLOCKS:
        deep = dice.uniform(-9, 12)
        # What is nearer to the camera looks further out, and no snow may come down behind the text on the left.
        at = Vector((dice.uniform(-11, 15) * (1 + deep / CAMERA_AT), deep, dice.uniform(1.5, 23.5)))
        if abs(at.y) < 1.2 and (at - middle).length < 9.5:
            continue
        size = dice.uniform(0.16, 0.46)
        turns = [Quaternion([dice.gauss(0, 1) for _ in range(4)]).normalized() for _ in range(2)]
        if turns[0].dot(turns[1]) < 0:
            turns[1].negate()
        drift = Vector((dice.uniform(-1.6, 1.6), 0, -FALL * dice.uniform(0.75, 1.15)))
        high.append((at, size, turns[0], LIGHT))
        low.append((at + drift, size, turns[1], LIGHT))
    return high, low


# --------------------------------------------------------------------- RMTS
# A right hand in a black sports glove, its back to the camera, like the real one: red sensors along the fingers, wires, and
# a box with the electronics on the wrist. It is exported open, src/components/ocean/glove.ts bends every finger by itself.
HAND_AT = Vector((0, 0, 8.0))
PALM = Vector((0, 1, 0))
FINGERS = {
    #         base (x, z)    length  splay  radius(base, tip)
    "index": ((-2.62, 3.35), 5.9, 10, (0.98, 0.74)),
    "middle": ((-0.86, 3.8), 6.6, 3, (1.0, 0.76)),
    "ring": ((0.92, 3.55), 6.1, -4, (0.96, 0.72)),
    "little": ((2.6, 2.7), 5.0, -14, (0.9, 0.7)),
}
PHALANGES = (0.0, 0.44, 0.75, 1.0)
THUMB = [Vector((-2.3, 0.3, -1.9)), Vector((-4.2, 0.65, 0.2)), Vector((-5.35, 0.8, 2.0)), Vector((-6.05, 0.85, 3.6))]
THUMB_BENDS_TO = Vector((0.7, 0.72, 0))
#: Every key of a finger carries ten times the number of the finger on top of its tone: 1 is the thumb, 5 the little finger.
LIMB_STEP = 10


def finger_joints(name):
    (x, z), length, splay, _ = FINGERS[name]
    a = math.radians(splay)
    return [Vector((x, 0, z)) + Vector((-math.sin(a), 0, math.cos(a))) * length * t for t in PHALANGES]


def glove_skin():
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=1)
    palm = bpy.context.active_object
    for v in palm.data.vertices:  # a superellipse: square, but soft
        x, y, z = (math.copysign(abs(c) ** 0.76, c) for c in v.co)
        v.co = (0.05 + 3.85 * x, 1.25 * v.co.y, 4.6 * z)
    parts = [
        palm,
        capsule_chain([(-2.0, 0.5, -2.4), (-2.7, 0.6, -0.6)], [1.4, 1.25], "thenar"),
        capsule_chain([(2.2, 0.4, -2.6), (2.4, 0.3, 0.6)], [1.25, 1.05], "edge"),
        capsule_chain(THUMB[:3] + [THUMB[3].lerp(THUMB[2], 0.3)], [1.4, 1.18, 1.0, 0.8], "thumb"),
    ]
    for name, (_, _, _, (r0, r1)) in FINGERS.items():
        a, b, c, d = finger_joints(name)
        points = [a - (b - a) * 0.6, a, b, c, d - (d - c).normalized() * r1]
        parts.append(capsule_chain(points, [r0, r0 * 1.04, r0 * 0.95, (r0 + r1) / 2, r1], name))
    arm = capsule_chain([(0.05, 0, -3.2), (0.08, 0, -5.4), (0.1, 0, -11.5)], [2.45, 2.2, 2.5], "arm", 0.3)
    cuff = capsule_chain([(0.1, 0, -6.9), (0.1, 0, -7.9)], [2.75, 2.8], "cuff", 0.3)
    for part in (arm, cuff):  # wrists are wider than they are thick
        for v in part.data.vertices:
            v.co.y *= 0.72
    hand = join(parts + [arm, cuff], "glove")
    fuse(hand, 0.11, 8)
    quadflow(hand, 2450)
    return hand


def limb_at(c, chains):
    """The finger that a key belongs to, and 0 for the hand. The knuckles belong to the fingers."""
    best, limb = 1.0, 0
    for number, (joints, radius) in enumerate(chains, 1):
        for i, (a, b) in enumerate(zip(joints, joints[1:])):
            along = (c - a).dot((b - a).normalized())
            if i == 0 and along < -0.85:
                continue
            # On the outside of a bent joint a key is past the one part and not yet at the next.
            along = max(-0.85 if i == 0 else 0, min((b - a).length + (1.5 if i == 2 else 0), along))
            off = (c - a - (b - a).normalized() * along).length / (radius * 1.45)
            if off < best:
                best, limb = off, number
    return limb


class Back:
    """The back of the hand, to lay things on."""

    def __init__(self, obj):
        self.tree = BVHTree.FromObject(obj, bpy.context.evaluated_depsgraph_get())

    def seat(self, x, z, up, size, tone, lift=0.1):
        at, normal, _, _ = self.tree.ray_cast(Vector((x, -12, z)), PALM)
        n = (normal - PALM * 0.8).normalized()
        y = (up - n * up.dot(n)).normalized()
        return (at + n * lift, size, Matrix((y.cross(n), y, n)).transposed().to_quaternion(), tone)


def sensors(back, chains):
    """Two rows of red keys down every finger. Bending lights them up one after the other."""
    seats = []
    for number, (joints, _) in enumerate(chains, 1):
        length = sum((b - a).length for a, b in zip(joints, joints[1:]))
        count = round((length - 0.9) / 0.37)
        for i in range(count):
            s = 0.1 + i * 0.37
            for a, b in zip(joints, joints[1:]):
                if s <= (b - a).length or b is joints[-1]:
                    break
                s -= (b - a).length
            d = (b - a).normalized()
            p = a + d * s
            across = d.cross(PALM).normalized()
            seats += [back.seat(p.x + across.x * o, p.z + across.z * o, d, 0.36, ACCENT + LIMB_STEP * number) for o in (-0.19, 0.19)]
    return seats


def wires(back, chains):
    seats = []
    for number, (joints, _) in enumerate(chains, 1):
        a = joints[0] + (joints[0] - joints[1]).normalized() * 0.35
        b = Vector((-0.75 + (number - 1) * 0.42, 0, -3.75))
        bow = Vector(((a.x + b.x) / 2 + (0.5 if number % 2 else -0.4), 0, (a.z + b.z) / 2 - 0.6))
        curve = [a.lerp(bow, t).lerp(bow.lerp(b, t), t) for t in (i / 60 for i in range(61))]
        last = None
        for p, q in zip(curve, curve[1:]):
            if last is None or (p - last).length >= 0.25:
                seats.append(back.seat(p.x, p.z, p - q, 0.22, ACCENT, 0.06))
                last = p
    return seats


def wrist_box():
    """The black box with the board in it."""
    dice = random.Random(3)
    flat = Matrix((Vector((1, 0, 0)), Vector((0, 0, 1)), -PALM)).transposed().to_quaternion()
    seats = []
    cols, rows, pitch = 9, 8, 0.42
    for i in range(cols):
        for j in range(rows):
            x, z = 0.1 + (i - (cols - 1) / 2) * pitch, -5.35 + (j - (rows - 1) / 2) * pitch
            if i in (0, cols - 1) or j in (0, rows - 1):
                seats.append((Vector((x, -2.7, z)), 0.45, flat, DEEP))
                continue
            part = dice.random()
            tone = LIGHT if part > 0.93 else EXTRA_2 if part > 0.76 else EXTRA
            seats.append((Vector((x, -2.4 - (0.16 if tone != EXTRA else 0), z)), 0.4, flat, tone))
    # The four walls, down to the wrist.
    for out, along, half, count in (
        (Vector((1, 0, 0)), Vector((0, 0, 1)), cols * pitch / 2, rows),
        (Vector((-1, 0, 0)), Vector((0, 0, 1)), cols * pitch / 2, rows),
        (Vector((0, 0, 1)), Vector((1, 0, 0)), rows * pitch / 2, cols),
        (Vector((0, 0, -1)), Vector((1, 0, 0)), rows * pitch / 2, cols),
    ):
        rot = Matrix((along.cross(out), along, out)).transposed().to_quaternion()
        for i in range(count):
            for y in (-2.45, -2.03, -1.61):
                at = Vector((0.1, y, -5.35)) + out * (half - 0.08) + along * (i - (count - 1) / 2) * pitch
                seats.append((at, 0.45, rot, DEEP))
    return seats


def filling():
    """Dark keys inside the hand, so no sky shines through between the ones on its skin."""
    seats = []
    for side in (-1, 1):
        rot = Matrix((Vector((-side, 0, 0)), Vector((0, 0, 1)), PALM * side)).transposed().to_quaternion()
        for i in range(-3, 4):
            for j in range(13):
                x, z = i * 0.85, -6.6 + j * 0.8
                if abs(x) < (1.8 if z < -4 else 3.0):
                    seats.append((Vector((x, 0.15 * side, z)), 1.0, rot, DEEP))
    return seats


def motors(back):
    """Three small motors on the back of the hand: a coin each, as on the real one."""
    seats = []
    for x, z in ((-1.75, 1.35), (0.05, 1.75), (1.8, 1.2)):
        seats.append(back.seat(x, z, Vector((0, 0, 1)), 0.42, EXTRA_2, 0.18))
        for i in range(8):
            a = 2 * math.pi * i / 8
            away = Vector((math.cos(a), 0, math.sin(a)))
            seats.append(back.seat(x + away.x * 0.42, z + away.z * 0.42, away, 0.32, EXTRA_2, 0.14))
    return seats


def build_glove():
    """Returns the keys, and the joints that they turn around."""
    chains = [(THUMB, 1.15)] + [(finger_joints(name), FINGERS[name][3][0]) for name in FINGERS]
    hand = glove_skin()
    back = Back(hand)
    tips = [joints[-1] for joints, _ in chains]

    def tone(i, c, n):
        if c.z < -6.0:
            return DEEP
        if n.y > 0.25 and min((c - tip).length for tip in tips) < 1.55:
            return EXTRA + LIMB_STEP * limb_at(c, chains)  # what feels the grip, inside the fingertips
        return BODY + LIMB_STEP * limb_at(c, chains)

    pitch = median_edge(hand.data)
    splits = {p.index: split_ratio([hand.data.vertices[i].co for i in p.vertices], pitch) for p in hand.data.polygons}
    # A little larger than their place, so no light shines through the hand.
    seats = [(c, s * 1.13, q, t) for c, s, q, t in seats_from(hand, tone, splits=splits)]
    seats += sensors(back, chains) + wires(back, chains) + wrist_box() + motors(back) + filling()
    rig = []
    for joints, _ in chains:
        d = (joints[1] - joints[0]).normalized()
        axis = d.cross(THUMB_BENDS_TO if joints is THUMB else PALM).normalized()
        web = lambda v: [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]
        rig.append({"joints": [web(j + HAND_AT) for j in joints], "axis": web(axis)})
    return [(c + HAND_AT, s, q, t) for c, s, q, t in seats], rig


def wanted(name):
    return ONLY in (None, name)


MANIFEST = os.path.join(OUT, "shapes.json")
manifest, rig = {}, None
if ONLY:
    with open(MANIFEST) as f:
        before = json.load(f)
    rig = before.get("rig")
    manifest = {k: n for k, n in before["counts"].items() if os.path.exists(os.path.join(OUT, f"{k}.bin"))}
if wanted("mawj"):
    export("mawj", build_mawj(), manifest)
if wanted("plant"):
    fresh, dry = build_plant()
    order = export("plant", fresh, manifest)
    export("thirst", dry, manifest, order)
if wanted("pan"):
    export("pan", build_pan(), manifest)
if wanted("snow"):
    high, low = build_snow()
    order = export("snow", high, manifest)
    export("snowfall", low, manifest, order)
if wanted("glove"):
    seats, rig = build_glove()
    export("glove", seats, manifest)
with open(MANIFEST, "w") as f:
    json.dump({"range": POS_RANGE, "scaleRange": SCALE_RANGE, "counts": manifest, "rig": rig}, f)
print("done", manifest)
