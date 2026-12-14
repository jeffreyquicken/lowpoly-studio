# Camera track of a clip in Blender, headless (decision 0004). Usage:
#   blender -b --factory-startup --python tools/track/solve.py -- <frames_dir> <first> <last> <tripod 0|1> <focal_px guess> <out.json>
# Writes out.json (per-frame camera matrices, solved focal, error) + out.blend (clip + tracks, input for check.py).
# Auto-detects features every 15 frames, tracks forward, solves, then drops tracks with high error and re-solves (8 -> 1.5 px) until under 0.5 px.
# args after --: frames_dir first_frame last_frame tripod(0/1) focal_px out_json
import bpy, sys, json, glob, os
a = sys.argv[sys.argv.index('--') + 1:]
frames, f0, f1, tripod, focal, out = a[0], int(a[1]), int(a[2]), a[3] == '1', float(a[4]), a[5]
first = sorted(glob.glob(os.path.join(frames, '*.jpg')))[0]
clip = bpy.data.movieclips.load(first)
sc = bpy.context.scene; sc.frame_start, sc.frame_end = f0, f1
win = bpy.context.window_manager.windows[0]; area = win.screen.areas[0]; area.type = 'CLIP_EDITOR'
sp = area.spaces.active; sp.clip = clip
region = [r for r in area.regions if r.type == 'WINDOW'][0]
T = clip.tracking; S = T.settings
S.default_pattern_size, S.default_search_size, S.default_motion_model, S.default_correlation_min = 21, 121, 'Affine', 0.8

T.camera.focal_length_pixels = focal
S.use_tripod_solver = tripod
for k in ('refine_intrinsics_focal_length',):
    if hasattr(S, k): setattr(S, k, True)
with bpy.context.temp_override(window=win, area=area, region=region, edit_movieclip=clip):
    for start in range(f0, f1, 15):                       # re-detect every 15 frames, track forward
        sc.frame_current = start; sp.clip_user.frame_current = start
        bpy.ops.clip.select_all(action='DESELECT')
        bpy.ops.clip.detect_features(placement='FRAME', margin=20, threshold=0.05, min_distance=70)
        bpy.ops.clip.track_markers(backwards=False, sequence=True)
        print('TRACKED from', start, 'tracks', len(T.tracks), flush=True)
    print('TRACKS', len(T.tracks))
    bpy.ops.clip.clean_tracks(frames=10, error=0, action='DELETE_TRACK')
    print('TRACKS_CLEAN', len(T.tracks))
    O = T.objects[0]; O.keyframe_a, O.keyframe_b = f0, min(f1, f0 + 30)
    if not tripod and hasattr(S, 'use_keyframe_selection'): S.use_keyframe_selection = True   # let Blender pick keyframes with enough parallax
    print('SOLVING', flush=True); bpy.ops.clip.solve_camera()
    print('FIRST', round(T.reconstruction.average_error, 3), flush=True)
    for err in (8, 5, 3, 2, 1.5):                         # standard clean-up: drop tracks with high reprojection error, re-solve
        bpy.ops.clip.clean_tracks(frames=10, error=err, action='DELETE_TRACK'); bpy.ops.clip.solve_camera()
        print('ITER', err, len(T.tracks), round(T.reconstruction.average_error, 3), round(T.camera.focal_length_pixels, 1))
        if T.reconstruction.is_valid and T.reconstruction.average_error < 0.5: break   # good enough: more cleaning can make it worse
R = T.reconstruction
print('SOLVED', R.is_valid, 'ERROR', round(R.average_error, 3), 'CAMS', len(R.cameras), 'FOCAL', round(T.camera.focal_length_pixels, 1))
json.dump({'w': clip.size[0], 'h': clip.size[1], 'focal_px': T.camera.focal_length_pixels, 'error': R.average_error,
           'cameras': [{'frame': c.frame, 'matrix': [list(r) for r in c.matrix]} for c in R.cameras],
           'points': [list(t.bundle) for t in T.tracks if t.has_bundle]}, open(out, 'w'))
bpy.ops.wm.save_as_mainfile(filepath=out.replace('.json', '.blend'))
