// QA only. Geometry turntables under constant studio illumination, separate from the Hunt captures.
import { chromium } from 'playwright'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
const [base,out,mode='stills']=process.argv.slice(2)
const browser=await chromium.launch({executablePath:process.env.FIELD_CHROMIUM,
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:864,height:512}})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await page.route('**/*',async route=>{
  const p=new URL(route.request().url()).pathname
  if(p==='/')return route.fulfill({contentType:'text/html',body:'<script type="importmap">{"imports":{"three":"/three/three.module.js"}}</script><body style="margin:0">'})
  if(!/^\/(three|before|after)\//.test(p))return route.fulfill({status:204})
  const [,side,...bits]=p.split('/')
  const dir=side==='three'?'node_modules/three/build':side==='before'?base:'.'
  await route.fulfill({path:resolve(dir,...bits),contentType:p.endsWith('.webp')?'image/webp':'text/javascript'})
})
await mkdir(out,{recursive:true})
try {
  await page.goto('http://127.0.0.1/')
  const list=await page.evaluate(async()=>{
    const T=await import('three')
    const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    document.body.appendChild(renderer.domElement)
    renderer.setSize(864,512)
    const camera=new T.OrthographicCamera(-.56,.56,.66,-.66,.02,12)
    const scene=new T.Scene()
    scene.background=new T.Color(0xd8ded9)
    const sun=new T.DirectionalLight(0xffebc2,2.35)
    sun.position.set(2,3,1)
    scene.add(new T.HemisphereLight(0xf1f7ff,0xc4aa88,1.82),sun)
    const pairs=[]
    for(const side of ['before','after']){
      const mod=await import('/'+side+'/src/forest-models.js')
      const swamp=await import('/'+side+'/src/cypress-models.js')
      const mat=mod.forestSurface()
      // Diagnostic shader isolates the atlas using the same volume sign convention.
      mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',
        'if(vMapUv.x<0.) {vec4 leaf=texture2D(map,vec2(-vMapUv.x,vMapUv.y)); diffuseColor.rgb*=.25+1.14*leaf.rgb;diffuseColor.a*=min(1.,1.33*leaf.a);}else if(vMapUv.x>.055||vMapUv.y<.9){diffuseColor*=texture2D(map,vMapUv);}') }
      pairs.push({mod,swamp,mat})
    }
    await new Promise((ok,fail)=>{
      const start=performance.now()
      const id=setInterval(()=>{
        if(pairs.every(p=>p.mat.map.image?.width)){clearInterval(id);ok()}
        if(performance.now()-start>10000){clearInterval(id);fail(new Error('atlas'))}
      },30)
    })
    const meshes=[]
    window.grow=(kind)=>{
      for(const m of meshes)scene.remove(m)
      meshes.length=0
      for(const {mod,swamp,mat} of pairs) {
        const g=kind==='cypress'?(meshes.length?mod.forestModel('cypress',true,0,false,true):swamp.cypressModel(0)):mod.forestModel(kind,false,1,false,true)
        meshes.push(new T.Mesh(g,mat))
      }
      return meshes.map(m=>m.geometry.index.count/3)
    }
    window.draw=(a,zoom,y)=>{
      camera.zoom=zoom
      camera.position.set(2*Math.sin(a),y+.12,2*Math.cos(a))
      camera.lookAt(0,y,0)
      camera.updateProjectionMatrix()
      for(const [i,m] of meshes.entries()){
        renderer.setViewport(432*i,0,432,512)
        renderer.setScissor(432*i,0,432,512)
        renderer.setScissorTest(true)
        scene.add(m)
        renderer.render(scene,camera)
        scene.remove(m)
      }
      return renderer.domElement.toDataURL('image/jpeg',.945).split(',')[1]
    }
    return ['oak','bottomlandOak','blackSpruce','cypress','willow','aspen']
  })
  for(const name of list){
    const triangles=await page.evaluate(n=>window.grow(n),name)
    console.log(name,triangles)
    const count=mode==='reel'?72:3
    const save=async(label,pose)=>{
      const data=await page.evaluate(p=>window.draw(...p),pose)
      await writeFile(resolve(out,name+'-'+label+'.jpg'),Buffer.from(data,'base64'))
    }
    for(let i=0;i<count;i++)await save(String(i).padStart(3,'0'),[2*Math.PI*i/count,.91,.51])
    await save('stem',[.54,3.2,.195])
    await save('fork',[.96,2,.588])
  }
  if(errors.length)throw new Error(errors.join('\n'))
}finally{await browser.close()}
