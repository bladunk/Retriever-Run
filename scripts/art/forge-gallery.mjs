// Local studio plates use the runtime geometry and field material in a neutral rig.
// Pass a scratch directory. No studio code is included in the game.
import { createServer } from 'vite'
import { webkit } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { forms } from '../../src/obstacle-forms.js'

const out=resolve(process.argv[2])
await mkdir(out,{recursive:true})
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0},plugins:[{
  name:'forge-studio',
  resolveId(id){if(id==='/studio04.js')return id},
  load(id){if(id==='/studio04.js')return "export * from 'three'"},
  configureServer(s){s.middlewares.use('/plate.html',(_,res)=>{
    res.setHeader('Content-Type','text/html')
    res.end('<!doctype html><title>Forge</title>')
  })}
}]})
await server.listen()
const browser=await webkit.launch()
try{
  const page=await browser.newPage()
  page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,280))})
  await page.goto(server.resolvedUrls.local[0]+'plate.html')
  await page.evaluate(async()=>{
    const T=await import('/studio04.js')
    const {unpackObstacles,obstacleMesh}=await import('/src/obstacle-pack.js')
    const loaded=new Promise((resolve,reject)=>{
      T.DefaultLoadingManager.onLoad=resolve
      T.DefaultLoadingManager.onError=url=>reject(new Error('Missing studio resource '+url))
    })
    const {fieldMaterials}=await import('/src/materials.js')
    const pack=unpackObstacles(await (await fetch('/src/assets/obstacle-forge.bin')).arrayBuffer())
    const scene=new T.Scene()
    scene.background=new T.Color(0xc8c6ae)
    const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    renderer.setSize(480,310)
    renderer.shadowMap.enabled=true
    const light=new T.DirectionalLight(0xfff2d7,2.45)
    light.position.set(-3,6,4)
    light.castShadow=true
    light.shadow.mapSize.set(1024,1024)
    light.shadow.normalBias=.018
    scene.add(light,new T.HemisphereLight(0xe8f5ff,0xf0d8b7,1.68))
    const ground=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({color:0xa59b7f}))
    ground.rotation.x=-Math.PI/2
    ground.receiveShadow=true
    scene.add(ground)
    const camera=new T.OrthographicCamera(-1,1,1,-1,.1,40)
    const {geometry:g}=pack
    await loaded
    window.plate=(form,index)=>{
      const model=obstacleMesh(pack,form,index,fieldMaterials.material)
      const {start,count}=pack.ranges[form.id][index]
      // Restrict the shadow pass to this studio specimen too.
      const single=()=>g.setDrawRange(start,count)
      model.onBeforeShadow=single
      model.castShadow=true
      scene.add(model)
      const box=new T.Box3(),v=new T.Vector3()
      for(let j=start;j<start+count;j++)box.expandByPoint(v.fromBufferAttribute(g.attributes.position,g.index.array[j]))
      const center=box.getCenter(v.clone())
      camera.position.set(3,3.15,9).add(center)
      camera.lookAt(center)
      camera.updateMatrixWorld()
      const view=new T.Box3()
      for(let j=start;j<start+count;j++)
        view.expandByPoint(v.fromBufferAttribute(g.attributes.position,g.index.array[j]).applyMatrix4(camera.matrixWorldInverse))
      const size=view.getSize(v)
      const half=.604*Math.max(size.x*310/480,size.y)
      const c=view.getCenter(v.clone())
      camera.left=c.x-half*480/310
      camera.right=c.x+half*480/310
      camera.top=c.y+half
      camera.bottom=c.y-half
      camera.updateProjectionMatrix()
      renderer.render(scene,camera)
      scene.remove(model)
      return renderer.domElement.toDataURL('image/png').split(',')[1]
    }
  })
  for(const form of forms)for(let i=0;i<form.variants;i++){
    const png=await page.evaluate(([form,i])=>window.plate(form,i),[form,i])
    await writeFile(resolve(out,form.id+'-'+i+'.png'),Buffer.from(png,'base64'))
  }
  await writeFile(resolve(out,'forms.json'),JSON.stringify(forms))
} finally {
  await browser.close()
  await server.close()
}
