// Read the default director in a separate process. No game state or services.
import { createCourse, reactionWindow } from '../../src/runner.js'
for (let run = 0; run < 32; run++) {
  const next = createCourse(run + 1)
  let previous
  for (let i = 0; i < 200; i++) {
    const row = next()
    const shift = previous ? row.lane - previous.lane : 0
    const action = row.gate?.action ?? 'pass'
    console.log(JSON.stringify({
      run: run + 1, move: [shift, action].join('/'), pattern: row.pattern,
      available_ms: (row.time - (previous?.time ?? 0)) * 1000,
      required_ms: previous ? reactionWindow * 1000 : 0, choices: row.exits.length
    }))
    previous = row
  }
}
