import { createContentStore, loadContentManifest } from './content-store.js'
import { cinematicPath, cinematicPoster } from './cinematic-media.js'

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
  let stall
  let preparationDeadline
  let automatic
  const listeners = new AbortController()
  const listen = (target, event, handler) => target.addEventListener(event, handler, { signal: listeners.signal })
  const cancelStall = () => { clearTimeout(stall); stall = undefined }

  function watchPreparation() {
    if (!automatic) return
    clearTimeout(preparationDeadline)
    preparationDeadline = setTimeout(() => dismiss('unavailable'), 15_000)
  }

  function showPlaybackState() {
    play.textContent = video.paused ? video.currentTime ? 'Resume' : 'Play film' : 'Pause'
    const level = volume()
    audio.hidden = !source || level <= 0
    audio.textContent = video.muted ? 'Enable sound' : 'Mute film'
    audio.setAttribute('aria-pressed', String(!video.muted))
  }

  function clearMedia() {
    cancelStall()
    clearTimeout(preparationDeadline)
    pending?.abort()
    pending = undefined
    meter.hidden = true
    play.hidden = false
    video.pause()
    video.removeAttribute('src')
    video.removeAttribute('poster')
    video.load()
    if (source) URL.revokeObjectURL(source)
    source = undefined
  }

  async function prepare({ withSound = false } = {}) {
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
          if (received > 0) watchPreparation()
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
      clearTimeout(preparationDeadline)
      await startPlayback(withSound)
      if (pending === request && dialog.open) showPlaybackState()
    } catch {
      if (request.signal.aborted) return
      if (automatic) {
        dismiss(navigator.onLine ? 'unavailable' : 'offline-film')
        return
      }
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

  function open(trigger, options = {}) {
    if (dialog.open) return
    returnTo = trigger
    automatic = Boolean(options.automatic)
    destination = undefined
    video.poster = new URL(cinematicPoster, scope).href
    video.muted = true
    dialog.showModal()
    ui['intro-skip'].focus({ preventScroll: true })
    onOpen()
    status.textContent = ''
    showPlaybackState()
    if (reduced()) return
    watchPreparation()
    void prepare({ withSound: !automatic })
  }

  function dismiss(action) {
    if (typeof action === 'string') destination = action
    clearMedia()
    dialog.close()
  }

  listen(ui['intro-skip'], 'click', dismiss)
  listen(dialog, 'cancel', event => {
    event.preventDefault()
    dismiss()
  })
  listen(ui['intro-guide'], 'click', () => {
    destination = 'guide'
    dismiss()
  })
  listen(play, 'click', () => {
    if (!source) void prepare()
    else if (video.paused) void startPlayback()
    else video.pause()
  })
  listen(audio, 'click', () => {
    const level = volume()
    if (!level) return
    video.volume = level
    video.muted = !video.muted
    if (!video.muted && video.paused) void startPlayback()
    showPlaybackState()
  })
  for (const event of ['play', 'pause']) listen(video, event, showPlaybackState)
  listen(video, 'playing', () => { status.textContent = '' })
  function mediaError() {
    if (source) dismiss('unavailable')
  }
  function watchStall() {
    cancelStall()
    stall = setTimeout(mediaError, 6000)
  }
  async function startPlayback(withSound = false) {
    const current = source
    if (!current || document.hidden) return
    if (withSound && volume() > 0 && navigator.userActivation?.isActive) {
      video.volume = volume()
      video.muted = false
    }
    watchStall()
    try {
      await video.play()
    } catch (error) {
      if (source !== current) return
      cancelStall()
      if (error.name === 'NotAllowedError') {
        if (!video.muted) {
          video.muted = true
          return startPlayback()
        }
        status.textContent = 'Select Play film to start.'
        showPlaybackState()
      } else if (video.error || error.name !== 'AbortError') mediaError()
    }
  }
  listen(video, 'waiting', () => {
    if (source && !video.paused && !document.hidden) watchStall()
  })
  for (const event of ['playing', 'pause', 'timeupdate']) listen(video, event, cancelStall)
  listen(video, 'error', mediaError)
  listen(video, 'ended', dismiss)
  listen(dialog, 'close', () => {
    if (pending || source || video.hasAttribute('poster')) clearMedia()
    onClose(returnTo, destination)
  })
  function suspend() {
    if (!dialog.open) return
    video.pause()
    video.muted = true
    showPlaybackState()
  }
  listen(document, 'visibilitychange', () => { if (document.hidden) suspend() })
  listen(window, 'pagehide', suspend)
  return { open, dispose() {
    listeners.abort()
    clearMedia()
  } }

}
