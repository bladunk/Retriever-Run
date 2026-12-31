// Serve the repository root on localhost:8044. Write all captures outside the tree.
import {chromium} from 'playwright'
import {mkdir, writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'

const out = resolve(process.argv[2])
await mkdir(out,{recursive:true})
const browser = await chromium.launch({executablePath:process.env.FIELD_CHROMIUM,
  args:['--enable-unsafe-swiftshader']})
try {
  const page = await browser.newPage()
  page.on('pageerror',e=>console.error(e))
  await page.goto('http://127.0.0.1:8044/tools/retriever.html?manual')
  await page.waitForFunction(()=>window.review)
  async function shot(name,angle,options={}) {
    const result = await page.evaluate(({angle,options})=>{
      const {dog,collar='boyd-signature-collar',vest='no-vest',face=false,
        clay=false,expression='Auto',wet=false,mode='idle',time=.5,dt=.04}=options
      const ui = document.querySelector('form').elements
      for (const [key,value] of Object.entries({collar,vest})) {
        if (ui[key].value !== value) {
          ui[key].value = value
          if (!ui[key].value) throw Error(value)
          ui[key].onchange()
        }
      }
      ui.wet.checked=wet
      ui.clay.checked=clay
      ui.expression.value=expression
      review.frame(time,dt,mode,angle,face ? 2.56 : 4.9)
      const {info,domElement}=review.renderer
      return {image:domElement.toDataURL('image/jpeg',.95),...info.render,...info.memory}
    },{angle,options})
    const {image,...stats} = result
    await writeFile(resolve(out,name+'.jpg'),Buffer.from(image.split(',')[1],'base64'))
    if (name.endsWith('side')) console.log(name,stats)
  }
  for (const dog of ['boyd','candidate']) {
    await page.evaluate(async dog=>{
      await review.load(dog)
      for (let i=0;i<8;i++) review.frame(.5,.08,'idle',90)
    },dog)
    for (const [view,angle] of Object.entries({side:90,front:180,rear:0,face:152,clay:90,wet:110,dry:110}))
      await shot(dog+view,angle,{face:view==='face',clay:view==='clay',wet:view==='wet'})
  }
  for (const expression of ['Relax','Blink','Pant']) await shot(expression,180,{face:true,expression})
  const slots = await page.evaluate(()=>['collar','vest'].map(key=>
    Array.from(document.querySelector('form').elements[key].options,option=>option.value)))
  for (const [index,items] of slots.entries()) for (const item of items)
    await shot(item,index?110:144,{[index?'vest':'collar']:item})
  console.log('Catalog',slots)
  const fps=15
  for (const [clip,count,rate] of [['idle',120,1],['run',90,.25],['jump',60,.5],['slide',60,.5],
    ['walk',45,1],['turn',45,1],['face',75,1]]) {
    for (let i=0;i<count;i++) {
      const angle = clip==='idle'?360*i/count:clip==='turn'?0:clip==='face'?166:90
      await shot(clip+String(i).padStart(3,'0'),angle,{mode:clip==='face'?'idle':clip,
        face:clip==='face',time:i*rate/fps,dt:rate/fps})
    }
    console.log(clip)
  }
} finally { await browser.close() }
