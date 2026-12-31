// Validate the offline viewer and export the body in a single evaluated pose.
import {chromium} from 'playwright'
import {readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'

const dir=resolve(process.argv[2])
const browser=await chromium.launch({executablePath:process.env.FIELD_CHROMIUM,args:['--enable-unsafe-swiftshader']})
try {
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e))
  await page.setContent(await readFile(resolve(dir,'Viewer.html'),'utf8'),{timeout:90000})
  await page.waitForFunction(()=>window.review,null,{timeout:60000})
  console.log(await page.evaluate(async()=>{
    const timings=[]
    for (const dog of ['boyd','candidate','boyd','candidate','boyd','candidate']) {
      const start=performance.now()
      await review.load(dog)
      const ms=performance.now()-start
      review.frame(.3,.1,'idle',90)
      timings.push({dog,ms,...review.renderer.info.memory})
    }
    return timings
  }))
  await page.goto('http://127.0.0.1:8044/tools/retriever.html?inspect')
  await page.waitForFunction(()=>window.review,null,{timeout:60000})
  const data=await page.evaluate(async()=>{
    const T=await import('three')
    const {USDZExporter}=await import('three/addons/exporters/USDZExporter.js')
    await review.load('candidate')
    review.frame(.5,1,'idle',90)
    let body
    review.rig.root.traverse(node=>{if(node.morphTargetDictionary?.Blink!=null) body=node})
    const geo=new T.BufferGeometry()
    const p=new T.Vector3()
    const points=[]
    const src=body.geometry
    for(let i=0;i<src.attributes.position.count;i++){
      body.getVertexPosition(i,p).applyMatrix4(body.matrixWorld).multiplyScalar(.5)
      points.push(p.x,p.y,p.z)
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geo.setIndex(src.index)
    const uv=new T.BufferAttribute(new Float32Array(src.attributes.uv.count*2),2)
    for(let i=0;i<uv.count;i++) uv.setXY(i,src.attributes.uv.getX(i),src.attributes.uv.getY(i))
    geo.setAttribute('uv',uv)
    geo.computeVertexNormals()
    const scene=new T.Scene()
    scene.add(new T.Mesh(geo,new T.MeshStandardMaterial({map:body.material.map,roughness:.88})))
    const bytes=await new USDZExporter().parseAsync(scene,{quickLookCompatible:true,maxTextureSize:2048})
    return new Promise(resolve=>{
      const reader=new FileReader()
      reader.onload=()=>resolve(reader.result.split(',')[1])
      reader.readAsDataURL(new Blob([bytes]))
    })
  })
  await writeFile(resolve(dir,'Boyd.usdz'),Buffer.from(data,'base64'))
} finally { await browser.close() }
