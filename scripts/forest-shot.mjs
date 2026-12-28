// Find a pose at which the local film portal can faithfully enter an uninterrupted Hunt.
// Start in the chosen territory, leaving room for all ten seconds of the take.
import {simulateMastery} from './mastery-survey.mjs'
const start = Number(process.argv[2])
for (const seed of [17,7,13,2530698129]) {
  for (let n=0;n<36;n++) {
    const at = start+1+n*.5
    const {pose,contact} = simulateMastery(seed,at,{gauntlet:true,wildcard:true})
    if (!contact && pose.lane===0 && Math.abs(pose.x)<.03 && !pose.jump && !pose.slide) {
      console.log('seed='+seed+' from-seconds='+at)
      process.exit(0)
    }
  }
}
throw Error('No neutral entry in this territory')
