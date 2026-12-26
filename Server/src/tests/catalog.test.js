import test from 'node:test'
import assert from 'node:assert/strict'
import CareerRoadmap from '../models/CareerRoadmap.js'
import { loadTracks, guides } from '../utils/catalog.js'

test('Empty database gets built-in paths and guides, populated database wins', async t => {
  const rows = []
  t.mock.method(CareerRoadmap, 'find', () => ({sort: () => ({lean: async () => rows})}))
  const defaults = await loadTracks()
  assert.equal(defaults.length, 4)
  assert.ok(guides(defaults).some(g => g.skill === 'html'))
  rows.push({id:'custom'})
  assert.deepEqual(await loadTracks(), rows)
})
