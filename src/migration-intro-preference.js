export const cinematicPath = 'cinematic/great-migration-1.mp4'
export const cinematicPoster = 'cinematic/great-migration-1.webp'
export const cinematicPreference = 'retriever-run.great-migration-intro.v1'

export function introPresentation(storage, saveKey) {
  try {
    if (storage.getItem(cinematicPreference)) return 'replay'
    return storage.getItem(saveKey) ? 'offer' : 'first'
  } catch { return 'offer' }
}

export function rememberIntro(storage) {
  try { storage.setItem(cinematicPreference, 'presented') }
  catch { /* Storage can be disabled in private sessions. */ }
}
