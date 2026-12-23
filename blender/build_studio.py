"""Lights a small photo studio and bakes it to an equirect HDR for reflections.

Run:  blender -b --factory-startup -P blender/build_studio.py -- public/ocean/studio.hdr
"""
import math
import sys

import bpy
from mathutils import Vector

OUT = sys.argv[sys.argv.index("--") + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def panel(location, size, colour, strength):
    bpy.ops.mesh.primitive_plane_add(size=1, location=location)
    obj = bpy.context.active_object
    obj.scale = (size[0], size[1], 1)
    obj.rotation_euler = (-Vector(location)).to_track_quat("Z", "Y").to_euler()
    mat = bpy.data.materials.new("panel")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    nodes.clear()
    emit = nodes.new("ShaderNodeEmission")
    emit.inputs[0].default_value = (*colour, 1)
    emit.inputs[1].default_value = strength
    out = nodes.new("ShaderNodeOutputMaterial")
    mat.node_tree.links.new(emit.outputs[0], out.inputs[0])
    obj.data.materials.append(mat)


def room():
    bpy.ops.mesh.primitive_uv_sphere_add(radius=14, segments=48, ring_count=24)
    obj = bpy.context.active_object
    mat = bpy.data.materials.new("room")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.62, 0.58, 0.72, 1)
    bsdf.inputs["Roughness"].default_value = 1
    obj.data.materials.append(mat)


room()
panel((0, 0, 9), (9, 7), (1.0, 0.98, 1.0), 6.0)  # overhead softbox
panel((-9, -3, 4), (3, 8), (1.0, 0.93, 0.86), 9.0)  # warm strip, camera left
panel((9, -2, 3), (2.2, 8), (0.80, 0.84, 1.0), 7.0)  # cool strip, camera right
panel((0, 10, 3), (12, 2.2), (0.93, 0.84, 1.0), 6.0)  # rim behind the subject
panel((0, 0, -9), (14, 14), (0.55, 0.40, 0.85), 0.5)  # violet bounce off the sea

cam = bpy.data.cameras.new("pano")
cam.type = "PANO"
obj = bpy.data.objects.new("pano", cam)
obj.rotation_euler = (math.radians(90), 0, 0)
scene.collection.objects.link(obj)
scene.camera = obj
scene.render.engine = "CYCLES"
cam.cycles.panorama_type = "EQUIRECTANGULAR"
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "OPTIX"
prefs.get_devices()
for d in prefs.devices:
    d.use = True
scene.cycles.device = "GPU"
scene.cycles.samples = 256
scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y = 256, 128
scene.render.image_settings.file_format = "HDR"
scene.render.filepath = OUT
scene.view_settings.view_transform = "Raw"
bpy.ops.render.render(write_still=True)
