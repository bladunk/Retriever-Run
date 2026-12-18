// Reconstruct the five reviewed production-renderer takes, with row crossing
// times and lane order for the contact sheet. No changes to normal spawning.
import assert from 'node:assert/strict'
import { createWildcardCourse } from '../src/wildcard-course.js'
import { dressWildcard,forms } from '../src/obstacle-forms.js'
const result=[]
const seen=new Set()
for(const [seed,start] of [[9,31.5],[9,66.5],[1,192.5],[8,383],[11,467]]) {
  const next=dressWildcard(createWildcardCourse(seed),seed)
  const shots=[]
  for(let row=next();row.time<start+6;row=next()) if (row.time>=start+.5)
    for(const item of row.entities) if(item.form) {
      seen.add(item.form.id)
      shots.push({time:+row.time.toFixed(3),lane:item.lane,id:item.form.id,style:item.formVariant})
    }
  result.push({seed,start,shots})
}
assert.deepEqual(seen,new Set(forms.map(f=>f.id)))
console.log(JSON.stringify(result,null,2))
