import { collectionSearch, matchesCollection, recentlyEarned } from './collection-browser.js'
import { checkLabel, honors, honorTiers, localHonors } from './field-honors.js'
import { progressionMetrics } from './progression.js'
import { date, node, number } from './lodge-elements.js'
import { kennelItems } from './kennel-catalog.js'
import { verifiedHonorRequirements } from './ranked-camp.js'
import { honorDisplay } from './lodge-progress.js'
import { trophyArtwork } from './lodge-art.js'

export function honorFamilies(items) {
  const families = new Map()
  for (const honor of items) {
    const suffix = ' · ' + honor.tier
    const isSeries = !honor.secret && honor.name.endsWith(suffix) && /-[1-5]$/.test(honor.id)
    const id = isSeries ? honor.id.slice(0,-2) : honor.id
    if (!families.has(id)) families.set(id,{ label:isSeries ? honor.name.slice(0,-suffix.length) : honor.name, tiers:[] })
    families.get(id).tiers.push(honor)
  }
  return [...families.values()]
}

export const honorShelves = {
  'Waterfowl': ['Retrieval & Waterfowl'],
  'Wildlife & Upland': ['Wildlife & Upland'],
  'Great Migration': ['Exploration','Regional'],
  'Fieldwork': ['Obstacle Mastery'],
  'Survival & Mastery': ['Skill & Survival','Secrets','Hall of Shame'],
  'Career & Legacy': ['Lifetime','Legendary','Worldwide Camp'],
}

const order = honorTiers

export function fieldMedal(tier, earned = true) {
  const medal = node('span',tier === 'Master Hunter' ? '★' : ['I','II','III','IV'][order.indexOf(tier)] ?? '✦','field-medal')
  medal.dataset.medal = tier.toLowerCase().replaceAll(' ','-')
  medal.toggleAttribute('data-earned',earned)
  medal.setAttribute('role','img')
  medal.setAttribute('aria-label',tier + (earned ? ' earned' : ' locked'))
  return medal
}

export function fieldHonorsRoom(player, insignia, legacyPanels, category, competitive = []) {
  const earned = player.progression.honors
  const verified = new Set(competitive)
  const owns = honor => Object.hasOwn(earned,honor.id) || verified.has(honor.id)
  const values = progressionMetrics(player)
  const root = node('section',null,'patch-section challenge-honors')
  const search = collectionSearch('Search Field Honors')
  const shelves = node('div',null,'award-shelves')
  shelves.setAttribute('aria-label','Field Honor collections')
  const grid = node('div',null,'award-families')
  const heading = node('h3','Field Honors','section-title')
  const label = node('h4')
  const all = honorFamilies(honors)
  const individualLegacy = node('details',null,'career-ledger')
  individualLegacy.append(node('summary','Earlier patches and Hall of Shame'),...legacyPanels)
  let current = Object.keys(honorShelves).find(key => honorShelves[key].includes(category))

  function requirement(honor) {
    const owned = owns(honor)
    const secret = honor.secret && !owned
    const entry = node('section',null,'award-requirement')
    entry.dataset.honor = honor.id
    entry.append(fieldMedal(honor.tier,owned),node('strong',secret ? 'Secret Field Honor' : honor.name))
    const onlineRequirement = verifiedHonorRequirements[honor.id]
    if (earned[honor.id]) {
      const awarded = node('time',date(earned[honor.id]))
      awarded.dateTime = earned[honor.id]
      entry.append(awarded)
    }
    if (onlineRequirement || honor.pending || secret) {
      entry.append(node('p',onlineRequirement ?? (secret ? 'Discover this combination on a hunt.' : 'Pending verified Camp play.')))
    } else {
      const list = node('ul',null,'career-requirements')
      for (const check of honor.checks) {
        const item = node('li',checkLabel(check))
        if (values.has(check.key) && !owned) item.append(node('small',number(Math.floor(values.get(check.key))) + ' recorded'))
        list.append(item)
      }
      entry.append(list)
      const gear = kennelItems.filter(item => item.honor === honor.id)
      if (gear.length) entry.append(node('small',gear.length + ' gear options'))
    }
    return entry
  }

  function familyEntry(family) {
    const tiers = family.tiers.toSorted((a,b) => order.indexOf(a.tier) - order.indexOf(b.tier))
    const hidden = tiers[0].secret && !owns(tiers[0])
    const disclosure = node('details',null,'award-family')
    const title = node('summary')
    const medals = node('span',null,'medal-row')
    medals.append(...tiers.map(honor => fieldMedal(honor.tier,owns(honor))))
    const next = tiers.find(honor => !owns(honor))
    const artwork = node('img',null,'sporting-family-art')
    artwork.alt = ''
    artwork.loading = 'lazy'
    artwork.width = artwork.height = 60
    artwork.src = trophyArtwork(hidden ? {art:'medal'} : honorDisplay(tiers[0])).src
    const wording = node('span',null,'sporting-family-title')
    const highest = tiers.findLast(owns)
    wording.append(node('strong',hidden?'Secret Field Honor':family.label),medals)
    if (highest) wording.append(node('small',highest.tier+' earned'))
    if (next && !hidden && !next.pending) {
      const fraction = Math.min(...next.checks.map(check=>Math.min(1,(values.get(check.key)??0)/check.target)))
      const text = next.tier + ' · ' + checkLabel(next.checks[0]) + (next.checks.length > 1 ? ' + ' + (next.checks.length-1) : '')
      const progress = node('progress')
      progress.max = 1
      progress.value = fraction
      progress.setAttribute('aria-label',next.tier+' progress')
      wording.append(node('small',text),progress)
    } else if (next) wording.append(node('small',hidden?'Undiscovered':'Next '+next.tier))
    title.append(artwork,wording)
    disclosure.append(title)
    disclosure.addEventListener('toggle',() => {
      if (disclosure.open && disclosure.children.length === 1) disclosure.append(...tiers.map(requirement))
    })
    return disclosure
  }

  function render() {
    for (const button of shelves.children) button.setAttribute('aria-pressed',String(button.dataset.shelf === current && !search.value))
    const query = search.value.trim()
    let families
    if (query) families = all.filter(group => group.tiers.some(honor =>
      matchesCollection(query,honor.secret && !owns(honor) ? 'Secret Field Honor' : honor.name,honor.category)))
    else if (current) families = all.filter(group => honorShelves[current].includes(group.tiers[0].category))
    else {
      const recent = all.filter(group => group.tiers.some(owns)).toSorted((a,b) =>
        recentlyEarned(earned[a.tiers.findLast(owns).id],earned[b.tiers.findLast(owns).id])).slice(0,3)
      const near = all.filter(group => !recent.includes(group)).flatMap(group => {
        const honor = group.tiers.find(item => !owns(item))
        const check = honor?.checks[0]
        if (!check || honor.secret || honor.pending || honor.checks.length !== 1 || !values.has(check.key)) return []
        const fraction = values.get(check.key) / check.target
        return fraction > .55 && fraction < 1 ? [{group,fraction}] : []
      }).toSorted((a,b) => b.fraction-a.fraction).slice(0,3).map(({group}) => group)
      families = [...recent,...near]
    }
    label.textContent = query ? 'Search results' : current ?? 'Recent and within reach'
    grid.replaceChildren(...(families.length ? families.map(familyEntry) :
      [node('p',query ? 'No honors match that search.' : 'Choose a collection to see its requirements.', 'room-note')]))
  }

  for (const [name,categories] of Object.entries(honorShelves)) {
    const catalog = honors.filter(honor => categories.includes(honor.category))
    const chip = node('button',null,'award-shelf')
    chip.type = 'button'
    chip.dataset.shelf = name
    chip.append(node('strong',name),node('small',catalog.filter(owns).length + ' / ' + catalog.length))
    chip.addEventListener('click',() => { current = current === name ? undefined : name; search.value = ''; render() })
    shelves.append(chip)
  }
  search.addEventListener('input',render)
  root.append(heading,node('p',number(Object.keys(earned).length) + ' of ' + number(localHonors.length) + ' local honors earned','room-note'),
    shelves,search,label,grid,individualLegacy)
  render()
  return [root]
}
