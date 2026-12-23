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


def wanted(name):
    return ONLY in (None, name)


MANIFEST = os.path.join(OUT, "shapes.json")
manifest = {}
if ONLY:
    with open(MANIFEST) as f:
        manifest = {k: n for k, n in json.load(f)["counts"].items() if os.path.exists(os.path.join(OUT, f"{k}.bin"))}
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
with open(MANIFEST, "w") as f:
    json.dump({"range": POS_RANGE, "scaleRange": SCALE_RANGE, "counts": manifest}, f)
print("done", manifest)
