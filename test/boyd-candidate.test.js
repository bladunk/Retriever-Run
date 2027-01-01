import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { createLabradorRig } from '../src/lab-rig.js'
import { boydAppearance } from '../src/master-hunter.js'

// No image decode or GL context needed. Keep compressed geometry and clip loading real.
async function model(path) {
  const bytes = await readFile(new URL(path,import.meta.url))
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  let skin
  gltf.scene.traverse(node=>{ if (node.isSkinnedMesh) skin=node })
  return {skin,gltf,hash:createHash('sha256').update(bytes).digest('hex')}
}

test('17B retains the production fallback, joints, weights, UVs and clips',async t=>{
  globalThis.self = globalThis
  globalThis.createImageBitmap = async()=>({width:1,height:1,close(){}})
  t.after(()=>{ delete globalThis.self; delete globalThis.createImageBitmap })
  const base = await model('../src/assets/boyd.glb')
  const next = await model('../tools/boyd/candidate.glb')
  assert.equal(base.hash,'ad8d6ac4c556a7169cd044f6d8e1c9605e56f8c2bc745a9f8bac027121183407')
  assert.equal(next.hash,'d041be52605ca6e74b3fbcd799e96dd4f078c51b90d89f4345e6a566a2ba3da2')
  const contract = ({skin,gltf})=>({
    bones:skin.skeleton.bones.map(bone=>bone.name),
    inverse:skin.skeleton.boneInverses.map(bind=>bind.elements),
    clips:gltf.animations.map(clip=>clip.tracks.map(track=>[track.name,track.times,track.values])),
  })
  assert.deepEqual(contract(base),contract(next))
  const a=base.skin.geometry, b=next.skin.geometry
  assert.deepEqual(a.index.array,b.index.array)
  for (const key of ['skinIndex','skinWeight','uv'])
    assert.deepEqual(a.attributes[key].array,b.attributes[key].array)
  assert.ok(a.attributes.position.array.some((x,i)=>Math.abs(x-b.attributes.position.array[i])>100))
  assert.deepEqual(next.skin.morphTargetDictionary,{Blink:0,Pant:1})
  const rig = createLabradorRig(next.gltf,'boyd')
  t.after(()=>rig.dispose())
  for (const kit of ['signature','bandana','master']) {
    rig.appearance(boydAppearance(kit))
    rig.reset()
    for (const time of [0,1.75,2.3]) {
      rig.pose({time,dt:1/60,ground:0,stride:time*12,idle:true,turn:0,
        airborne:false,jumpPhase:0,landing:0,sliding:0})
      rig.root.updateMatrixWorld()
      const [blink,pant] = next.skin.morphTargetInfluences
      assert.equal(blink,time===1.75?1:0)
      assert.ok(pant>=0 && pant<=1)
      for (const bone of next.skin.skeleton.bones) assert.ok(bone.matrixWorld.elements.every(Number.isFinite))
    }
  }
})
