"""Measure an unpacked, trusted study GLB in Blender. No mesh export or rendering.

blender --background --factory-startup --disable-autoexec -t 1 --python-exit-code 1 \
  --python tools/forge/rig-arc.py -- /tmp/study/labrador-study.glb /tmp/gait.json
"""
import json
from pathlib import Path
import sys

import bpy

source, out = map(Path, sys.argv[sys.argv.index('--') + 1:])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(source))
scene = bpy.context.scene
rig, = [o for o in scene.objects if o.type == 'ARMATURE']
mesh = max((o for o in scene.objects if o.type == 'MESH'), key=lambda o: len(o.data.vertices))
joints = ['Body', 'Head', 'Ear4.L', 'Tail6', 'FrontLowerLeg.L', 'BackLowerLeg.L']
study = dict(name=source.name, host=bpy.app.version_string, fps=scene.render.fps,
             units='Blender import, before game scale, IK, clip blending and procedural offsets',
             bones=len(rig.pose.bones), vertices=len(mesh.data.vertices), clips={})
for track in rig.animation_data.nla_tracks:
    track.mute = True
for action in bpy.data.actions:
    rig.animation_data.action = action
    start, end = map(int, action.frame_range)
    samples = []
    for frame in range(start, end + 1):
        scene.frame_set(frame)
        samples.append({j:[round(v, 5) for v in rig.matrix_world @ rig.pose.bones[j].tail] for j in joints})
    study['clips'][action.name] = dict(start=start, end=end, samples=samples)
with out.open('x') as file:
    json.dump(study, file, separators=(',', ':'))
    file.write('\n')
