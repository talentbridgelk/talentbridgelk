import { readFileSync } from 'node:fs'
import { parse } from 'dotenv'

const clean = value => value?.trim() || ''
const normalize = value => clean(value).replace(/\/+$/, '')

export function configureStudy(env, client = {}) {
  const serverUrl = normalize(env.STUDY_SUPABASE_URL)
  const clientUrl = normalize(client.VITE_SUPABASE_URL)
  const url = serverUrl || clientUrl
  const key = clean(env.STUDY_PUBLIC_KEY) || clean(client.VITE_SUPABASE_ANON_KEY) ||
    clean(client.VITE_SUPABASE_PUBLISHABLE_KEY)

  if (serverUrl && clientUrl && serverUrl !== clientUrl) {
    throw Error('STUDY_SUPABASE_URL and VITE_SUPABASE_URL must use the same project.')
  }
  if (!url) throw Error('Set VITE_SUPABASE_URL in Client/.env or STUDY_SUPABASE_URL in Server/.env.')
  if (!serverUrl && !/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)) {
    throw Error('Use a hosted Supabase URL or explicitly configure the trusted HTTPS origin in Server/.env.')
  }
  let parsed
  try { parsed = new URL(url) } catch { /* Report only variable names. */ }
  if (!parsed || parsed.protocol !== 'https:' || parsed.origin !== url) {
    throw Error('Use the Supabase HTTPS project origin without paths or credentials.')
  }
  if (!key) throw Error('Set VITE_SUPABASE_PUBLISHABLE_KEY in Client/.env or STUDY_PUBLIC_KEY in Server/.env.')
  let anon = false
  try {
    anon = key.split('.').length === 3 &&
      JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role === 'anon'
  } catch { /* Not a legacy anon key. */ }
  if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key) && !anon) {
    throw Error('Use a Supabase publishable or legacy anon key. Never use service_role or secret keys here.')
  }
  env.STUDY_SUPABASE_URL = url
  env.STUDY_PUBLIC_KEY = key
}

export function initStudy() {
  let client = {}
  try {
    client = parse(readFileSync(new URL('../../../Client/.env', import.meta.url)))
  } catch (error) {
    if (error.code !== 'ENOENT') throw Error('Cannot read Client/.env. Check file permissions.')
  }
  configureStudy(process.env, client)
}
