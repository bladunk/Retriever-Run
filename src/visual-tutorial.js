export const fieldLessons = [
  { id:'lanes', name:'Change lanes',
    instruction:'Swipe left or right, or use the arrow controls. Each input moves the Labrador by one lane.' },
  { id:'crossing', name:'Jump a water crossing',
    instruction:'Swipe up or tap the up arrow shortly before the wet edge. The same move clears low logs.' },
  { id:'timber', name:'Slide under low timber',
    instruction:'Swipe down or tap the down arrow to crouch. Line up with the gap before entering it.' },
  { id:'retrieve', name:'Retrieve a marked bird',
    instruction:'Move into its lane and run through it. Wildlife away from the trail is recorded as a sighting instead.' },
  { id:'replay', name:'Pause and play again',
    instruction:'Tap Pause when you need a break. After a hunt, Play Again takes you straight back to the trail.' },
]

export function createFieldGuide(ui) {
  const dialog = ui.tutorial
  const video = ui['lesson-video']
  const previous = ui['lesson-previous']
  const next = ui['lesson-next']
  let request
  let source
  let index = 0

  function releaseClip() {
    request?.abort()
    request = undefined
    video.pause()
    video.removeAttribute('poster')
    if (!source) return
    video.removeAttribute('src')
    video.load()
    URL.revokeObjectURL(source)
    source = undefined
  }

  async function showClip(step) {
    releaseClip()
    index = step
    const { id,name,instruction } = fieldLessons[index]
    ui['lesson-title'].textContent = name
    ui['lesson-instruction'].textContent = instruction
    ui['lesson-number'].textContent = (index+1) + ' / ' + fieldLessons.length
    const status = ui['lesson-status']
    status.textContent = ''
    previous.disabled = !index
    next.disabled = index === fieldLessons.length - 1
    video.setAttribute('aria-label',name)
    video.poster = './lodge/guide-' + id + '.webp'
    const pending = request = new AbortController()
    try {
      // Fetch the verified full clip so media byte range requests work offline.
      const response = await fetch('./lodge/guide-' + id + '.mp4',{signal:pending.signal})
      if (!response.ok) throw new Error('Clip unavailable')
      const blob = await response.blob()
      if (request !== pending || !dialog.open) return
      source = URL.createObjectURL(blob.type === 'video/mp4' ? blob : new Blob([blob],{type:'video/mp4'}))
      video.src = source
    } catch {
      if (request === pending)
        status.textContent = 'The clip is unavailable. Its instruction is shown above.'
    }
  }

  previous.addEventListener('click',()=>void showClip(index-1))
  next.addEventListener('click',()=>void showClip(index+1))
  dialog.addEventListener('guide-open',()=>void showClip(0))
  dialog.addEventListener('close',releaseClip)
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && dialog.open) video.pause()
  })
}
