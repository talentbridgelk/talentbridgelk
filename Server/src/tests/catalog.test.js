import test from 'node:test'
import assert from 'node:assert/strict'
import CareerRoadmap from '../models/CareerRoadmap.js'
import { loadTracks, guides } from '../utils/catalog.js'

test('Empty database gets built-in paths and guides, populated database wins', async t => {
  const rows = []
  t.mock.method(CareerRoadmap, 'find', () => ({sort: () => ({lean: async () => rows})}))
  const defaults = await loadTracks()
  assert.equal(defaults.length, 8)
  assert.ok(guides(defaults).some(g => g.skill === 'html'))
  rows.push({id:'custom'})
  assert.deepEqual(await loadTracks(), rows)
})

import {roadmaps} from '../utils/defaultTracks.js'
import {getSkillMatchPercent} from '../utils/applicantMatch.js'
test('Built-in tracks have unique progress keys and HTTPS guides',()=>{
  assert.equal(new Set(roadmaps.map(t=>t.id)).size,roadmaps.length)
  for(const track of roadmaps){
    const nodes=track.stages.flatMap(stage=>stage.skills)
    assert.equal(new Set(nodes.map(n=>n.id)).size,nodes.length)
    for(const node of nodes){
      assert.equal(new URL(node.url).protocol,'https:')
      assert.ok(node.hours>0 && node.task && node.why)
    }
  }
})
test('Applicant scores ignore qualifications, aliases and placeholders',()=>{
  assert.equal(getSkillMatchPercent(['JS','JavaScript','SQL','BSc degree'],['javascript']),50)
  assert.equal(getSkillMatchPercent(['No','Diploma'],[]),null)
})
