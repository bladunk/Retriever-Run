export const cinematicPath = 'cinematic/first-impressions.mp4'
export const cinematicPoster = 'cinematic/first-impressions.webp'
export const cinematicPreference = 'retriever-run.great-migration-intro.v2'

export function introPresentation(storage, saveKey) {
  try {
    if (storage.getItem(cinematicPreference)) return 'replay'
    return storage.getItem(saveKey) || storage.getItem('retriever-run.great-migration-intro.v1') ? 'offer' : 'first'
  } catch { return 'offer' }
}

export function rememberIntro(storage) {
  try { storage.setItem(cinematicPreference, 'presented') }
  catch { /* Storage can be disabled in private sessions. */ }
}
