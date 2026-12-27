import test from 'node:test'
import assert from 'node:assert/strict'
import { roadmaps } from './roadmapData.js'

test('Home categories have unique roadmap tabs', () => {
  assert.deepEqual(roadmaps.map(role => role.name), [
    'Frontend Developer', 'DevOps Engineer', 'Data Analyst', 'Machine Learning',
  ])
  assert.equal(new Set(roadmaps.map(role => role.id)).size, roadmaps.length)
})

for (const role of roadmaps) {
  const skills = role.stages.flatMap(stage => stage.skills)

  test(role.name + ' has a complete branching path and stable progress keys', () => {
    assert.equal(role.stages.length, 4)
    assert.ok(role.project && role.goal)
    assert.ok(role.stages.every(stage => stage.title && stage.skills.length === 3))
    assert.equal(new Set(skills.map(skill => skill.id)).size, skills.length)
    assert.ok(skills.some(skill => skill.optional))
    assert.ok(skills.some(skill => !skill.optional))
  })

  test(role.name + ' has content for each skill drawer', () => {
    for (const skill of skills) {
      assert.ok(skill.id && skill.name && skill.why && skill.task)
      assert.ok(Number.isFinite(skill.hours) && skill.hours > 0)
      assert.equal(new URL(skill.url).protocol, 'https:')
    }
  })
}
