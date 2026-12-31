"""blender -b --factory-startup --disable-autoexec -P tools/boyd/master.py -- editable.glb output.blend"""
import sys
import bpy

source, target = sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=source, merge_vertices=True)
dog = max((o for o in bpy.context.scene.objects if o.type == 'MESH'),
          key=lambda o: len(o.data.vertices))
dog.name = 'Boyd 17B | working sculpt'
print('Shape keys', list(dog.data.shape_keys.key_blocks.keys()))
print('Actions', [a.name for a in bpy.data.actions])
sub = dog.modifiers.new('Portrait smoothing', 'SUBSURF')
sub.levels = 0
sub.render_levels = 2
for ob in bpy.context.scene.objects:
    ob.select_set(ob == dog)
bpy.context.view_layer.objects.active = dog
# Blender imports the first action as Gallop. Frame 1 of Idle is the studio pose.
from mathutils import Vector
from pathlib import Path

scene = bpy.context.scene
dog.parent.animation_data.action = next(a for a in bpy.data.actions if a.name.startswith('Idle_'))
scene.frame_set(1)
for ob in scene.objects:
    if ob.type == 'MESH' and ob != dog:
        ob.hide_render = True
        ob.hide_set(True)
scene.render.engine = 'CYCLES'
scene.cycles.samples = 6
scene.cycles.max_bounces = 3
scene.cycles.use_denoising = False
scene.render.resolution_percentage = 100
scene.render.resolution_x = 960
scene.render.resolution_y = 640
scene.world = bpy.data.worlds.new('Diffuse daylight')
scene.world.color = (.48,.51,.56)

tree = dog.active_material.node_tree
shader = tree.nodes['Principled BSDF']
shader.inputs['Roughness'].default_value = .79
shader.inputs['Sheen Weight'].default_value = .13
noise = tree.nodes.new('ShaderNodeTexNoise')
noise.location = (-790,-340)
noise.inputs['Scale'].default_value = 530
noise.inputs['Detail'].default_value = 2
bump = tree.nodes.new('ShaderNodeBump')
bump.location = (-475,-340)
bump.inputs['Distance'].default_value = .002
bump.inputs['Strength'].default_value = .26
tree.links.new(noise.outputs['Fac'],bump.inputs['Height'])
tree.links.new(bump.outputs['Normal'],shader.inputs['Normal'])
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,0))
plane = bpy.context.object
plane.name = 'Studio floor'
floor = bpy.data.materials.new('Warm grey')
floor.diffuse_color = (.22,.24,.23,1)
plane.data.materials.append(floor)

def aim(obj, point):
    obj.rotation_euler = (Vector(point)-obj.location).to_track_quat('-Z','Y').to_euler()

for loc, energy, size in [((4,-5,7),780,5),((-4,-2,4),350,4),((0,4,6),480,4)]:
    bpy.ops.object.light_add(type='AREA',location=loc)
    lamp = bpy.context.object
    lamp.data.energy = energy
    lamp.data.size = size
    aim(lamp,(0,0,1.4))

for name, loc, point, lens in [('Profile',(10,-.8,2.5),(0,0,1.42),56),
                               ('Portrait',(1.64,-5.1,2.61),(-.11,-2,2.31),78)]:
    bpy.ops.object.camera_add(location=loc)
    camera = bpy.context.object
    camera.name = name
    camera.data.lens = lens
    aim(camera,point)
    scene.camera = camera
    if '--render-study' in sys.argv:
        scene.render.filepath = str(Path(target).with_name(name+'.png'))
        bpy.ops.render.render(write_still=True)
scene.render.filepath = '//portrait.png'
bpy.ops.object.select_all(action='DESELECT')
dog.select_set(True)
bpy.context.view_layer.objects.active = dog
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=target,compress=True)
