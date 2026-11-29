import test from 'node:test'
import assert from 'node:assert/strict'
import { access } from 'node:fs/promises'
import { alpineView } from '../src/alpine-landscape.js'
import { distanceAtTime, masteryDirector } from '../src/difficulty.js'
import { migrationDuration } from '../src/expedition.js'
import { honorById, honorTiers, honors } from '../src/field-honors.js'
import { honorFamilies } from '../src/honor-ui.js'
import { lodgePlate, sportingArt, trophyArtwork } from '../src/lodge-art.js'
import { lodgeProgress, lodgeTiers, trophyFor } from '../src/lodge-progress.js'
import { openLodge, saveKey } from '../src/lodge-save.js'
import { awardFieldHonors, masterHunterChecks } from '../src/progression.js'
import { challengeCourseRuleset, gauntletCourseRuleset } from '../src/ruleset.js'
import { habitatEncounters } from '../src/wildlife-catalog.js'
import { fieldLessons } from '../src/visual-tutorial.js'

test('all five Lodge plates and every registered Sporting Legacy asset are packaged', async () => {
  const plates = lodgeTiers.map((_,index)=>lodgePlate(index).slice(2))
  const clips = fieldLessons.flatMap(({id})=>['mp4','webp'].map(ext=>'lodge/guide-'+id+'.'+ext))
  assert.equal(new Set(plates).size,5)
  assert.equal(new Set(clips).size,10)
  await Promise.all([...plates,...clips,...sportingArt].map(path=>access(new URL('../public/'+path,import.meta.url))))
})

test('twelve signature awards cap applicable existing local four-tier families', () => {
  const families=honorFamilies(honors)
  const signature=honors.filter(honor=>honor.signature)
  assert.equal(signature.length,12)
  for(const medal of signature) {
    const family=families.find(f=>f.tiers.includes(medal))
    assert.deepEqual(family.tiers.map(tier=>tier.tier),honorTiers)
    assert.equal(medal.pending,false)
    assert.equal(medal.qualifies,false)
    const range=medal.checks.find(check=>check.key.startsWith('observed-in:'))
    if(range) {
      const species=range.key.split(':')[1]
      assert.ok(Object.values(habitatEncounters).filter(tiers=>tiers.flat().includes(species)).length>=range.target)
    }
  }
  assert.equal(honors.filter(honor=>honor.pending).length,25)
})

test('signature honors persist exactly once and leave Boyd and Lodge requirements intact', () => {
  const disk=new Map()
  const store=()=>({getItem:key=>disk.get(key)??null,setItem:(key,value)=>disk.set(key,value)})
  const lodge=openLodge(store)
  const player=lodge.current()
  const date='2026-11-29T12:00:00.000Z'
  const medal=honorById.get('skill-duration-5')
  assert.equal(awardFieldHonors(player,date,{course:challengeCourseRuleset,duration:540}).includes(medal),false)
  const requirements=masterHunterChecks(player)
  const property=lodgeProgress(player)
  const finished={course:gauntletCourseRuleset,duration:540}
  assert.deepEqual(awardFieldHonors(player,date,finished),[medal])
  assert.deepEqual(awardFieldHonors(player,date,finished),[])
  assert.deepEqual(masterHunterChecks(player),requirements)
  assert.deepEqual(lodgeProgress(player),property)
  assert.deepEqual(trophyArtwork(trophyFor(player,'honor:skill-duration-5')),
    {kind:'object',src:'./lodge/trophy-master-crest.webp'})
  lodge.commit()
  assert.equal(JSON.parse(disk.get(saveKey)).players[0].progression.honors[medal.id],date)
  assert.equal(openLodge(store).current().progression.honors[medal.id],date)
  assert.equal(trophyFor(openLodge().current(),'honor:skill-duration-5'),null)
  const practice=openLodge(store,()=>new Date(date),{practice:true})
  assert.equal(practice.current().progression.honors[medal.id],undefined)
})

test('scenic alpine bands start after the migration and blend without a step', () => {
  const edge=distanceAtTime(migrationDuration,masteryDirector)
  assert.equal(alpineView(edge-1).to.name,'Canadian Mountain Wilderness')
  assert.deepEqual([140,710,1280].map(offset=>alpineView(edge+offset).to.name),
    ['Glacial shore','High spruce valley','Scree pass'])
  for (const offset of [0,570,1140]) {
    const previous=alpineView(edge+offset-.1)
    const next=alpineView(edge+offset+.1)
    assert.equal(previous.to,next.from)
    assert.ok(next.blend<.00001)
  }
})
