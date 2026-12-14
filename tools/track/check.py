# Check render for a solved track: 1 m ground grid + 1.75 m poles, transparent PNGs to overlay on the clip with ffmpeg. Usage:
#   blender -b <solve.blend> --python tools/track/check.py -- <solve.blend> <pitch_deg|auto> <cam_height_m> <out_dir>
# Optional 5th arg <camera.glb>[@fps]: also export the solved camera as glTF (animated, Y up) for the engine.
# pitch_deg: tripod solve (ground from eye height + horizon). auto: moving camera, ground fitted through the tracked points.
# args after --: solve.blend pitch_deg cam_height out_dir
import bpy, sys, math
from mathutils import Matrix, Euler, Vector
a = sys.argv[sys.argv.index('--') + 1:]
pitch_arg, height, out = a[1], float(a[2]), a[3]
clip = bpy.data.movieclips[0]; T = clip.tracking; R = T.reconstruction
cams = {c.frame: c.matrix.copy() for c in R.cameras}
f0 = min(cams); M1inv = cams[f0].inverted()
sc = bpy.context.scene
cam_data = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_data); sc.collection.objects.link(cam); sc.camera = cam
w, h = clip.size; f = T.camera.focal_length_pixels
cam_data.sensor_fit = 'VERTICAL'; cam_data.sensor_height = 24; cam_data.lens = f * 24 / h
if pitch_arg != 'auto':
    # tripod: no depth. Ground from eye height + horizon (pitch of the first frame).
    base = Matrix.Translation((0, 0, height)) @ Euler((math.radians(90 + float(pitch_arg)), 0, 0)).to_matrix().to_4x4()
    place = lambda C: base @ C
else:
    # moving camera: fit the ground plane through the tracked points (RANSAC, normal near the first camera's up),
    # scale so the first camera sits `height` m above it.
    import random
    random.seed(1)
    pts_all = [M1inv @ Vector(t.bundle) for t in T.tracks if t.has_bundle]
    # floor candidates: points that project into the lower middle of the first frame (camera looks down -Z, +Y up),
    # like Blender's 'set floor' from tracks on the floor; walls and facades stay out
    def img(p): return (f * p.x / -p.z, f * p.y / -p.z) if p.z < 0 else (1e9, 1e9)
    pts = [p for p in pts_all if abs(img(p)[0]) < 0.3 * w and img(p)[1] < -0.12 * h]
    print('FLOOR_CANDIDATES', len(pts), 'of', len(pts_all))
    up_cam = Vector((0, 1, 0)); best = (0, None)
    med = sorted(p.length for p in pts)[len(pts) // 2]; tol = 0.015 * med
    for _ in range(4000):
        a_, b_, c_ = random.sample(pts, 3); n = (b_ - a_).cross(c_ - a_)
        if n.length < 1e-9: continue
        n.normalize(); n = n if n.dot(up_cam) > 0 else -n
        if n.dot(up_cam) < math.cos(math.radians(40)): continue
        d = -n.dot(a_)
        if d <= 0: continue                                  # camera (origin) must be above the plane
        inl = sum(1 for p in pts if abs(n.dot(p) + d) < tol)
        if inl > best[0]: best = (inl, (n, d))
    n, d = best[1]
    print('GROUND', best[0], 'of', len(pts), 'inliers; cam height (solve units)', round(d, 4))
    s_ = height / d
    fwd = Vector((0, 0, -1)); fwd = (fwd - n * fwd.dot(n)).normalized()
    Rw = Matrix((fwd.cross(n).normalized(), fwd, n))                              # cam1 coords -> world (x right, y forward, z up)
    foot = -n * d                                                                   # point on the ground under camera 1
    def place(C):
        loc = Rw @ (C.translation - foot) * s_
        rot = (Rw @ C.to_3x3()).to_4x4()
        return Matrix.Translation(loc) @ rot
for fr, M in cams.items():
    cam.matrix_world = place(M1inv @ M)
    cam.keyframe_insert('location', frame=fr); cam.keyframe_insert('rotation_euler', frame=fr)
print('CAM_FIRST', [round(v, 3) for v in place(M1inv @ cams[min(cams)]).translation], 'CAM_LAST', [round(v, 3) for v in place(M1inv @ cams[max(cams)]).translation])
if len(a) > 4:                                            # optional: camera.glb for the engine (glTF, Y up), sampled per frame
    sc.render.fps = int(a[4].split('@')[1]) if '@' in a[4] else 30
    sc.frame_start, sc.frame_end = min(cams), max(cams)
    sc.render.resolution_x, sc.render.resolution_y = w, h
    for o in bpy.data.objects: o.select_set(o == cam)
    bpy.context.view_layer.objects.active = cam
    bpy.ops.export_scene.gltf(filepath=a[4].split('@')[0], export_format='GLB', use_selection=True, export_cameras=True,
                              export_animations=True, export_force_sampling=True, export_yup=True)
    print('GLB', a[4])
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
