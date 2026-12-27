import { getApiUrl } from '../../api.js'

export async function getCv(id, authorization, signal) {
  if (!authorization) throw Error('Sign in again to access this CV.')
  const endpoint = getApiUrl('/applications/' + encodeURIComponent(id) + '/cv')
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await fetch(endpoint, {
      headers: { Authorization: authorization, Accept: 'application/pdf' },
      cache: 'no-store', signal, redirect: 'error',
    }).catch(error => {
      if (signal?.aborted) throw error
      throw Error('Cannot reach the CV service. Check your connection and retry.')
    })
    if (!attempt && [502,503,504].includes(response.status)) {
      await new Promise(resolve => setTimeout(resolve, 1200))
      signal?.throwIfAborted()
      continue
    }
    if (!response.ok) {
      const fallback = {
        401:'Sign in again.', 403:'CV access denied.', 404:'No PDF found for this application.',
        429:'Too many requests. Wait a minute before retrying.',
      }
      const result = await response.json().catch(()=>null)
      throw Error('HTTP ' + response.status + ' · ' + (result?.message || fallback[response.status] || 'Could not retrieve the CV.'))
    }
    const blob = await response.blob()
    if (await blob.slice(0,5).text() !== '%PDF-') throw Error('HTTP 200 · The response was not a PDF. Check the API address and stored CV.')
    return blob.slice(0,blob.size,'application/pdf')
  }
}
