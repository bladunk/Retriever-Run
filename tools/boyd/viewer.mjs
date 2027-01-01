// One-file review station. Bundle project code and the two Boyd variants locally.
import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'

const read = path => readFile(path,'utf8')
const html = (await read('tools/retriever.html'))
  .replace(/<script type="importmap">.*?<\/script>/,'')
  .replace(/<select id="dog">.*?<\/select>/,
    '<select id="dog"><option value="candidate">Boyd 17B</option><option value="boyd">Original</option></select>')
  .replace('Retriever Run · Motion review','Boyd · Character study')
  .replace('<option>idle</option>','<option selected>idle</option>')
const source = (await read('tools/retriever.js'))
  .replace(/const model = await loader.loadAsync\(.*\)/, `const encoded = candidate ? '${(await readFile('tools/boyd/candidate.glb')).toString('base64')}' :
    '${(await readFile('src/assets/boyd.glb')).toString('base64')}'
  const model = await loader.parseAsync(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer,'')`)
  .replace('if (!location.search)','')
const bundle = await build({stdin:{contents:source,resolveDir:'tools'},bundle:true,format:'esm',
  write:false,minify:true,legalComments:'inline'})
const credits = 'Labrador by kenchoo and all of life via 3DPets, CC BY 4.0. Adapted for Retriever Run, reshaped and repainted for 17B. Quaternius motion CC0.'
const license = (await read('node_modules/three/LICENSE')).replace('Copyright © 2010-2025 three.js authors','Copyright © 2010-2025 three.js authors\nMeshoptimizer copyright (C) 2016-2024 Arseny Kapoulkine')
await writeFile(process.argv[2],html.replace('<script type="module" src="./retriever.js"></script>',()=>
  `<details><summary>Credits</summary>${credits}
  <a href="https://sketchfab.com/3d-models/labrador-dog-1f56cfbab07e4fe49b5d9e521c82073a">Source</a>
  <a href="https://creativecommons.org/licenses/by/4.0/">License</a>
  <pre style="white-space:pre-wrap">${license}</pre></details>
  <script type="module">${bundle.outputFiles[0].text}</script>`))
