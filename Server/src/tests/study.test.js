import Student from '../models/Student.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import mongoose from 'mongoose'
import study from '../routes/study.js'
import Profile from '../models/Profile.js'
import Job from '../models/Job.js'
import Application from '../models/Application.js'
import CareerRoadmap from '../models/CareerRoadmap.js'

test('Student identity, skill profile and progress writes with isolated fixtures',async t=>{
  process.env.STUDY_SUPABASE_URL='https://example.invalid'
  process.env.STUDY_PUBLIC_KEY='public-fixture'
  const get=global.fetch
  t.mock.method(global,'fetch',async (url,{headers})=>{
    assert.equal(url,'https://example.invalid/auth/v1/user')
    const id=headers.authorization.split(' ')[1]
    if (id==='limited') return {ok:false,status:429}
    if (id==='offline') return {ok:false,status:503}
    return {status:id==='invalid'?401:200,ok:id!=='invalid',json:async()=>({id,email:id+'@example.invalid'})}
  })
  const query=value=>({lean:async()=>value,populate(){return this},sort(){return this}})
  const profiles=new Map()
  t.mock.method(Profile,'findOne',({userId})=>query(profiles.get(userId) || {role:'student',skills:[userId]}))
  t.mock.method(Job,'find',()=>query([]))
  t.mock.method(Application,'find',()=>query([]))
  const Progress=mongoose.model('StudyProgress')
  t.mock.method(Progress,'findById',id=>query({completed:[id]}))
  t.mock.method(CareerRoadmap,'find',()=>query([{id:'web',stages:[{skills:[{id:'html'}]}]}]))
  const record=t.mock.method(Progress.collection,'updateOne',async()=>({}))
  const mirror=t.mock.method(Student,'updateOne',async()=>({}))
  const save=t.mock.method(Profile,'updateOne',async({userId},update)=>{
    profiles.set(userId,{role:'student',...update.$set})
  })
  const app=express()
  app.use(express.json(),study)
  const server=app.listen(0,'127.0.0.1')
  await new Promise(resolve=>server.once('listening',resolve))
  t.after(()=>server.close())
  const request=(token,path='',body)=>get('http://127.0.0.1:'+server.address().port+'/'+path,{
    headers:{authorization:token?'Bearer '+token:'','content-type':'application/json'},
    method:body?'PUT':'GET',body:JSON.stringify(body)})
  assert.equal((await request('')).status,401)
  assert.equal((await request('invalid')).status,401)
  assert.equal((await request('limited')).status,429)
  assert.equal((await request('offline')).status,503)
  for(const id of ['one','two']){
    const response=await (await request(id)).json()
    assert.deepEqual(response.skills,[id])
    assert.deepEqual(response.completed,[id])
  }
  assert.equal((await request('one','',{name:'Test',university:'',degree:'',skills:['CSS']})).status,200)
  assert.deepEqual(mirror.mock.calls[0].arguments[0],{userId:'one'})
  assert.equal((await request('one','',{name:'A',university:'',degree:'',skills:[],weeklyHours:99})).status,400)
  assert.deepEqual(save.mock.calls[0].arguments[0],{userId:'one'})
  assert.equal((await request('two','track',{track:'web',done:['unknown']})).status,400)
  assert.equal((await request('two','track',{track:'web',done:['html']})).status,200)
  assert.deepEqual(record.mock.calls[0].arguments[0],{_id:'two'})
  const fields={name:'Alex',university:'OU',degree:'IT',skills:['CSS']}
  assert.equal((await request('one','',{...fields,weeklyHours:10,careerInterest:'Web',levels:[{skill:'CSS',level:'Learning'}]})).status,200)
  assert.equal((await request('one','',fields)).status,200)
  assert.equal((await request('')).status,401)
  assert.equal((await (await request('two')).json()).weeklyHours,5)
  const restored=await (await request('one')).json()
  assert.equal(restored.weeklyHours,10)
  assert.equal(restored.levels[0].level,'Learning')
  assert.equal(restored.careerInterest,'Web')
  assert.deepEqual(restored.completed,['one'])
})
