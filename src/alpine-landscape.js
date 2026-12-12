import { distanceAtTime, masteryDirector } from './difficulty.js'
import { migrationDuration } from './expedition.js'

const alpineBoundary = distanceAtTime(migrationDuration,masteryDirector)
const runLength = 570

const normal = { name:'Canadian Mountain Wilderness', bank:0xc7c8b9, bankMix:0, ice:0, rock:1, ridge:0, thaw:0, angle:0 }
const scenes = [
  { name:'Glacial shore', bank:0xb3ced0, bankMix:.44, ice:1, rock:.64, ridge:.12, thaw:.06, angle:-.065 },
  { name:'High spruce valley', bank:0x708477, bankMix:.38, ice:0, rock:.82, ridge:-.19, thaw:.50, angle:.075 },
  { name:'Scree pass', bank:0x999180, bankMix:.42, ice:0, rock:1.53, ridge:.28, thaw:.24, angle:.025 },
  { name:'Icefield overlook', bank:0xd6e4ee, bankMix:.64, ice:.78, rock:.85, ridge:.46, thaw:0, angle:-.09 },
  { name:'Larch basin', bank:0x91955d, bankMix:.51, ice:0, rock:.59, ridge:-.29, thaw:.74, angle:.04 },
  { name:'Western cirque', bank:0x738998, bankMix:.43, ice:.32, rock:1.35, ridge:.31, thaw:.16, angle:.10 },
  { name:'Braided meltwater', bank:0x7a9b8f, bankMix:.73, ice:.13, rock:.73, ridge:-.18, thaw:.61, angle:0 },
  { name:'Granite gorge', bank:0x656662, bankMix:.78, ice:0, rock:1.84, ridge:.51, thaw:.39, angle:0 },
  { name:'Subalpine meadow', bank:0x98a365, bankMix:.79, ice:0, rock:.47, ridge:-.38, thaw:1, angle:0 },
]

// Distance bands affect the scenery only. Terrain elevations, hazard placement,
// weather discovery events and the course clock use their existing inputs.
export function alpineView(distance) {
  const offset = distance-alpineBoundary
  if (offset <= 0) return { from:normal, to:normal, blend:0 }
  const phase = Math.floor(offset/runLength)
  const region = offset%runLength
  const blend = Math.min(1,region/135)
  return { from:phase===0 ? normal : scenes[(phase-1)%scenes.length],
    to:scenes[phase%scenes.length], blend:blend*blend*(3-2*blend) }
}
