import test from 'node:test'
import assert from 'node:assert/strict'
import { splitRequirements, getSkillMatchPercent, rank } from './skillMatch.js'

test('Education and placeholders do not become lessons', () => {
  const values = ['Degree of software engineering', 'Satisfied Degree of OUSL', 'No', 'N/A']
  assert.equal(splitRequirements(values).education.length, 2)
  assert.equal(getSkillMatchPercent(values, ['React']), null)
  assert.deepEqual(rank([{skills: values}], [])[0].gaps, [])
})
test('Technical match ignores degrees and counts aliases once', () => {
  const values = ['BSc', 'React', 'React.js', 'CSS']
  assert.equal(getSkillMatchPercent(values, ['React']), 50)
  assert.deepEqual(rank([{skills: values}], ['React'])[0].gaps, ['CSS'])
})
