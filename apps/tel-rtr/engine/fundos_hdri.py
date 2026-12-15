"""Vistas da rua real (HDRI Poly Haven, CC0) em vários ângulos → out/macaco/fundos/v{i}.jpg (1080x1920).
Só o ambiente, sem geometria: render instantâneo."""
import bpy, math, os
OUT = os.path.abspath("out/macaco/fundos")
HDR = os.path.abspath("engine/3d/assets/ph/pretville_street_8k.hdr")
sc = bpy.context.scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
sc.render.engine = "CYCLES"; sc.cycles.samples = 1; sc.cycles.device = "CPU"
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 88
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
nt = w.node_tree; env = nt.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(HDR)
nt.links.new(env.outputs[0], nt.nodes["Background"].inputs[0])
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 20
for i, yaw in enumerate([-133, -100, -70, -160, 160, 120, 60, 20]):
    cam.rotation_euler = (math.radians(84), 0, math.radians(yaw))
    sc.render.filepath = f"{OUT}/v{i}.jpg"; bpy.ops.render.render(write_still=True)
