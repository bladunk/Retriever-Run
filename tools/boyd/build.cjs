// Node 24, meshoptimizer 0.24.0 installed separately via NODE_PATH.
const fs = require('node:fs')
const {join} = require('node:path')
const {MeshoptEncoder:E,MeshoptDecoder:D} = require('meshoptimizer')
const {execFileSync} = require('node:child_process')
const tmp = fs.mkdtempSync(require('node:os').tmpdir()+'/boyd-')
const source = fs.readFileSync('src/assets/boyd.glb')
if (require('node:crypto').createHash('sha256').update(source).digest('hex') !==
    'ad8d6ac4c556a7169cd044f6d8e1c9605e56f8c2bc745a9f8bac027121183407') throw Error('Unexpected base model')
const end = 20+source.readUInt32LE(12)
const model = JSON.parse(source.subarray(20,end))
const bin = source.subarray(end+8)
const ext = 'EXT_meshopt_compression'
function pack(path,compressed) {
  const doc = structuredClone(model)
  // Blender seeds unkeyed channels from the first imported action.
  if (!compressed) doc.animations.sort((a,b)=>Number(b.name === "Idle")-Number(a.name === "Idle"))
  const chunks = []
  let offset = 0
  for (const [index,v] of doc.bufferViews.entries()) {
    const e = v.extensions?.[ext]
    const start = v.byteOffset || 0
    let data = bin.subarray(start,start+v.byteLength)
    if (v === doc.bufferViews[doc.images[0].bufferView]) data = fs.readFileSync(join(tmp,'palette.jpg'))
    if (e) {
      data = fs.readFileSync(join(tmp,String(index)))
      if (compressed) {
        data = (index >= firstShape || [8,10].includes(index)) ? E.encodeGltfBuffer(data,e.count,e.byteStride,e.mode) :
          bin.subarray(e.byteOffset,e.byteOffset+e.byteLength)
        Object.assign(e,{byteOffset:offset,byteLength:data.length})
      } else delete v.extensions
    }
    if (!compressed || !e) Object.assign(v,{buffer:0,byteOffset:offset,byteLength:data.length})
    const pad = Buffer.alloc((-data.length)&3)
    chunks.push(data,pad)
    offset += data.length+pad.length
  }
  doc.buffers[0].byteLength = offset
  if (!compressed) {
    doc.buffers.length = 1
    for (const key of ['extensionsUsed','extensionsRequired']) doc[key] = doc[key].filter(x=>x!==ext)
  }
  const json = JSON.stringify(doc)
  const header = Buffer.from(json+' '.repeat((-Buffer.byteLength(json))&3))
  const words = (...values)=>Buffer.from(new Uint32Array(values).buffer)
  fs.writeFileSync(path,Buffer.concat([words(0x46546c67,2,28+header.length+offset,header.length,0x4e4f534a),header,words(offset,0x004e4942),...chunks]))
}
const firstShape = model.bufferViews.length
function expressions() {
  const mesh = model.meshes[0]
  const names = ['Blink','Pant']
  mesh.extras = {...mesh.extras,targetNames:names}
  mesh.weights = [0,0]
  mesh.primitives[0].targets = names.map(name => {
    const view = structuredClone(model.bufferViews[8])
    view.byteOffset = model.buffers[1].byteLength
    model.buffers[1].byteLength += view.byteLength
    const bufferView = model.bufferViews.push(view)-1
    fs.copyFileSync(join(tmp,name),join(tmp,String(bufferView)))
    const bounds = JSON.parse(fs.readFileSync(join(tmp,name+'.json')))
    return {POSITION:model.accessors.push({...model.accessors[245],bufferView,...bounds})-1}
  })
}
async function build() {
  await Promise.all([D.ready,E.ready])
  for (const [i,v] of model.bufferViews.entries()) {
    const e = v.extensions?.[ext]
    if (!e) continue
    const raw = Buffer.alloc(v.byteLength)
    D.decodeGltfBuffer(raw,e.count,e.byteStride,bin.subarray(e.byteOffset,e.byteOffset+e.byteLength),e.mode,e.filter)
    fs.writeFileSync(join(tmp,String(i)),raw)
  }
  const v = model.bufferViews[model.images[0].bufferView]
  fs.writeFileSync(join(tmp,'base.jpg'),bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength))
  console.log(model.accessors.slice(245,248).map(a=>a.bufferView))
  execFileSync('python3',[join(__dirname,'sculpt.py')],{cwd:tmp,stdio:'inherit'})
  Object.assign(model.accessors[245],JSON.parse(fs.readFileSync(join(tmp,'bounds'))))
  expressions()
  pack(join(__dirname,'candidate.glb'),true)
  pack(join(tmp,'editable.glb'),false)
  console.log(tmp)
}
build()
