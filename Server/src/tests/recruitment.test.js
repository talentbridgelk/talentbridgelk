import test from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import { decisionChange } from '../utils/decision.js'
import routes from '../routes/employerRoutes.js'
import Application from '../models/Application.js'
import Job from '../models/Job.js'
import Profile from '../models/Profile.js'

test('decisions require reasons, reject repeats, and preserve prior status', () => {
  const reject = {previous:'pending',status:'rejected'}
  assert.ok(decisionChange('Pending',reject).error)
  assert.ok(decisionChange('Pending',{...reject,reason:'a'.repeat(501)}).error)
  const result = decisionChange('Pending',{...reject,reason:'  More SQL practice needed  '})
  assert.equal(result.event.reason,'More SQL practice needed')
  assert.ok(decisionChange('rejected',reject).conflict)
  const reconsider = decisionChange('Rejected',{previous:'rejected',status:'shortlisted'})
  assert.equal(reconsider.event.from,'rejected')
  assert.equal(reconsider.reason,'')
  assert.ok(decisionChange('shortlisted',{previous:'shortlisted',status:'shortlisted'}).conflict)
})

test('owner-only review, version checks, history and retention', async t => {
  process.env.STUDY_SUPABASE_URL='https://fixture.invalid'
  process.env.STUDY_PUBLIC_KEY='fixture'
  delete process.env.SMTP_HOST
  const http=global.fetch
  t.mock.method(global,'fetch',async(_,opts)=>({ok:true,json:async()=>({
    id:opts.headers.authorization.slice(7),email:'employer@example.invalid'
  })}))
  t.mock.method(Profile,'findOne',()=>({lean:async()=>({role:'employer',isVerified:true})}))
  const id='123456789012345678901234'
  let job=Job.hydrate({_id:id,postedBy:'owner',company:'Demo',isOpen:false,reviewStatus:'Approved',title:'Developer',updatedAt:new Date()})
  const app={_id:id,job,status:'pending',updatedAt:new Date(),studentEmail:'student@example.invalid'}
  t.mock.method(Job,'findById',async()=>job)
  t.mock.method(Application,'exists',async()=>true)
  t.mock.method(Application,'findById',()=>({populate:async()=>app}))
  let writes=0
  t.mock.method(Application,'findOneAndUpdate',async(filter,update)=>{
    assert.equal(String(filter.job),id)
    assert.equal(filter.status,'pending')
    assert.equal(filter.updatedAt,app.updatedAt)
    assert.equal(update.$push.decisions.reason,'Missing SQL')
    writes++
    return {_id:id,status:update.$set.status}
  })
  const server=express().use(express.json()).use(routes).listen(0,'127.0.0.1')
  t.after(()=>server.close())
  await new Promise(resolve=>server.once('listening',resolve))
  const base='http://127.0.0.1:'+server.address().port
  const send=(who,body)=>http(base+(body?'/applications/'+id+'/status':'/jobs/'+id),{
    method:body?'PATCH':'DELETE',headers:{Authorization:'Bearer '+who,'Content-Type':'application/json'},body:JSON.stringify(body)
  })
  const decision={status:'rejected',previous:'pending',version:app.updatedAt.toISOString(),reason:'Missing SQL'}
  assert.equal((await send('other',decision)).status,403)
  assert.equal((await send('owner',{...decision,version:'old'})).status,409)
  assert.equal((await send('owner',{...decision,reason:''})).status,400)
  assert.equal((await send('owner')).status,409)
  assert.equal((await send('owner',decision)).status,200)
  assert.equal(writes,1)
  const edit = body=>http(base+'/jobs/'+id,{
    method:'PUT',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:JSON.stringify(body)
  })
  t.mock.method(Job,'findOneAndUpdate',async(filter,update)=>{
    assert.equal(filter.postedBy,'owner')
    assert.equal(filter.reviewStatus,'Approved')
    const data={...job.toObject(),...update.$set}
    job=Job.hydrate(data)
    return data
  })
  assert.equal((await (await edit({isOpen:true})).json()).isOpen,true)
  assert.equal((await (await edit({isOpen:false})).json()).isOpen,false)
  const changed=await (await edit({title:'Junior Developer'})).json()
  assert.equal(changed.reviewStatus,'Pending')
  assert.equal(changed.isOpen,false)
  assert.equal((await edit({isOpen:true})).status,403)
})
