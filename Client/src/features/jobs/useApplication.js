import { useEffect, useState } from 'react'
import { useAuth } from '../auth/authState.js'
import { getApiUrl } from '../../api.js'

export function useApplication(jobId) {
  const { currentUser, isStudent, authLoading } = useAuth()
  const token = isStudent && currentUser?.accessToken
  const [version, setVersion] = useState(0)
  const [state, setState] = useState(null)
  useEffect(() => {
    if (!token || !jobId) return
    const controller = new AbortController()
    const save = data => {
      if (!controller.signal.aborted) setState({ jobId, token, version, ...data })
    }
    fetch(getApiUrl('/applications/mine/' + encodeURIComponent(jobId)), {
      headers: { Authorization: 'Bearer ' + token },
      signal: controller.signal,
    }).then(async response => {
      if (!response.ok) throw new Error()
      save({ record: await response.json() })
    }).catch(() => save({ error: 'Could not check your application. Retry or sign in again.' }))
    return () => controller.abort()
  }, [jobId, token, version])
  const ready = state && state.jobId === jobId && state.token === token && state.version === version
  return {
    ...(ready && token ? state : {}),
    loading: authLoading || Boolean(token && !ready),
    refresh: () => setVersion(v => v + 1),
  }
}
