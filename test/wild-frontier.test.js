import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { createRunControls } from '../src/run-controls.js'
import { advance, newRun } from '../src/runner.js'
import { fallenTimber } from '../src/fallen-timber.js'
import { lowTimber } from '../src/low-timber.js'
import { stormWood } from '../src/storm-wood.js'
import { alpineView } from '../src/alpine-landscape.js'
import { distanceAtTime, masteryDirector } from '../src/difficulty.js'
import { expeditionRegions } from '../src/expedition.js'
import { createInstancedPreparation } from '../src/gpu-preparation.js'
import { skyline, updateHorizon } from '../src/frontier-sky.js'

test('queued input times remain distinct during a burst and survive a vertical buffer', () => {
  const controls = createRunControls()
  const run = { ...newRun(), lane:-1, slide:.15 }
  const log = []
  const accept = (key, time) => log.push([key,time])
  controls.enqueue('jump', 9)
  controls.enqueue('right', 12)
  controls.enqueue('right', 16)
  controls.apply(run, accept)
  for (let i = 0; i < 20; i++) {
    advance(run, 1/120)
    controls.apply(run, accept)
  }
  assert.deepEqual(log, [['right',12],['right',16],['jump',9]])
  controls.enqueue('left', 21)
  controls.reset()
  controls.apply(run, accept)
  assert.equal(log.length, 3)
})

test('storm detail shares one mesh per form and retains the original obstacle envelope', () => {
  for (const id of [-1,0,1,2]) {
    const base = id === -1 ? lowTimber() : fallenTimber(id)
    const mesh = () => id === -1 ? stormWood('branch') : stormWood('fallen', id)
    const art = mesh()
    assert.equal(art, mesh())
    assert.ok(art.index.count > base.geometry.index.count)
    assert.ok(base.geometry.boundingBox.clone().expandByScalar(.05).containsBox(art.boundingBox))
    assert.ok(art.attributes.position.array.every(Number.isFinite))
    assert.ok(base.volumes.length)
  }
})

test('six mountain passages follow the migration and every climate has a fallback sky', () => {
  const passes = new Set()
  for (let i=0;i<6;i++) passes.add(alpineView(distanceAtTime(461+19*i, masteryDirector)).to.name)
  assert.equal(passes.size,6)
  for (const region of expeditionRegions) {
    assert.equal(updateHorizon({from:region,to:region,blend:0},region.marker),0)
    assert.ok(skyline.horizonView.value.toArray().every(Number.isFinite))
  }
})

test('staged habitat uploads visit both meshes and restore draw ranges before compiling', async () => {
  const meshes = [new T.BoxGeometry(), new T.PlaneGeometry()]
  const pack = { models:meshes, material:new T.MeshLambertMaterial({ map:new T.Texture() }) }
  const gpu = createInstancedPreparation(new T.Scene(), 'test')
  const log = []
  const renderer = {
    initTexture() { log.push('atlas') },
    getRenderTarget() { return null }, setRenderTarget() {},
    render(scene) { log.push(meshes.indexOf(scene.children[0].geometry)) },
    async compileAsync() { log.push('shader') },
  }
  for (let i=0; i<4; i++) {
    assert.equal(gpu.step(renderer,new T.Camera(),pack),true)
    assert.equal(log.length,i+1)
  }
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(log,['atlas',0,1,'shader'])
  assert.ok(meshes.every(m => m.drawRange.count === Infinity))
  assert.equal(gpu.ready(),true)
  assert.equal(gpu.step(renderer,new T.Camera(),pack),undefined)
  gpu.clear()
  assert.equal(gpu.ready(),false)
})
