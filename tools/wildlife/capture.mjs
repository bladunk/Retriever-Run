// As in tools/boyd/capture.mjs, serve repository root on localhost:8044.
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import {fieldSpecies} from '../../src/wildlife-catalog.js'
const [out,mode='sheet',port=8044] = process.argv.slice(2)
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.FIELD_CHROMIUM,headless:!process.env.DISPLAY,args:process.env.DISPLAY?['--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist']:['--enable-unsafe-swiftshader']})
try {
  const page=await browser.newPage()
  page.on('pageerror',console.error)
  await page.goto('http://127.0.0.1:'+port+'/tools/wildlife/?manual')
  await page.waitForFunction(()=>window.study!==undefined)
  const costs={}
  async function shot(name,params) {
    const {jpg,...data}=await page.evaluate(p=>({...window.study(p),jpg:document.querySelector('canvas').toDataURL('image/jpeg',.94)}),params)
    await writeFile(out+'/'+name+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
    costs[name]=data
  }
  if(mode==='rig') for(const id of ['mallard','deer','eagle']) {
    for(const action of ['Profile','Flight']) {
      const params={id,action,rig:true,angle:100,zoom:id==='eagle' ? .62 : .86}
      await page.waitForFunction(p=>window.study(p).model,params,{timeout:180000})
      for(let i=0;i<10;i++) await shot(id+action+i,{...params,time:i/24,angle:100-i*6})
    }
  }
  const priority=['mallard','wood-duck','pintail','green-teal','blue-teal','canvasback','canada-goose','snow-goose']
  if(mode==='sheet') for(const id in fieldSpecies) {
    await shot(id,{id,angle:106})
    await shot(id+'-air',{id,action:'Flight',angle:42,time:.32})
  }
  if(mode==='cycle'||mode==='movie'||mode==='before') {
    for(const id of mode==='before'?['mallard','canada-goose']:[...priority,'deer','moose','alligator','heron','egret','crane','eagle','pheasant','flock']) {
      const action=id==='flock'?'Migration':['deer','moose','alligator','heron','egret','pheasant'].includes(id)?'Approach':'Flight'
      const frames = mode==='cycle' ? 12 : priority.includes(id)&&!['mallard','canada-goose','canvasback'].includes(id) ? 36 : 60
      for(let i=0;i<frames;i++) {
        const n=String(i).padStart(3,'0')
        const time=i/(action==='Flight'?60:15)
        if(mode!=='movie'||frames===60) await shot(id+n,{id,action,time,angle:action==='Migration'?5:60+40*Math.sin(i*.072)})
        if(priority.includes(id)&&mode==='movie'&&i<36) await shot('orbit'+id+n,{id,action:'Profile',angle:i*10,time:i/36})
        if((id==='mallard'||id==='canvasback')&&mode!=='before') await shot('water'+id+n,{id,action:'Approach',time:i/15,angle:105})
      }
    }
  }
  await writeFile(out+'/costs.json',JSON.stringify(costs))
} finally {await browser.close()}
