import { careerStanding, dogRanks, xpAt } from './career.js'
import { journalIssues } from './career-integrity.js'
import { localHonors } from './field-honors.js'
import { masterHunterChecks, masterHunterTrials, progressionMetrics } from './progression.js'
import { legacyTimeline } from './legacy-history.js'
import { node, number, date, duration, meters } from './lodge-elements.js'

export function careerProgress(standing) {
  const track = node('progress')
  track.max = standing.span
  track.value = standing.within
  track.setAttribute('aria-label', standing.maxed ? 'Career XP complete' : 'Career XP to level ' + (standing.level + 1))
  return track
}

export function careerLine(player) {
  return standingLabel(careerStanding(player.career), player.progression.boyd)
}

function standingLabel(standing, qualified) {
  if (standing.maxed && !qualified) return 'Level 100 · qualification pending'
  return standing.rank.name + ' · Level ' + number(standing.level)
}

export function qualificationCard(player) {
  const qualified = Boolean(player.progression.boyd)
  const panel = node('section', null, 'career-ledger master-qualification')
  panel.append(node('h3', 'Boyd · Master Hunter', 'section-title'),
    node('p', qualified ? 'Qualified · Boyd and his exclusive field kit are available in the Kennel.'
      : 'Earn Boyd through field experience, mastery and wildlife discovery.'))
  const checklist = node('ul', null, 'career-requirements')
  for (const requirement of masterHunterChecks(player)) {
    const entry = node('li')
    entry.dataset.met = String(requirement.met)
    entry.append(node('strong', requirement.label), node('span',
      (requirement.met ? 'Complete · ' : '') + number(Math.min(requirement.value, requirement.target)) + ' / ' + number(requirement.target)))
    checklist.append(entry)
  }
  panel.append(checklist, node('p', 'Complete any two legendary trials · ' + masterHunterTrials.join(' · '), 'room-note'))
  return panel
}

export function careerRoom(player, insignia, navigate, retained, target) {
  const standing = careerStanding(player.career)
  const qualified = Boolean(player.progression.boyd)
  const panel = node('section',null,'sporting-career-panel')
  const current = node('div',null,'sporting-rank')
  const badge = node('div',null,'patch-badge')
  badge.append(insignia(standing.rank.emblem))
  const stripe = node('div')
  stripe.append(node('p','Career · Level '+standing.level,'legacy-eyebrow'),
    node('h3',standing.rank.name),careerProgress(standing),
    node('small',standing.maxed ? number(standing.xp)+' lifetime XP'
      : number(standing.within)+' / '+number(standing.span)+' XP toward level '+(standing.level+1)))
  current.append(badge,stripe)
  panel.append(current)
  if (standing.nextRank) panel.append(node('p','Next rank · '+standing.nextRank.name+' at Level '+standing.nextRank.level,'room-note'))
  const problems = journalIssues(player)
  if (problems.length) panel.append(node('p',problems.join(' ')+' Field Honors are paused for this profile.','room-note'))
  if (player.career.legacyLevel) panel.append(node('p','Earlier career · '+player.career.legacyRank+
    ' · Level '+player.career.legacyLevel+' · '+number(player.career.legacyXP)+' XP','room-note'))

  function link(name, route) {
    const button = node('button',name)
    button.type = 'button'
    button.dataset.lodgeRoom = route
    button.addEventListener('click',()=>navigate(route))
    return button
  }

  const records = node('section',null,'sporting-career-records')
  const preview = node('dl')
  for (const [label,value] of [
    ['Wildcard score',player.wildcardBest?number(player.wildcardBest):'—'],
    ['Gauntlet score',player.gauntletBest?number(player.gauntletBest):'—'],
    ['Longest hunt',player.records.duration?duration(player.records.duration):'—'],
    ['Farthest',player.profile.farthest?meters(player.profile.farthest):'—'],
  ]) {
    const item = node('div')
    item.append(node('dt',label),node('dd',value))
    preview.append(item)
  }
  records.append(node('h3','Field records'),preview,link('View records','records'))

  const history = node('section',null,'sporting-career-history')
  history.append(node('h3','Field milestones'))
  const chronicle = legacyTimeline(player,standing,retained)
  const bands = new Set(['Career','Rank','Lodge','Migration','Field record','Discovery'])
  const milestones = [...chronicle.dated,...chronicle.undated].filter(entry=>bands.has(entry.kind)).slice(0,4)
  const trail = node('ol',null,'sporting-career-trail')
  for (const entry of milestones) {
    const step = node('li',null,'sporting-career-step')
    step.append(node('span',entry.kind,'legacy-eyebrow'),node('strong',entry.name))
    if (entry.date) {
      const when = node('time',date(entry.date))
      when.dateTime = entry.date
      step.append(when)
    }
    trail.append(step)
  }
  history.append(milestones.length?trail:node('p','Your first completed hunt starts the field record.','room-note'),
    link('Full timeline','history'))

  const ranks = node('details',null,'sporting-rank-archive')
  ranks.append(node('summary','Rank trail · ten ranks'))
  const lineage = node('ol')
  for (const rank of dogRanks) {
    const earned = standing.level>=rank.level && (rank.level!==100 || qualified)
    const step = node('li')
    step.dataset.earned = String(earned)
    step.append(node('strong',rank.name),node('small','Level '+rank.level+(earned?' · Earned':'')))
    lineage.append(step)
  }
  ranks.append(lineage)

  const boyd = node('details',null,'sporting-boyd-tribute')
  boyd.open = target==='boyd'
  const cover = node('summary')
  const portrait = node('img')
  portrait.src = './branding/boyd-portrait.webp'
  portrait.alt = ''
  portrait.width = 64
  portrait.height = 80
  portrait.loading = 'lazy'
  const label = node('span')
  const requirements = masterHunterChecks(player)
  label.append(node('strong','Boyd · Master Hunter'),
    node('small',qualified?'Earned · signature field kit':requirements.filter(need=>need.met).length+' of '+requirements.length+' requirements'))
  cover.append(portrait,label)
  boyd.append(cover,qualificationCard(player))
  if (qualified) boyd.append(link('Boyd’s field kit','kennel'))
  if (boyd.open) requestAnimationFrame(()=>boyd.scrollIntoView({block:'nearest'}))
  return [panel,records,history,ranks,boyd]
}

export function nearbyHonor(player) {
  const values = progressionMetrics(player)
  const earned = player.progression.honors
  return localHonors.find(honor => honor.qualifies && !honor.secret && honor.checks.length === 1 &&
    !Object.hasOwn(earned, honor.id) && honor.checks.every(({ key, target }) => {
      const value = values.get(key) ?? 0
      return value > 0 && value < target && value / target >= .86
    }))
}

export function fillCareerReport(ui, report, player, openKennel, openLodge) {
  const space = ui['report-career']
  space.replaceChildren()
  space.hidden = !report.career
  if (!report.career) return
  const { earned, before, after } = report.career
  space.append(node('h3', '+' + number(earned) + ' Career XP'),
    node('p', standingLabel(after, player?.progression.boyd) +
      (after.level > before.level ? ' · Up ' + number(after.level - before.level) : '')),
    careerProgress(after))
  if (report.lodge?.tier || report.lodge?.upgrades.length) {
    const reward = node('div', null, 'report-lodge-award')
    if (report.lodge.tier) reward.append(node('strong', 'Lodge upgraded · ' + report.lodge.tier.name))
    const additions = report.lodge.upgrades
    if (additions.length) reward.append(node('p', additions.length === 1 ? additions[0].name + ' added to the Lodge'
      : number(additions.length) + ' new Lodge additions'))
    const visit = node('button', 'See the Lodge')
    visit.type = 'button'
    visit.addEventListener('click', () => openLodge(visit))
    reward.append(visit)
    space.append(reward)
  }
  if (report.newHonors.length) space.append(node('p', number(report.newHonors.length) + ' new Field Honor' + (report.newHonors.length === 1 ? '' : 's')))
  if (report.boyd) space.append(node('strong', 'Boyd and his Master Hunter kit earned'))
  if (report.gear.length) {
    const button = node('button', 'View in Kennel')
    button.type = 'button'
    const gear = report.gear.find(item => !item.breed || item.breed === player?.kennel.breed)
    button.addEventListener('click', () => openKennel(button, gear?.id))
    space.append(node('p', number(report.gear.length) + ' new equipment option' + (report.gear.length === 1 ? '' : 's')), button)
  }
  if (report.saved === false) space.append(node('p', 'Progress is in memory. Leave this page open to retry saving on your next hunt.', 'room-note'))
}
