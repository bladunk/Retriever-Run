import { normalizeProfile } from './profile.js'
import { saveKey } from './save-key.js'

export const cinematicPath = 'cinematic/wilderness-awaits.mp4'
export const cinematicPoster = 'cinematic/wilderness-awaits.webp'
export const cinematicMessage = action => action === 'offline-film'
  ? 'Reconnect to prepare the opening film for offline viewing.'
  : action === 'unavailable' ? 'The opening film couldn’t play. Use Watch Intro to try again.' : ''

// The shell needs audio and motion preferences before it loads the renderer.
export function cinematicProfile(storage) {
  try {
    const save = JSON.parse(storage.getItem(saveKey))
    const active = Array.isArray(save?.players) && save.players.find(player => player?.id === save.active)
    return normalizeProfile(active?.profile ?? save)
  } catch {
    return normalizeProfile()
  }
}
