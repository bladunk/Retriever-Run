import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createContentStore, digestKey } from '../src/content-store.js'
import { installation } from '../src/content-manifest.js'
import { cinematicPath, cinematicPreference, introPresentation, rememberIntro } from '../src/migration-intro-preference.js'

const save = 'retriever-run.record'

test('fresh devices see the opening once, and existing saves receive an offer', () => {
  const data = new Map()
  const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) }
  assert.equal(introPresentation(storage, save), 'first')
  data.set('retriever-run.great-migration-intro.v1', 'presented')
  assert.equal(introPresentation(storage, save), 'offer')
  data.delete('retriever-run.great-migration-intro.v1')
  data.set(save, '{"players":[1,2]}')
  assert.equal(introPresentation(storage, save), 'offer')
  rememberIntro(storage)
  assert.equal(data.get(save), '{"players":[1,2]}')
  assert.equal(data.get(cinematicPreference), 'presented')
  assert.equal(introPresentation(storage, save), 'replay')
  assert.equal(introPresentation({ getItem() { throw new Error('disabled') } }, save), 'offer')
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
