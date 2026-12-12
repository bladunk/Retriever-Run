import { act } from './runner.js'

const moves = new Set(['left', 'right', 'jump', 'slide'])
const verticalBuffer = .15

export function createRunControls() {
  const queue = []
  // Diagnostic payloads travel with the queued gesture, including through
  // the vertical buffer. Two identical swipes can arrive on the same tick.
  const origins = []
  let bufferedOrigin
  let buffered
  let expires = 0

  return {
    enqueue(move, origin) {
      if (!moves.has(move) || queue.length >= 16) return false
      origins[queue.length] = origin
      queue.push(move)
      return true
    },
    reset() {
      queue.length = origins.length = 0
      bufferedOrigin = buffered = undefined
    },
    apply(run, onAction) {
      const lead = run.mastery ? .18 : verticalBuffer
      let usedVertical = false
      for (let i = 0; i < queue.length; i++) {
        const move = queue[i]
        const vertical = move === 'jump' || move === 'slide'
        if (vertical && usedVertical) continue
        if (act(run, move)) {
          onAction(move, origins[i])
          if (vertical) {
            usedVertical = true
            bufferedOrigin = buffered = undefined
          }
        } else if (vertical && Math.max(run.jump, run.slide) <= lead) {
          buffered = move
          bufferedOrigin = origins[i]
          expires = run.elapsed + lead + .02
        }
      }
      queue.length = origins.length = 0
      if (buffered && run.elapsed > expires) bufferedOrigin = buffered = undefined
      if (buffered && act(run, buffered)) {
        onAction(buffered, bufferedOrigin)
        bufferedOrigin = buffered = undefined
      }
    },
  }
}
