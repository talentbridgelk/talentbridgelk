import test from 'node:test'
import assert from 'node:assert/strict'
import { getCv } from './cvDocument.js'

test('preview and download accept PDF bytes and use bearer authentication', async t=>{
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.ok(url.endsWith('/applications/123/cv'))
    assert.equal(options.headers.Authorization,'Bearer example')
    return new Response('%PDF-1.7 fixture',{headers:{'Content-Type':'application/octet-stream'}})
  })
  const blob=await getCv('123','Bearer example')
  assert.equal(blob.type,'application/pdf')
  assert.equal(await blob.text(),'%PDF-1.7 fixture')
})
test('CV failures show HTTP status and never display HTML as a PDF',async t=>{
  const responses=[new Response('Forbidden',{status:403}),new Response('<html>')]
  t.mock.method(globalThis,'fetch',async()=>responses.shift())
  await assert.rejects(getCv('123','Bearer example'),/403/)
  await assert.rejects(getCv('123','Bearer example'),/not a PDF/)
})
