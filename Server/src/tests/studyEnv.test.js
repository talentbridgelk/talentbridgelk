import test from 'node:test'
import assert from 'node:assert/strict'
import { configureStudy } from '../config/studyEnv.js'
const client = { VITE_SUPABASE_URL:'https://demo.supabase.co/', VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_demo' }
test('missing URL uses the client origin and preserves the server key',()=>{
  const env = { STUDY_PUBLIC_KEY:'sb_publishable_server' }
  configureStudy(env,client)
  assert.equal(env.STUDY_SUPABASE_URL,'https://demo.supabase.co')
  assert.equal(env.STUDY_PUBLIC_KEY,'sb_publishable_server')
})
test('client-only configuration supplies both study settings',()=>{
  const env = {}
  configureStudy(env,client)
  assert.equal(env.STUDY_PUBLIC_KEY,client.VITE_SUPABASE_PUBLISHABLE_KEY)
  configureStudy(env)
})
test('legacy anon is accepted and service credentials are rejected',()=>{
  const jwt = role=>'a.'+Buffer.from(JSON.stringify({role})).toString('base64url')+'.c'
  configureStudy({}, {...client,VITE_SUPABASE_ANON_KEY:jwt('anon')})
  for(const key of ['sb_secret_demo',jwt('service_role')]) {
    assert.throws(()=>configureStudy({STUDY_PUBLIC_KEY:key},client),/publishable/)
  }
})
test('missing or conflicting settings are explained without logging values',()=>{
  assert.throws(()=>configureStudy({}),/VITE_SUPABASE_URL/)
  assert.throws(()=>configureStudy({STUDY_SUPABASE_URL:'https://other.supabase.co'},client),/same project/)
  assert.throws(()=>configureStudy({}, {...client,VITE_SUPABASE_URL:'https://other.invalid'}),/hosted/)
})
