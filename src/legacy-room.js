import { shareFrom } from './share-entry.js'
import { careerStanding, xpAt } from './career.js'
import { expeditionRegions } from './expedition.js'
import { checkLabel } from './field-honors.js'
import { date, node, number } from './lodge-elements.js'
import { migrationMap } from './lodge-map.js'
import { availableFinish, completeMigrations, earnedTrophies, lodgeFinishes, lodgeProgress, lodgeRequirements, lodgeTiers,
  migrationStop, trophyFor, trophyLimit } from './lodge-progress.js'
import { lodgePlate, trophyArtwork } from './lodge-art.js'
import './legacy-room.css'

const galleryPriority = { legend: 0, discovery: 1, retrieves: 2, wildlife: 3, career: 4, regional: 5, honors: 6 }

export function exhibitButton(label, click, style) {
  const button = node('button', label, style)
  button.type = 'button'
  button.addEventListener('click', click)
  return button
}

function photo(path, width, height, alt = '') {
  const img = node('img')
  img.src = path
  img.width = width
  img.height = height
  img.alt = alt
  img.decoding = 'async'
  return img
}

export function exhibitImage(item) {
  const mat = node('span', null, 'exhibit-art')
  const artwork = trophyArtwork(item)
  mat.dataset.art = artwork.kind
  mat.dataset.grade = item.badge ?? ''
  const image = photo(artwork.src, 240, 180)
  image.loading = 'lazy'
  mat.append(image)
  return mat
}

export function exhibitCaption(item) {
  const body = node('div', null, 'exhibit-caption')
  const description = item.description
  if (description) body.append(node('p', description))
  if (item.territory) body.append(node('p', expeditionRegions.find(region => region.key === item.territory)?.name, 'legacy-muted'))
  if (item.checks?.length) {
    const list = node('ul')
    for (const check of item.checks) list.append(node('li', checkLabel(check)))
    body.append(list)
  }
  if (item.date) {
    const time = node('time', date(item.date), 'legacy-muted')
    time.dateTime = item.date
    body.append(time)
  }
  return body
}

export function chooseExhibits(player, selected = player.lodgeDisplay.pins) {
  const pins = selected.map(key => trophyFor(player,key)).filter(Boolean)
  const automatic = earnedTrophies(player).filter(item => item.category !== 'hall' && !pins.some(pin => pin.key === item.key))
    .sort((left,right) => galleryPriority[left.category] - galleryPriority[right.category] ||
      (Date.parse(right.date) || 0) - (Date.parse(left.date) || 0) || left.name.localeCompare(right.name))
  const shelves = pins.slice()
  const families = new Set(pins.map(item => trophyArtwork(item).src))
  for (const item of automatic) {
    if (shelves.length >= trophyLimit) break
    const artwork = trophyArtwork(item).src
    if (families.has(artwork)) continue
    families.add(artwork)
    shelves.push(item)
  }
  return shelves
}

export function legacyInterior(player, context) {
  const { lodge, navigate, preview } = context
  const standing = careerStanding(player.career)
  const progress = lodgeProgress(player,standing)
  const scene = node('section', null, 'legacy-cabin lodge-interior sporting-cabin')
  const tier = progress.tier
  const tierIndex = lodgeTiers.indexOf(tier)
  const qualified = Boolean(player.progression.boyd) && !player.progression.paused
  scene.dataset.tier = tier.id
  const displayedName = qualified ? 'Master Hunter’s Lodge' : tier.name
  scene.dataset.finish = player.lodgeDisplay.finish ?? lodgeFinishes[tierIndex].id
  const title = node('div', null, 'sporting-lodge-title')
  title.append(node('p','Lodge ' + tier.numeral + ' · Career level ' + standing.level,'legacy-eyebrow'),
    node('h3',displayedName))
  if (preview) title.append(node('span','Art Studio · simulated career','legacy-preview-label'))

  const room = node('div', null, 'sporting-interior')
  const plate = node('div',null,'sporting-plate-layout')
  room.append(plate)
  const backdrop = photo(lodgePlate(tierIndex),1320,880,tier.description)
  backdrop.fetchPriority = 'high'
  backdrop.className = 'sporting-interior-plate'
  plate.append(backdrop)
  if (qualified) {
    const portrait = exhibitButton('', () => navigate('career','boyd'),'sporting-boyd-frame')
    portrait.setAttribute('aria-label','Inspect Boyd’s tribute')
    portrait.append(photo('./branding/boyd-portrait.webp',768,960))
    plate.append(portrait)
  }
  const shelf = node('div',null,'sporting-mantel')
  shelf.setAttribute('role','region')
  shelf.setAttribute('aria-label','Earned Lodge displays')
  const caption = node('section',null,'legacy-inspection')
  caption.hidden = true
  caption.setAttribute('aria-label','Display inspection')
  const exhibits = chooseExhibits(player)
  const stops = completeMigrations(player)
  const furnishing = progress.upgrades.at(-1)
  const utility = node('div',null,'sporting-lodge-utility')
  utility.append(exhibitButton('Migration map', () => navigate('migration')),
    exhibitButton('Share Lodge',event => shareFrom(event.currentTarget, () => ({
      kind:'lodge', title:displayedName, name:preview ? undefined : context.publicNickname,
      image:lodgePlate(tierIndex),
      exhibits:exhibits.map(item=>({title:item.name,image:trophyArtwork(item).src})),
      notes:[lodgeFinishes.find(item=>item.id===scene.dataset.finish)?.name ?? tier.name,
        [qualified ? 'Boyd tribute' : '', furnishing?.name, stops ? 'Great Migration completed' : ''].filter(Boolean).join(' · ')],
      footer:preview ? 'ART STUDIO · SIMULATED LODGE' : 'EARNED LODGE · TIER ' + tier.numeral,
    }))))
  function inspect(item, trigger) {
    const header = node('h4', item.name)
    const close = exhibitButton('Close', () => {
      caption.hidden = true
      trigger.focus({ preventScroll:true })
      shelf.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed','false')
    })
    const headerBar = node('div', null, 'legacy-inspection-heading')
    headerBar.append(node('p',item.badge,'legacy-eyebrow'), close, header)
    const content = exhibitCaption(item)
    if (item.key) content.append(exhibitButton('Manage display', () => navigate('collection',item.key)))
    caption.replaceChildren(headerBar,content)
    caption.hidden = false
    header.tabIndex = -1
    caption.scrollIntoView({ block:'nearest' })
    header.focus({ preventScroll:true })
  }
  for (const item of exhibits) {
    const button = exhibitButton('', () => {
      for (const peer of shelf.children) peer.setAttribute('aria-pressed',String(peer === button))
      inspect(item, button)
    }, 'sporting-shelf-item')
    button.setAttribute('aria-pressed','false')
    button.dataset.exhibit = item.key
    button.setAttribute('aria-label','Inspect ' + item.name)
    button.append(exhibitImage(item))
    shelf.append(button)
  }
  if (shelf.children.length) plate.append(shelf)
  if (qualified) title.append(exhibitButton('Boyd tribute', () => navigate('career','boyd'), 'sporting-boyd'))
  scene.append(room,title,caption)
  const doors = node('nav',null,'sporting-lodge-doors')
  doors.setAttribute('aria-label','Lodge rooms')
  for (const [key, label] of [['collection','Trophy Room'],['trophies','Field Honors'],['career','Career']]) {
    const door = exhibitButton(label, () => navigate(key))
    door.dataset.lodgeRoom = key
    doors.append(door)
  }

  const next = lodgeTiers[tierIndex + 1]
  const progressPanel = node('details',null,'sporting-next-lodge')
  if (next) {
    const title = node('summary')
    title.append(node('strong',next.name),node('small','Next Lodge · Level ' + next.level))
    progressPanel.append(title)
    progressPanel.addEventListener('toggle',() => {
      if (!progressPanel.open || progressPanel.children.length > 1) return
      const rail = node('progress')
      rail.max = xpAt(next.level) - xpAt(tier.level)
      rail.value = standing.xp - xpAt(tier.level)
      rail.setAttribute('aria-label','XP toward ' + next.name)
      progressPanel.append(photo(lodgePlate(tierIndex+1),1320,880,next.description),rail,
        node('p',number(xpAt(next.level)-standing.xp)+' career XP to Level '+next.level,'legacy-muted'))
    })
  }

  const decor = node('details', null, 'legacy-decor')
  decor.append(node('summary','Display styling'))
  const choices = node('div', null, 'legacy-fabric-options')
  choices.setAttribute('role','group')
  choices.setAttribute('aria-label','Earned material choices')
  const status = node('p',null,'legacy-muted')
  status.setAttribute('role','status')
  for (const finish of lodgeFinishes) {
    const entitled = availableFinish(finish.id,player)
    const button = exhibitButton('', () => {
      const saved = lodge.setLodgeFinish(player.id,finish.id)
      if (saved) {
        scene.dataset.finish = finish.id
        for (const entry of choices.children) entry.setAttribute('aria-pressed',String(entry === button))
      }
      status.textContent = saved ? 'Displayed · ' + finish.name : 'This display could not be saved.'
    })
    button.dataset.fabric = finish.id
    button.disabled = !entitled || lodge.practice && !preview
    button.setAttribute('aria-pressed',String(finish.id === scene.dataset.finish))
    button.append(node('i'),node('span',finish.name),node('small', entitled ? 'Available' : 'Level ' + finish.level))
    choices.append(button)
  }
  decor.append(choices,status)
  const latest = node('section',null,'legacy-room-notes')
  if (progress.upgrades.length) {
    const additions = node('details', null, 'legacy-additions')
    additions.append(node('summary', 'Cabin additions · ' + progress.upgrades.length))
    const list = node('ul')
    for (const upgrade of progress.upgrades.toReversed()) {
      const row = node('li')
      row.append(node('strong',upgrade.name),node('span',lodgeRequirements(upgrade),'legacy-muted'))
      list.append(row)
    }
    additions.append(list)
    latest.append(additions)
  }
  return next ? [scene,doors,progressPanel,utility,decor,latest] : [scene,doors,utility,decor,latest]
}

export function routeWall(player, selectTerritory) {
  const total = completeMigrations(player)
  const plate = node('figure', null, 'legacy-route-wall')
  plate.dataset.complete = String(Boolean(total))
  const map = migrationMap()
  map.draw(player,Math.max(0,player.migration.farthest - 1))
  plate.append(map.canvas)
  const caption = node('figcaption')
  caption.append(node('span', total ? 'A JOURNEY COMPLETED' : 'THE LONG WAY NORTH','legacy-eyebrow'),
    node('h4', 'The Great Migration'),
    node('p', total ? number(total) + (total === 1 ? ' complete crossing' : ' complete crossings')
      : number(player.migration.farthest) + ' of 15 territories reached'))
  plate.append(caption)
  const route = node('ol',null,'legacy-route-engraving')
  for (const region of expeditionRegions) {
    const stop = migrationStop(player,region.index)
    const row = node('li')
    const stopButton = exhibitButton(region.name,() => selectTerritory(region.index))
    row.append(stopButton)
    row.dataset.reached = String(stop.reached || Boolean(total))
    route.append(row)
  }
  return { plate, route, draw: map.draw }
}
