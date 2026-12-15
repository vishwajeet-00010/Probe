"""Probe study for Blender 4.x. Run with --background --factory-startup."""
import argparse
from math import cos, pi, sin
from pathlib import Path
import sys

import bpy
from mathutils import Vector

parser = argparse.ArgumentParser()
parser.add_argument("--output", type=Path, default=Path("test-results/cycles"))
parser.add_argument("--preview", action="store_true")
parser.add_argument("--samples", type=int, default=48)
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
if not bpy.app.background:
    raise RuntimeError("Use a fresh background process for this generator")
args.output.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = args.samples
scene.cycles.use_denoising = True
scene.render.resolution_x = scene.render.resolution_y = 960
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.frame_start, scene.frame_end = 1, 96
scene.world = bpy.data.worlds.new("Softbox")
scene.world.color = (0.52, 0.55, 0.55)


def material(name, rgb, rough=0.27, transmission=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    node = mat.node_tree.nodes.get("Principled BSDF")
    node.inputs["Base Color"].default_value = (*rgb, 1)
    node.inputs["Roughness"].default_value = rough
    node.inputs["Transmission Weight"].default_value = transmission
    node.inputs["IOR"].default_value = 1.48
    return mat


glass = material("Glass", (0.89, 0.99, 0.94), 0.07, 0.96)
green = material("Shell", (0.005, 0.075, 0.039))
mint = material("Gasket", (0.27, 0.8, 0.48), 0.41)
cream = material("Print", (0.96, 1, 0.93))
red = material("Skin", (0.61, 0.017, 0.009))
gold = material("Seeds", (0.89, 0.48, 0.12))
leaf = material("Leaf", (0.047, 0.22, 0.007), 0.49)
orange = material("Citrus", (1, 0.21, 0.008), 0.44)


def group(name, parent=None):
    obj = bpy.data.objects.new(name, None)
    scene.collection.objects.link(obj)
    obj.parent = parent
    return obj


root = group("Turntable")
lid, seal, fruit, base = [group(name, root) for name in ("Lid", "Seal", "Fruit", "Base")]


def finish(obj, parent, mat, bevel):
    obj.data.materials.append(mat)
    obj.parent = parent
    if bevel:
        mod = obj.modifiers.new("Rounded edges", "BEVEL")
        mod.width, mod.segments = bevel, 5
        obj.modifiers.new("Soft normals", "WEIGHTED_NORMAL")
    return obj


def block(parent, center, size, mat, radius):
    bpy.ops.mesh.primitive_cube_add(size=1, location=center)
    obj = bpy.context.object
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, parent, mat, radius)


def wall(parent, width, depth, height, z, radius, gauge, mat):
    # Four nested rounded rectangles. Sweep a closed section around the perimeter.
    points, faces = [], []
    count = 36
    for inset, level in ((0, z), (0, z+height), (gauge, z+height), (gauge, z)):
        for corner in range(4):
            x = (width/2-radius) * (1 if corner in (0, 3) else -1)
            y = (depth/2-radius) * (1 if corner in (0, 1) else -1)
            for j in range(9):
                a = pi/2 * (corner+j/8)
                points.append((x+(radius-inset)*cos(a), y+(radius-inset)*sin(a), level))
    for k in range(4):
        for j in range(count):
            u, v = k*count, ((k+1) % 4)*count
            n = (j+1) % count
            faces.append((u+j, u+n, v+n, v+j))
    mesh = bpy.data.meshes.new(parent.name)
    mesh.from_pydata(points, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(parent.name, mesh)
    scene.collection.objects.link(obj)
    finish(obj, parent, mat, 0.012)


wall(base, 3.56, 2.4, 1.23, -0.76, 0.28, 0.055, glass)
wall(base, 3.62, 2.46, 0.075, 0.45, 0.28, 0.10, glass)
block(base, (0, 0, -0.74), (3.44, 2.29, 0.10), glass, 0.045)
wall(seal, 3.65, 2.49, 0.09, 0.53, 0.24, 0.12, mint)
block(lid, (0, 0, 0.725), (3.74, 2.6, 0.19), green, 0.09)
wall(lid, 3.64, 2.5, 0.06, 0.8, 0.25, 0.12, green)
for side in (-1, 1):
    block(lid, (1.87*side, 0, 0.61), (0.16, 1.04, 0.36), green, 0.06)
    block(lid, (1.95*side, 0, 0.56), (0.03, 0.75, 0.04), mint, 0.01)
for i in (-1, 0, 1):
    block(lid, (i*0.18, 0, 0.825), (0.11, 0.11, 0.02), cream, 0.009)
bpy.ops.object.text_add(location=(0, -1.21, -0.32), rotation=(pi/2, 0, 0))
word = bpy.context.object
word.data.body, word.data.align_x, word.data.size = "Probe", "CENTER", 0.53
finish(word, base, cream, 0)

# Linked meshes keep the cost of the seeds independent of mesh subdivision.
bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20)
template = bpy.context.object
for face in template.data.polygons:
    face.use_smooth = True
shapes = {}


def oval(parent, location, scale, mat):
    if mat.name not in shapes:
        mesh = template.data.copy()
        mesh.materials.append(mat)
        if mat == red:
            for v in mesh.vertices:
                v.co.x *= 1 + 0.32*v.co.z
                v.co.y *= 1 + 0.32*v.co.z
        shapes[mat.name] = mesh
    obj = bpy.data.objects.new(mat.name, shapes[mat.name])
    scene.collection.objects.link(obj)
    obj.parent, obj.location, obj.scale = parent, location, scale
    return obj


for i in range(30):
    item = group("Produce", fruit)
    item.location = ((i % 5-2)*0.65, (i//5 % 3-1)*0.68, -0.39 if i < 15 else 0.09)
    item.rotation_euler = (0.25*sin(i), 0.46*cos(i), i*0.64)
    if i % 4 == 1:
        oval(item, (0, 0, 0), (0.32, 0.32, 0.31), orange)
        continue
    oval(item, (0, 0, 0), (0.298, 0.298, 0.356), red)
    for j in range(48):
        a, v = j*2.4, j/27-0.86
        r = 0.298*(1+0.32*v)*(1-v*v)**0.5
        oval(item, (r*cos(a), r*sin(a), v*0.356), (0.009, 0.009, 0.019), gold)
    for j in range(5):
        a = 2*pi*j/5
        oval(item, (0.09*cos(a), 0.09*sin(a), 0.34), (0.14, 0.054, 0.018), leaf).rotation_euler.z = a
bpy.data.objects.remove(template, do_unlink=True)


def aim(obj):
    obj.rotation_euler = (-Vector(obj.location)).to_track_quat("-Z", "Y").to_euler()


for location, power, size in [((-4, -4, 6), 640, 5), ((4, 2, 4), 480, 3), ((1, -5, 1), 110, 4)]:
    bpy.ops.object.light_add(type="AREA", location=location)
    light = bpy.context.object
    light.data.energy, light.data.size = power, size
    aim(light)
bpy.ops.object.camera_add(location=(0, -11, 4))
scene.camera = cam = bpy.context.object
cam.data.lens = 67
for frame in ((1, 48, 96) if args.preview else range(1, 97)):
    scene.frame_set(frame)
    p = (frame-1)/95
    root.rotation_euler = (0.035, 0.12-0.22*p, -0.66+1.17*p)
    root.location.z = -0.32*p
    lid.location.z, seal.location.z = 1.38*p, 0.81*p
    lid.rotation_euler = (-0.12*p, -0.075*p, 0)
    fruit.location.z, base.location.z = 0.31*p, -0.62*p
    cam.location = (0, -10.95+0.47*p, 3.65-0.65*p)
    aim(cam)
    scene.render.filepath = str(args.output.resolve() / f"{frame-1}.png")
    bpy.ops.render.render(write_still=True)
