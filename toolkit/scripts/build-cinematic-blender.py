"""Build an editable layered Quick Draw shot in Blender, using original game assets.
Run: blender -b --factory-startup --python toolkit/scripts/build-cinematic-blender.py
Optional output: ... -- /path/to/ghost-shot.blend
"""
import bpy, math, sys
from pathlib import Path
root=Path(__file__).resolve().parents[2]
output=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else root/'toolkit'/'ghost-shot.blend'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=12
scene.render.resolution_x=960;scene.render.resolution_y=540;scene.render.resolution_percentage=100
scene.render.fps=24;scene.frame_start=1;scene.frame_end=96
scene.world.color=(.025,.025,.035)
def layer(name,path,uv,location,width,height,alpha=1):
    # XY planes viewed from positive Z; UV rectangles select the original sprite atlas.
    verts=[(-width/2,-height/2,0),(width/2,-height/2,0),(width/2,height/2,0),(-width/2,height/2,0)]
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],[(0,1,2,3)]);mesh.update()
    obj=bpy.data.objects.new(name,mesh);scene.collection.objects.link(obj);obj.location=location
    u0,v0,u1,v1=uv;uvs=mesh.uv_layers.new();coords=[(u0,v0),(u1,v0),(u1,v1),(u0,v1)]
    for i,coord in enumerate(coords):uvs.data[i].uv=coord
    mat=bpy.data.materials.new(name);mat.use_nodes=True;n=mat.node_tree.nodes;l=mat.node_tree.links;n.clear()
    tex=n.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(path),check_existing=True)
    emission=n.new('ShaderNodeEmission');trans=n.new('ShaderNodeBsdfTransparent');mix=n.new('ShaderNodeMixShader');mul=n.new('ShaderNodeMath');mul.operation='MULTIPLY';mul.inputs[1].default_value=alpha
    out=n.new('ShaderNodeOutputMaterial')
    l.new(tex.outputs['Color'],emission.inputs['Color']);l.new(tex.outputs['Alpha'],mul.inputs[0]);l.new(mul.outputs[0],mix.inputs[0]);l.new(trans.outputs[0],mix.inputs[1]);l.new(emission.outputs[0],mix.inputs[2]);l.new(mix.outputs[0],out.inputs['Surface'])
    obj.data.materials.append(mat);return obj,mul
asset=root/'quickdraw-cinematic'
# Center crop of midnight tile in the original 2×3 background atlas.
layer('Deadwood | Night',asset/'worlds.webp',(0.085,0.004,0.415,0.329),(0,0,0),18.7,10.52)
boe,_=layer('Boe',asset/'characters.webp',(1,0,2/3,0.5),(-4.4,-1.57,1),7.5,7.5)
ghost,fade=layer('Ghost of Deadwood',asset/'characters.webp',(1/3,0,2/3,0.5),(4.2,-1.57,1.1),7.5,7.5)
for frame,val in [(1,1),(20,1),(86,0),(96,0)]:
    fade.inputs[1].default_value=val;fade.inputs[1].keyframe_insert(data_path='default_value',frame=frame)
for frame,angle in [(1,0),(28,.012),(54,-.012),(80,.008),(96,0)]:
    boe.rotation_euler.z=angle;boe.keyframe_insert(data_path='rotation_euler',frame=frame)
bpy.ops.object.camera_add(location=(0,0,25));camera=bpy.context.object;camera.rotation_euler=(0,0,0);camera.data.type='ORTHO';scene.camera=camera
for frame,scale in [(1,18.1),(96,16.6)]:
    camera.data.ortho_scale=scale;camera.data.keyframe_insert(data_path='ortho_scale',frame=frame)
scene.frame_set(1)
scene.render.image_settings.file_format='PNG'
scene.render.filepath=str(output.with_suffix('.png'))
bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=str(output))
print('Created editable',output)
