import test from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import routes from '../routes/applicationRoutes.js'
import Application from '../models/Application.js'
import Job from '../models/Job.js'
import Profile from '../models/Profile.js'

test('PDF application validates, stores once and authorizes downloads',async t=>{
  process.env.STUDY_SUPABASE_URL='https://example.invalid'
  process.env.STUDY_PUBLIC_KEY='fixture'
  delete process.env.SMTP_HOST
  const http=global.fetch
  t.mock.method(global,'fetch',async(_,opts)=>{
    const id=opts.headers.authorization.slice(7)
    return {ok:id!=='bad',status:401,json:async()=>({id,email:id+'@example.invalid'})}
  })
  const id='123456789012345678901234'
  const job={_id:id,postedBy:'owner',title:'Test'}
  let doc
  t.mock.method(Profile,'findOne',({userId})=>({lean:async()=>({role:['student','second'].includes(userId)?'student':'employer'})}))
  t.mock.method(Job,'findOne',filter=>({lean:async()=>filter.reviewStatus==='Approved'&&filter.isOpen?job:null}))
  t.mock.method(Application,'create',async data=>{
    if(doc)throw Object.assign(new Error('duplicate'),{code:11000})
    doc=new Application(data)
    await doc.validate()
    return doc
  })
  t.mock.method(Application,'findById',()=>({
    populate:()=>({lean:async()=>({...doc.toObject(),job})}),
    select:async()=>doc
  }))
  const server=express().use(routes).listen(0,'127.0.0.1')
  t.after(()=>server.close())
  await new Promise(resolve=>server.once('listening',resolve))
  const base='http://127.0.0.1:'+server.address().port
  const pdf=Buffer.from('%PDF-1.7\nfixture\n%%EOF')
  const post=(body,who='student')=>http(base+'/?jobId='+id,{method:'POST',headers:{'Content-Type':'application/pdf',Authorization:'Bearer '+who},body})
  assert.equal((await post(pdf,'bad')).status,401)
  assert.equal((await post(pdf,'owner')).status,403)
  assert.equal((await post('text')).status,400)
  assert.equal((await post(Buffer.alloc(2097153))).status,413)
  const result=await post(pdf)
  assert.equal(result.status,201)
  assert.equal((await result.json()).cvPdf,undefined)
  assert.equal(Application.schema.path('cvPdf').options.select,false)
  assert.equal((await post(pdf)).status,409)
  const download=who=>http(base+'/'+doc._id+'/cv',{headers:{Authorization:'Bearer '+who}})
  assert.equal((await download('other')).status,403)
  for(const who of ['student','owner']){
    const res=await download(who)
    assert.equal(res.status,200)
    assert.deepEqual(Buffer.from(await res.arrayBuffer()),pdf)
  }
  assert.ok(Application.schema.indexes().some(([fields,options]) =>
    fields.job && fields.studentId && options.unique))
  t.mock.method(Application,'findOne',filter=>({select:fields=>({lean:async()=>{
    assert.equal(fields,'_id status hasCv createdAt rejectionReason decisions')
    return filter.job===id && filter.studentId===doc.studentId ? {status:doc.status,hasCv:doc.hasCv} : null
  }})}))
  const mine=who=>http(base+'/mine/'+id,{headers:{Authorization:'Bearer '+who}}).then(r=>r.json())
  assert.equal(await mine('second'),null)
  assert.equal((await mine('student')).status,'pending')
  const matches=f=>f.studentId===doc.studentId && f._id===String(doc._id) && f.status.$in.includes(doc.status)
  t.mock.method(Application,'updateOne',async(f,update)=>{
    if(!matches(f)) return {matchedCount:0}
    doc.set(update.$set)
    return {matchedCount:1}
  })
  t.mock.method(Application,'deleteOne',async f=>{
    if(!matches(f)) return {deletedCount:0}
    doc=null
    return {deletedCount:1}
  })
  const change=(method,who='student',body=pdf)=>http(base+'/'+doc._id+(method==='PUT'?'/cv':''),{
    method,headers:{Authorization:'Bearer '+who,'Content-Type':'application/pdf'},body:method==='PUT'?body:undefined
  })
  for(const method of ['PUT','DELETE']){
    assert.equal((await change(method,'second')).status,409)
    assert.equal((await change(method,'owner')).status,403)
    for(const status of ['Shortlisted','rejected']){
      doc.status=status
      assert.equal((await change(method)).status,409)
    }
    doc.status='Pending'
  }
  assert.equal((await change('PUT','student','bad')).status,400)
  const next=Buffer.from('%PDF-1.7\nupdated\n%%EOF')
  assert.equal((await change('PUT','student',next)).status,204)
  assert.deepEqual(Buffer.from(await (await download('student')).arrayBuffer()),next)
  assert.equal((await change('DELETE')).status,204)
  assert.equal(doc,null)
  assert.equal((await post(pdf)).status,201)
})
