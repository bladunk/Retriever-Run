import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createContentStore, digestKey } from '../src/content-store.js'
import { installation } from '../src/content-manifest.js'
import { cinematicPath, cinematicProfile } from '../src/cinematic-media.js'

const save = 'retriever-run.record'

test('the startup film uses only the active profile settings and ignores legacy viewed flags', () => {
  const serialized = JSON.stringify({ active: 2, players: [
    { id: 1, profile: { musicVolume: 1 } },
    { id: 2, profile: { musicVolume: 0, masterVolume: .7, motion: true }, career: { xp: 82900 } },
  ] })
  for (const viewingState of [null, 'presented', 'skipped', 'completed']) {
    const storage = new Map([
      [save, serialized],
      ['retriever-run.great-migration-intro.v1', viewingState],
      ['retriever-run.great-migration-intro.v2', viewingState],
    ])
    const profile = cinematicProfile({ getItem: key => storage.get(key) })
    assert.equal(profile.musicVolume, 0)
    assert.equal(profile.masterVolume, .7)
    assert.equal(profile.motion, true)
    assert.equal(storage.get(save), serialized)
  }
  assert.equal(cinematicProfile({ getItem() { throw new Error('disabled') } }).motion, false)
})

test('the verified optional film can retry or be aborted without blocking game installation', async () => {
  const video = Buffer.from('original film bytes')
  const scope = new URL('https://example.test/Retriever-Run/')
  const sha256 = createHash('sha256').update(video).digest('hex')
  const asset = { id: cinematicPath, path: cinematicPath, bytes: video.length, group: 'film', sha256, required: false, dependencies: [] }
  const manifest = { assets: [asset], groups: { film: { label: 'Opening film' } } }
  const files = new Map()
  const cache = { match: async key => files.get(key)?.clone(), put: async (key, body) => files.set(key, body),
    delete: async key => files.delete(key) }
  let attempt = 0
  const store = createContentStore(scope, {
    storage: { open: async () => cache, match: async () => undefined },
    request: async (_source, { signal }) => {
      signal.throwIfAborted()
      return ++attempt === 1 ? new Response('broken', { status: 503 }) : new Response(video, { headers: { 'content-type': 'video/mp4' } })
    },
    wait: async () => {},
  })
  assert.deepEqual(installation(manifest), [])
  assert.deepEqual(await store.inspect(manifest), { total: 0, cached: 0, missing: [] })
  const missing = await store.inspect(manifest, [asset])
  const dismissed = new AbortController()
  dismissed.abort()
  await assert.rejects(store.prepare(manifest, undefined, missing, dismissed.signal), { name: 'AbortError' })
  assert.equal(attempt, 0)
  assert.equal(await store.blob(asset), undefined)
  const progress = []
  await store.prepare(manifest, value => progress.push(value), missing)
  assert.ok(progress.some(value => value.retrying))
  assert.equal(progress.at(-1).complete, video.length)
  assert.equal(await (await store.blob(asset)).text(), video.toString())
  assert.ok(files.has(digestKey(scope, sha256)))
  assert.deepEqual((await store.inspect(manifest, [asset])).missing, [])
})
