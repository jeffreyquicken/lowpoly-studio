# Check render for a solved track: 1 m ground grid + 1.75 m poles, transparent PNGs to overlay on the clip with ffmpeg. Usage:
#   blender -b <solve.blend> --python tools/track/check.py -- <solve.blend> <pitch_deg> <cam_height_m> <out_dir>
# args after --: solve.blend pitch_deg cam_height out_dir
import bpy, sys, math
from mathutils import Matrix, Euler
a = sys.argv[sys.argv.index('--') + 1:]
pitch, height, out = float(a[1]), float(a[2]), a[3]
clip = bpy.data.movieclips[0]; T = clip.tracking; R = T.reconstruction
cams = {c.frame: c.matrix.copy() for c in R.cameras}
f0 = min(cams); M1inv = cams[f0].inverted()
sc = bpy.context.scene
cam_data = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_data); sc.collection.objects.link(cam); sc.camera = cam
w, h = clip.size; f = T.camera.focal_length_pixels
cam_data.sensor_fit = 'VERTICAL'; cam_data.sensor_height = 24; cam_data.lens = f * 24 / h
base = Matrix.Translation((0, 0, height)) @ Euler((math.radians(90 + pitch), 0, 0)).to_matrix().to_4x4()
for fr, M in cams.items():
    cam.matrix_world = base @ (M1inv @ M)
    cam.keyframe_insert('location', frame=fr); cam.keyframe_insert('rotation_euler', frame=fr)
mat = bpy.data.materials.new('g'); mat.use_nodes = True; nt = mat.node_tree; nt.nodes.clear()
em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (1, 0.15, 0.1, 1); em.inputs[1].default_value = 3
o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], o.inputs[0])
bpy.ops.mesh.primitive_grid_add(x_subdivisions=9, y_subdivisions=11, size=1, location=(0, 9, 0))
g = bpy.context.object; g.scale = (8, 10, 1); bpy.ops.object.transform_apply(scale=True); g.data.materials.append(mat)
mod = g.modifiers.new('w', 'WIREFRAME'); mod.thickness = 0.025
for x, y in ((-1.5, 5), (1.5, 7), (-0.5, 10)):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=1.75, location=(x, y, 0.875)); bpy.context.object.data.materials.append(mat)
sc.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'
sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = w // 2, h // 2
sc.frame_start, sc.frame_end = min(cams), max(cams)
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.render.filepath = out + '/'
bpy.ops.render.render(animation=True)
