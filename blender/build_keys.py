"""Models every keycap used on the site and exports them to public/ocean/keys.glb.

Run:  blender -b --factory-startup -P blender/build_keys.py -- public/ocean/keys.glb

Units: 1 Blender unit = one key pitch (19.05 mm on a real board). glTF export
flips Z-up to Y-up, so a key here points up along +Z and faces -Y (the typist).
"""
import math
import sys

import bmesh
import bpy
from mathutils import Vector

OUT = sys.argv[sys.argv.index("--") + 1]

bpy.ops.wm.read_factory_settings(use_empty=True)

BASE = 0.94  # footprint of the skirt
HEIGHT = 0.5
TOP_W, TOP_D = 0.70, 0.76  # flat of the top face
TOP_SHIFT = 0.03  # real caps lean away from the typist


def rounded_outline(half_w, half_d, radius, segments):
    """Counter-clockwise rounded rectangle, `segments` spans per corner."""
    points = []
    corners = [(1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)]
    for sx, sy, start in corners:
        cx, cy = sx * (half_w - radius), sy * (half_d - radius)
        for i in range(segments + 1):
            a = math.radians(start + 90 * i / segments)
            points.append((cx + radius * math.cos(a), cy + radius * math.sin(a)))
    return points


def iso_enter_outline(inset, radius, segments):
    """The upside-down L of an ISO Enter key: 1.5u on top, 1.25u below."""
    m = (1 - BASE) / 2 + inset
    x0, x1 = -0.75 + m, 0.75 - m
    notch = -0.5 + m
    y1, y0 = 1.0 - m, -1.0 + m
    ledge = 0.0 + m
    # (corner, incoming direction, outgoing direction, convex?)
    path = [
        ((x1, y1), 0, True),
        ((x0, y1), 90, True),
        ((x0, ledge), 180, True),
        ((notch, ledge), 90, False),
        ((notch, y0), 180, True),
        ((x1, y0), 270, True),
    ]
    points = []
    for (px, py), start, convex in path:
        for i in range(segments + 1):
            t = i / segments
            if convex:
                a = math.radians(start + 90 * t)
                quadrant = {0: (-1, -1), 90: (1, -1), 180: (1, 1), 270: (-1, 1)}[start]
                cx, cy = px + quadrant[0] * radius, py + quadrant[1] * radius
                points.append((cx + radius * math.cos(a), cy + radius * math.sin(a)))
            else:
                a = math.radians(90 - 90 * t)
                cx, cy = px - radius, py - radius
                points.append((cx + radius * math.cos(a), cy + radius * math.sin(a)))
    return points


def loft(name, rings, dish_rings, dish_depth, half_w):
    """Skins stacked outlines, then closes the top with a scooped (dished) cap."""
    bm = bmesh.new()
    rows = []
    for outline, z, shift in rings:
        rows.append([bm.verts.new((x, y + shift, z)) for x, y in outline])
    n = len(rows[0])
    for a, b in zip(rows, rows[1:]):
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((a[i], a[j], b[j], b[i]))

    top = rows[-1]
    centre = sum((v.co for v in top), Vector()) / n
    prev = top
    for k in range(1, dish_rings + 1):
        s = 1 - k / (dish_rings + 1)
        ring = []
        for v in top:
            p = centre + (v.co - centre) * s
            p.z = v.co.z - dish_depth * (1 - min(1, abs(p.x) / half_w) ** 2)
            ring.append(bm.verts.new(p))
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((prev[i], prev[j], ring[j], ring[i]))
        prev = ring
    mid = bm.verts.new((centre.x, centre.y, centre.z - dish_depth))
    for i in range(n):
        bm.faces.new((prev[i], prev[(i + 1) % n], mid))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    mesh.use_auto_smooth = True
    mesh.auto_smooth_angle = math.radians(180)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def keycap(name, corner, bevel_steps, dish_rings, dish=0.045):
    """A 1u cherry-profile cap. `corner`/`bevel_steps` control the poly budget."""
    rings = [(rounded_outline(BASE / 2, BASE / 2, 0.07, corner), 0.0, 0.0)]
    bevel = 0.055
    side_w, side_d = TOP_W / 2 + bevel, TOP_D / 2 + bevel
    for i in range(bevel_steps + 1):
        a = math.radians(90 * i / bevel_steps)
        w = side_w - bevel * (1 - math.cos(a))
        d = side_d - bevel * (1 - math.cos(a))
        z = HEIGHT - bevel + bevel * math.sin(a)
        rings.append((rounded_outline(w, d, 0.15 - 0.03 * (1 - math.cos(a)), corner), z, TOP_SHIFT))
    # A holding loop just under the bevel keeps the walls flat when shaded.
    rings.insert(1, (rounded_outline(side_w + 0.012, side_d + 0.012, 0.15, corner), HEIGHT - bevel - 0.05, TOP_SHIFT * 0.9))
    return loft(name, rings, dish_rings, dish, TOP_W / 2)


def iso_enter(name, corner=6, bevel_steps=5):
    rings = [(iso_enter_outline(0.0, 0.07, corner), 0.0, 0.0)]
    bevel = 0.055
    side = (BASE - TOP_W) / 2 - bevel
    rings.append((iso_enter_outline(side - 0.012, 0.13, corner), HEIGHT - bevel - 0.05, TOP_SHIFT * 0.9))
    for i in range(bevel_steps + 1):
        a = math.radians(90 * i / bevel_steps)
        inset = side + bevel * (1 - math.cos(a))
        z = HEIGHT - bevel + bevel * math.sin(a)
        rings.append((iso_enter_outline(inset, 0.13 - 0.02 * (1 - math.cos(a)), corner), z, TOP_SHIFT))
    bm = bmesh.new()
    rows = [[bm.verts.new((x, y + s, z)) for x, y in outline] for outline, z, s in rings]
    n = len(rows[0])
    for a, b in zip(rows, rows[1:]):
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((a[i], a[j], b[j], b[i]))
    cap = bm.faces.new(rows[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.triangulate(bm, faces=[cap])
    # Subdivide the flat, then scoop it along X like the other caps.
    top_z = HEIGHT - 1e-4
    for _ in range(3):
        edges = [e for e in bm.edges if all(v.co.z > top_z for v in e.verts) and not e.is_boundary and e.calc_length() > 0.12]
        bmesh.ops.subdivide_edges(bm, edges=edges, cuts=1, use_grid_fill=False)
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
    rim = {v for v in bm.verts if v.co.z > top_z and any(f.calc_center_median().z < top_z for f in v.link_faces)}
    for v in bm.verts:
        if v.co.z > top_z and v not in rim:
            d = min((v.co - r.co).length for r in rim)
            v.co.z -= 0.05 * min(1.0, d / 0.3) ** 0.8
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def beveled_box(name, w, d, h, bevel, segments, z=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    obj = bpy.context.active_object
    obj.name = obj.data.name = name
    obj.scale = (w, d, h)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for v in obj.data.vertices:
        v.co.z += z
    mod = obj.modifiers.new("b", "BEVEL")
    mod.width, mod.segments, mod.limit_method = bevel, segments, "ANGLE"
    bpy.ops.object.modifier_apply(modifier="b")
    for p in obj.data.polygons:
        p.use_smooth = True
    obj.data.use_auto_smooth = True
    obj.data.auto_smooth_angle = math.radians(40)
    return obj


def board_case():
    """Aluminium tray with a sunken plate, 15u x 6u inside."""
    outer = beveled_box("case", 16.1, 7.1, 1.15, 0.28, 6, z=-0.35)
    cutter = beveled_box("cut", 15.12, 6.12, 1.2, 0.1, 3, z=0.42)
    mod = outer.modifiers.new("cut", "BOOLEAN")
    mod.object, mod.operation, mod.solver = cutter, "DIFFERENCE", "EXACT"
    bpy.context.view_layer.objects.active = outer
    bpy.ops.object.modifier_apply(modifier="cut")
    bpy.data.objects.remove(cutter)
    for p in outer.data.polygons:
        p.use_smooth = True
    outer.data.use_auto_smooth = True
    outer.data.auto_smooth_angle = math.radians(35)
    return outer


def knob():
    """Knurled volume knob for the corner of the board."""
    bm = bmesh.new()
    teeth, rings = 48, []
    for z, r, knurl in [(0, .40, 0), (0.06, .43, .012), (0.46, .43, .012), (0.52, .41, 0), (0.55, .37, 0), (0.53, .33, 0)]:
        ring = []
        for i in range(teeth * 2):
            a = math.pi * i / teeth
            rr = r + (knurl if i % 2 else -knurl)
            ring.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), z)))
        rings.append(ring)
    n = teeth * 2
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("knob")
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    mesh.use_auto_smooth = True
    mesh.auto_smooth_angle = math.radians(32)
    obj = bpy.data.objects.new("knob", mesh)
    bpy.context.collection.objects.link(obj)
    return obj


parts = [
    keycap("key_far", corner=1, bevel_steps=1, dish_rings=0),
    keycap("key_near", corner=3, bevel_steps=2, dish_rings=1),
    keycap("key_hero", corner=10, bevel_steps=8, dish_rings=6),
    iso_enter("enter"),
    board_case(),
    knob(),
]
for obj in parts:
    obj.data.calc_loop_triangles()
    print(f"{obj.name:10s} {len(obj.data.loop_triangles):6d} tris")

bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(
    filepath=OUT,
    export_format="GLB",
    export_normals=True,
    export_texcoords=False,
    export_materials="NONE",
    export_apply=True,
    export_yup=True,
)
print("wrote", OUT)
