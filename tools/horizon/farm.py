"""blender -b --factory-startup --disable-autoexec -P farm.py"""
import bpy
from math import pi, atan, hypot
from random import Random
from pathlib import Path

bpy.ops.wm.read_factory_settings(use_empty=True)
rng = Random(7)
palette = {}


def piece(name, pos, size, color, angle=0):
    if name == 'hoop':
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=.5, depth=1)
    elif name == 'cap':
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=.5)
    else:
        bpy.ops.mesh.primitive_cube_add(size=1)
    obj = bpy.context.object
    obj.name = name
    obj.location = pos
    obj.scale = size
    obj.rotation_euler.y = angle
    if color not in palette:
        paint = bpy.data.materials.new(str(color))
        paint.diffuse_color = tuple((channel / 255)**2.2 for channel in bytes.fromhex(color))+(1,)
        palette[color] = paint
    obj.data.materials.append(palette[color])


white = 'f1dfb7'
tin = '434446'
piece('wall', (0,0,2), (11,18,6), '993126')
for i in range(44):
    x = i*.25-5.375
    h = 9 - max(0, abs(x)-3)*1.24 - min(3,abs(x))*.3
    piece('clapboard',(x,-9,h/2),(.247,.19,h),rng.choice(['912f21','a83727','9d3020']))
for s in [-1,1]:
    for x,z,w,h in [(1.5,8.55,3,.9),(4.4,6.36,2.8,3.48)]:
        for y in [-9.37,0]:
            piece('seam' if y else 'roof',(s*x,y,z),(hypot(w,h)+.18,.14 if y else 18.7,.2),
                  white if y else tin,s*atan(h/w))
    piece('trim',(5.49*s,-9.12,2.5),(.22,.16,5.2),white)
    piece('post',(2.5*s,-9.15,2.35),(.19,.18,4.7),white)
    piece('brace',(0,-9.22,2.25),(.18,.14,6.48),white,s*.83)
    piece('door',(s*1.25,-9.115,2.25),(2.45,.09,4.5),'662623')
    for i in range(6):
        piece('window',(s*5.51,i*2.7-7,3),(.1,1.4,1.27),'262830')
piece('trim',(0,-9.18,4.64),(5.4,.15,.21),white)
piece('hayloft',(0,-9.18,6.64),(2.28,.16,2.16),white)
piece('loft',(0,-9.27,6.63),(1.96,.08,1.82),'281f21')
piece('cupola',(0,0,9.6),(1.84,1.84,1.56),white)
piece('cap',(0,0,10.35),(2.72,2.72,1.5),tin)
for i in range(18):
    piece('hoop',(9,2,i*.78-.5),(5.2,5.2,.79),'b9b1a2')
    piece('hoop',(9,2,i*.78-.14),(5.29,5.29,.047),'605555')
piece('cap',(9,2,13.1),(5.46,5.46,4.5),'727477')
bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active = bpy.context.selected_objects[0]
bpy.ops.object.join()
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
path = str(Path(__file__).with_name('homestead.glb'))
bpy.ops.export_scene.gltf(filepath=path,export_animations=False)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=path)
print('Reimport dimensions', tuple(bpy.context.selected_objects[0].dimensions))
