const carvedSpecies = new Set(['mallard','wood-duck','pintail','canada-goose','snow-goose','crane','eagle','pheasant','deer','moose'])

const discoveryArt = {
  'discovery:divide-aurora':'aurora',
  'discovery:platte-crane-passage':'cranes',
  'discovery:reedwatch-landing':'reedwatch',
  'region:mountain':'alpine',
}

const trophies = {
  decoy:'mallard', pheasant:'pheasant', observation:'crane', map:'expedition', migration:'expedition',
  'bronze-flight':'eagle', legend:'master-crest', record:'cup', medal:'medal-case', 'skill-form':'retriever',
  'aurora-frame':'alpine',
}

export function lodgePlate(index) {
  return './lodge/sporting-room-' + (index + 1) + '.webp'
}

export function trophyArtwork(item) {
  const discovery = discoveryArt[item.key]
  if (discovery) return { kind:'picture', src:'./lodge/discovery-' + discovery + '.webp' }
  if (item.key === 'rank:master-hunter' || item.badge === 'Master Hunter' && !item.species)
    return { kind:'object', src:'./lodge/trophy-master-crest.webp' }
  const object = item.species ? (carvedSpecies.has(item.species) ? item.species : 'medal-case')
    : item.key === 'honor:legend-beyond-the-map' || item.key === 'honor:legend-ten-minutes' ? 'alpine'
      : Object.hasOwn(trophies,item.art) ? trophies[item.art] : null
  if (object) return { kind:'object', src:'./lodge/trophy-' + object + '.webp' }
  return { kind:'object', src:'./lodge/' + item.art + '.webp' }
}

export const sportingArt = [
  ...new Set([...carvedSpecies,...Object.values(trophies)]),
].map(id=>'lodge/trophy-'+id+'.webp').concat(
  [...new Set(Object.values(discoveryArt))].map(id=>'lodge/discovery-'+id+'.webp'))
