// Materialize the exact public pre-Wild Frontier site into a NEW directory.
// No credentials, remote commands, deployment or changes to player data.
import { mkdirSync, mkdtempSync, readFileSync, copyFileSync, rmSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'

assert.ok(process.argv[2], 'Supply a new destination directory')
const dest = resolve(process.argv[2])
const evidence = 'docs/production/evidence'
const staging = mkdtempSync(resolve(tmpdir(), 'wild-frontier-'))
try {
  mkdirSync(dest)
  execFileSync('tar',['xzf',evidence+'/first-flight/wilderness-awaits-862d36b.tar.gz','-C',staging])
  const root = evidence+'/wild-frontier/rollback'
  const load = directory => JSON.parse(readFileSync(resolve(directory,'content-manifest.json')))
  const original = new Map(load(staging).assets.map(a => [a.sha256, a.path]))
  const manifest = load(root)
  assert.equal(manifest.app.id,'15c2835')
  assert.equal(manifest.version,'f47ffd9ebe7874390955')
  execFileSync('tar',['xzf',root+'/15c2835-changes.tgz','-C',dest])
  copyFileSync(root+'/content-manifest.json',resolve(dest,'content-manifest.json'))
  for (const asset of manifest.assets) {
    const output = resolve(dest,asset.path)
    const source = original.get(asset.sha256)
    if (source) {
      mkdirSync(dirname(output),{recursive:true})
      copyFileSync(resolve(staging,source),output)
    }
    assert.equal(createHash('sha256').update(readFileSync(output)).digest('hex'),asset.sha256)
  }
  execFileSync(process.execPath,['scripts/verify-production.mjs',dest],{stdio:'inherit'})
} finally {
  rmSync(staging,{recursive:true,force:true})
}
