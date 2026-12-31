// Run from a repository root. Only animation is timed, never GL or file I/O.
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

const src = resolve(process.argv[2] ?? 'src')
const { createLabradorRig } = await import(pathToFileURL(resolve(src, 'lab-rig.js')))
const { gearAppearance } = await import(pathToFileURL(resolve(src, 'kennel-material.js')))
globalThis.self = globalThis
globalThis.createImageBitmap = async () => ({ width:1, height:1, close() {} })

for (const breed of ['lab','boyd']) {
  const file = await readFile(resolve(src, 'assets', breed === 'lab' ? 'labrador.glb' : 'boyd.glb'))
  const model = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '')
  const rig = createLabradorRig(model, breed)
  rig.appearance(gearAppearance())
  rig.root.updateMatrixWorld(true)
  let skin
  rig.root.traverse(node => { if (node.isSkinnedMesh) skin = node })
  const { position, skinIndex } = skin.geometry.attributes
  const pads = new Map()
  const p = new Vector3()
  // Group the lowest bind vertices by their primary toe bone. Do not count
  // the ankle or IK handles as separate footfalls.
  for (let i = 0; i < position.count; i++) {
    const name = skin.skeleton.bones[skinIndex.getX(i)].name
    if (!/^FFB?[LR]$/.test(name)) continue
    skin.getVertexPosition(i,p).applyMatrix4(skin.matrixWorld)
    if (p.y >= .11) continue
    if (!pads.has(name)) pads.set(name, [])
    pads.get(name).push(i)
  }
  if (pads.size !== 4) throw Error('Missing toe weights')
  const sample = indices => {
    let y = Infinity, z = 0
    for (const i of indices) {
      skin.getVertexPosition(i,p).applyMatrix4(skin.matrixWorld)
      y = Math.min(y,p.y)
      z += p.z
    }
    return [y,z/indices.length]
  }
  for (const speed of [11,14,20]) {
    rig.reset()
    const dt = 1 / (120 * (1.84 + (speed - 11) * .061))
    const pose = { dt, speed, ground:0, turn:0, airborne:false, jumpPhase:1, sliding:0, idle:false, landing:0 }
    function step(i) {
      pose.time = i * dt
      pose.stride = i / 120 * Math.PI * 2
      rig.pose(pose)
    }
    for (let i = 0; i < 120; i++) step(i)
    const frames = Array.from({length:120}, (_,i) => {
      step(i)
      rig.root.updateMatrixWorld(true)
      return Array.from(pads.values(),sample)
    })
    let slipM = 0, samples = 0
    frames.forEach((frame,i) => frame.forEach(([y,z],j) => {
      const [prev,last] = frames[(i+119)%120][j]
      if (Math.max(y,prev) < .055) {
        samples++
        slipM += Math.abs(z - last - speed * dt)
      }
    }))
    const times = []
    for (let n = 0; n < 7; n++) {
      const start = process.cpuUsage()
      for (let i = 0; i < 480; i++) step(i)
      const { user, system } = process.cpuUsage(start)
      times.push((user+system)/480000)
    }
    console.log(JSON.stringify({ breed,speed,samples,slipM,slipMps:slipM/(samples*dt),
      poseCpuMs:times.sort((a,b)=>a-b)[3],bones:skin.skeleton.bones.length,vertices:position.count }))
  }
  rig.dispose()
}
