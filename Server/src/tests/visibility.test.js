import test from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import Job from '../models/Job.js'
import routes from '../routes/jobRoutes.js'

test('Public job queries always require approval', async t => {
  let filter
  t.mock.method(Job, 'find', f => {
    filter = f
    return { sort: () => ({ lean: async () => [] }) }
  })
  t.mock.method(Job, 'findOne', f => {
    filter = f
    return { lean: async () => null }
  })
  const server = express().use(routes).listen(0, '127.0.0.1')
  t.after(() => server.close())
  await new Promise(resolve => server.once('listening', resolve))
  const url = 'http://127.0.0.1:' + server.address().port
  assert.equal((await fetch(url)).status, 200)
  assert.deepEqual(filter, {reviewStatus:'Approved', isOpen:true})
  assert.equal((await fetch(url + '/?includeClosed=true')).status, 200)
  assert.deepEqual(filter, {reviewStatus:'Approved'})
  const id = '123456789012345678901234'
  assert.equal((await fetch(url + '/' + id)).status, 404)
  assert.deepEqual(filter, {_id:id, reviewStatus:'Approved'})
})
