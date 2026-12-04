import { createContentStore, loadContentManifest } from './content-store.js'
import { cinematicPath, cinematicPoster, rememberIntro } from './migration-intro-preference.js'

export function createMigrationIntro(ui, { reduced, volume, onOpen, onClose }) {
  const dialog = ui['migration-intro']
  const video = ui['intro-video']
  const status = ui['intro-status']
  const meter = ui['intro-progress']
  const play = ui['intro-play']
  const audio = ui['intro-audio']
  const scope = new URL('./', location.href)
  let pending
  let source
  let returnTo
  let destination

  function showPlaybackState() {
    play.textContent = video.paused ? video.currentTime ? 'Resume' : 'Play film' : 'Pause'
    const level = volume()
    audio.hidden = !source || level <= 0
    audio.textContent = video.muted ? 'Enable sound' : 'Mute film'
    audio.setAttribute('aria-pressed', String(!video.muted))
  }

  function clearMedia() {
    pending?.abort()
    pending = undefined
    video.pause()
    video.removeAttribute('src')
    video.removeAttribute('poster')
    video.load()
    if (source) URL.revokeObjectURL(source)
    source = undefined
  }

  async function prepare(autoplay) {
    if (pending || source) return
    const request = pending = new AbortController()
    meter.hidden = false
    meter.removeAttribute('value')
    play.hidden = true
    status.textContent = 'Checking the film…'
    try {
      const manifest = await loadContentManifest(scope)
      const assets = manifest.assets.filter(asset => asset.path === cinematicPath)
      if (assets.length !== 1) throw new Error('Film is missing from this release')
      const store = createContentStore(scope)
      const installed = await store.inspect(manifest, assets)
      if (request.signal.aborted) return
      if (installed.missing.length) {
        if (!navigator.onLine) throw new Error('Offline')
        await store.prepare(manifest, ({ received, complete, total, retrying }) => {
          meter.max = total
          meter.value = received + complete
          status.textContent = retrying ? 'Retrying the film download…'
            : Math.floor((received + complete) * 100 / total) + '% · Downloading the film'
        }, installed, request.signal)
      }
      const blob = await store.blob(assets[0])
      if (request.signal.aborted || !dialog.open) return
      if (!blob) throw new Error('Missing verified film')
      source = URL.createObjectURL(blob.type === 'video/mp4' ? blob : new Blob([blob], { type: 'video/mp4' }))
      video.src = source
      status.textContent = ''
      if (autoplay && !reduced() && !document.hidden) await video.play().catch(() => {})
      showPlaybackState()
    } catch {
      if (request.signal.aborted) return
      status.textContent = navigator.onLine ? 'The film couldn’t load. Try again or continue to the trail.'
        : 'The film hasn’t been saved on this device. Reconnect to download it, or continue to the trail.'
      play.textContent = 'Try again'
    } finally {
      if (pending === request) {
        pending = undefined
        meter.hidden = true
        play.hidden = false
      }
    }
  }

  function open(trigger) {
    if (dialog.open) return
    returnTo = trigger
    destination = undefined
    video.poster = new URL(cinematicPoster, scope).href
    video.muted = true
    dialog.showModal()
    ui['intro-skip'].focus({ preventScroll: true })
    rememberIntro({ setItem: (key, value) => localStorage.setItem(key, value) })
    onOpen()
    status.textContent = ''
    showPlaybackState()
    if (reduced()) return
    void prepare(true)
  }

  function dismiss() {
    clearMedia()
    dialog.close()
  }

  ui['intro-skip'].addEventListener('click', dismiss)
  dialog.addEventListener('cancel', event => {
    event.preventDefault()
    dismiss()
  })
  ui['intro-guide'].addEventListener('click', () => {
    destination = 'guide'
    dismiss()
  })
  play.addEventListener('click', () => {
    if (!source) void prepare(true).then(() => {
      if (reduced() && source && dialog.open && !document.hidden) void video.play().catch(() => {})
    })
    else if (video.paused) void video.play().catch(() => { status.textContent = 'Playback is unavailable in this browser.' })
    else video.pause()
  })
  audio.addEventListener('click', () => {
    const level = volume()
    if (!level) return
    video.volume = level
    video.muted = !video.muted
    if (!video.muted && video.paused) void video.play().catch(() => {})
    showPlaybackState()
  })
  for (const event of ['play', 'pause']) video.addEventListener(event, showPlaybackState)
  video.addEventListener('error', () => {
    if (!source) return
    clearMedia()
    showPlaybackState()
    play.textContent = 'Try again'
    play.hidden = true
    status.textContent = 'This browser couldn’t play the film. You can still hunt.'
  })
  video.addEventListener('ended', dismiss)
  dialog.addEventListener('close', () => {
    if (pending || source || video.hasAttribute('poster')) clearMedia()
    onClose(returnTo, destination)
  })
  function suspend() {
    if (!dialog.open) return
    video.pause()
    video.muted = true
    showPlaybackState()
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) suspend() })
  window.addEventListener('pagehide', suspend)
  return { open }
}
