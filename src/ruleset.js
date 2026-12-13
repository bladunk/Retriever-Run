export const legacyMigrationRuleset = 'migration-30-phase-03'
export const courseRuleset = 'migration-30-phase-05'
export const localCourseRuleset = 'migration-30-raptor'
export const masteryCourseRuleset = 'migration-30-mastery-1'
export const challengeCourseRuleset = 'migration-30-challenge-1'
export const challengeReplayVersion = 'masters-challenge-1'
export const wildcardCourseRuleset = 'migration-30-wildcard-solo-1'
export const untamedCourseRuleset = 'migration-30-untamed-solo-1'
export const gauntletCourseRuleset = 'migration-30-gauntlet-1'
export const gauntletReplayVersion = 'the-gauntlet-1'
export const usesMasteryMovement = course => course === wildcardCourseRuleset || course === untamedCourseRuleset || course === masteryCourseRuleset ||
  course === challengeCourseRuleset || course === gauntletCourseRuleset

export function selectHuntCourse({ ticket, preview = false, preset, untamed = false, solo = 'wildcard' } = {}) {
  if (ticket) return ticket.course
  if (preview ? preset === 'untamed' : untamed || solo === 'untamed') return untamedCourseRuleset
  if (preview ? preset === 'wildcard' : solo !== 'gauntlet') return wildcardCourseRuleset
  if (preview && preset === 'phase05') return courseRuleset
  if (preview && preset === 'mastery') return masteryCourseRuleset
  if (preview && preset === 'challenge') return challengeCourseRuleset
  if (preview && preset !== 'gauntlet') return localCourseRuleset
  return gauntletCourseRuleset
}

export const courseScoreKey = course => course === wildcardCourseRuleset ? 'wildcardBest'
  : course === untamedCourseRuleset ? 'untamedBest'
  : course === gauntletCourseRuleset ? 'gauntletBest'
  : course === challengeCourseRuleset ? 'challengeBest'
  : course === masteryCourseRuleset ? 'masteryBest' : null
export function personalCourseScore(player, course) {
  const key = courseScoreKey(course)
  return key ? player[key] ?? 0 : player.profile.best
}

export const migrationCourse = value =>
  [wildcardCourseRuleset, untamedCourseRuleset, gauntletCourseRuleset, challengeCourseRuleset, masteryCourseRuleset, localCourseRuleset, courseRuleset, legacyMigrationRuleset].includes(value)
// Last deployed Camp season predates lane-bound slides and alternate scoring.
// Switch only when the backend isolates and authorizes the new gameplay rules.
export const campRuleset = 'phase-01'
