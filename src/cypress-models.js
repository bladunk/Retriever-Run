import { forestModel } from './forest-models.js'
import forms from './assets/environment/cypress-meshes.js'
import { packedGeometry } from './packed-geometry.js'

const names = ['CypressSpire', 'CypressFloodplain', 'CypressDistance', 'SwampPalmetto']
const templates = []

export function cypressModel(form) {
  if (form === 0 || form === 1) return forestModel('cypress',true,form)
  return templates[form] ??= packedGeometry(forms[names[form]])
}
