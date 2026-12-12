// Reconstruct the pre-Photoreal Pages package without contacting any service.
// Usage: node scripts/restore-photoreal-baseline.mjs <built-site> <new-directory>
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname, sep } from 'node:path'
import assert from 'node:assert/strict'

const [site, output] = process.argv.slice(2)
assert.ok(site && output, 'Supply a built site and a fresh output directory')
const archive = 'docs/production/evidence/photoreal/rollback'
const load = base => JSON.parse(readFileSync(resolve(base,'content-manifest.json')))
const original = load(archive)
assert.equal(original.version, 'd003664b9f87387dd5e2')
const index = new Map(load(site).assets.map(row => [row.sha256,row.path]))
const destination = resolve(output)
mkdirSync(destination)
for (const {path,sha256} of [...original.assets, {path:'offline-sw.js'}, {path:'content-manifest.json'}]) {
  const file = resolve(destination,path)
  assert.ok(file.startsWith(destination+sep))
  const buffer = path === 'content-manifest.json' ? readFileSync(resolve(archive,path)) :
    index.has(sha256) ? readFileSync(resolve(site,index.get(sha256))) :
      execFileSync('tar',['-xzOf',archive+'/706b41b-delta.tar.gz','--',path],{maxBuffer:128*1024*1024})
  if (sha256) assert.equal(createHash('sha256').update(buffer).digest('hex'),sha256,path)
  mkdirSync(dirname(file),{recursive:true})
  writeFileSync(file,buffer,{flag:'wx'})
}
execFileSync(process.execPath,['scripts/verify-production.mjs', destination],{stdio:'inherit'})
