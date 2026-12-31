import assert from 'node:assert/strict'
import test from 'node:test'
import { Scene } from 'three'
import { createPlayer } from '../src/player.js'

// Node cannot resolve the browser's GLB URL imports. Exercise the same
// rejection path as an unavailable asset, including a change of breed.
test('the local dog remains usable when the skinned asset cannot load', async () => {
  const scene = new Scene()
  const player = createPlayer(scene)
  const pose = { x:0,z:0,height:0,ground:0,heading:0,turn:0,stride:0,sliding:0,
    airborne:false,jumpPhase:1,idle:false,landing:0,time:0,dt:1/60 }
  for (const breed of ['lab','boyd','lab']) {
    player.chooseBreed(breed)
    await assert.rejects(import('../src/lab.js'), { code:'ERR_UNKNOWN_FILE_EXTENSION' })
    await new Promise(resolve => setImmediate(resolve))
    player.installPrepared()
    assert.equal(player.modelReady(), false)
    player.appearance({ collar:'brass-collar', coat:'fox-red', vest:'canvas-vest' })
    player.reset()
    for (let i = 0; i < 60; i++) {
      pose.time += pose.dt
      pose.stride += .2
      pose.sliding = Math.sin(i/60*Math.PI)
      player.pose(pose)
      scene.updateMatrixWorld()
      let visible = 0
      scene.traverseVisible(node => {
        if (node.isMesh) visible++
        assert.ok(node.matrixWorld.elements.every(Number.isFinite))
      })
      assert.ok(visible > 5)
    }
  }
})
