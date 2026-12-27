import History from '../dashboard/History.jsx'
import { useApplication } from './useApplication.js'
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  FileText,
  MapPin,
  Upload,
} from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { apiFetch, getApiUrl } from '../../api.js'
import { useAuth } from '../auth/authState.js'

const MAX_CV_BYTES = 2 * 1024 * 1024

function formatFileSize(bytes) {
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function getCvError(file) {
  if (!file) return 'Choose a PDF CV to continue.'
  if (!file.name.toLowerCase().endsWith('.pdf')) return 'Choose a PDF file.'
  if (file.type && file.type !== 'application/pdf') return 'Choose a PDF file.'
  if (file.size <= 0 || file.size > MAX_CV_BYTES) {
    return 'Your CV must be between 1 byte and 2 MB.'
  }
  return ''
}

export default function ApplyWithCv() {
  const { id } = useParams()
  const application = useApplication(id)
  const location = useLocation()
  const { currentUser, authLoading, isStudent } = useAuth()
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [jobError, setJobError] = useState('')
  const [cvFile, setCvFile] = useState(null)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    let active = true
    setSubmitted(false)
    setCvFile(null)
    setFormError('')
    setLoading(true)
    setJobError('')
    setJob(null)

    apiFetch(`/jobs/${id}`)
      .then((data) => {
        if (active) {
          setJob({
            ...data,
            id: data._id || data.id || id,
          })
        }
      })
      .catch((error) => {
        if (active) setJobError(error.message || 'Unable to load this job.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  async function handleSubmit(event) {
    event.preventDefault()
    const validationError = getCvError(cvFile)
    if (validationError) {
      setFormError(validationError)
      return
    }
    if (!job || !currentUser?.accessToken) {
      setFormError('Your session has expired. Sign in again to apply.')
      return
    }

    setSubmitting(true)
    setFormError('')
    const headers = {
      Authorization: `Bearer ${currentUser.accessToken}`,
    }

    try {
      const response = await fetch(getApiUrl('/applications?jobId=' + encodeURIComponent(job.id)), {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/pdf' },
        body: cvFile,
      })
      if (response.status === 409) return application.refresh()
      const result = await response.json().catch(() => null)
      if (!response.ok || !result?._id) {
        throw new Error(result?.message || 'Upload not confirmed. Check your applications before retrying.')
      }
      setSubmitted(true)
    } catch (error) {
      setFormError(error.message || 'Unable to submit your application.')
    } finally {
      setSubmitting(false)
    }
  }

  if (application.error) return <main className="p-10 text-violet-300" role="alert">{application.error} <button onClick={application.refresh}>Retry</button></main>
  if (application.record && !application.loading) return <ManageApplication key={application.record._id} {...application} title={job?.title} />

  if (loading || authLoading || application.loading) {
    return (
      <main className="grid min-h-[65vh] place-items-center bg-[#0d0c15] px-4 text-slate-300">
        Loading application...
      </main>
    )
  }

  if (jobError || !job || job.isOpen === false) {
    return (
      <main className="min-h-[65vh] bg-[#0d0c15] px-4 py-12 text-center text-slate-300">
        <p role="alert">{jobError || 'This opportunity is unavailable or closed.'}</p>
        <Link className="mt-5 inline-flex items-center gap-2 text-violet-300" to="/jobs">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to jobs
        </Link>
      </main>
    )
  }

  if (!currentUser) {
    return (
      <main className="min-h-[65vh] bg-[#0d0c15] px-4 py-12 text-slate-100">
        <section className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-[#161522] p-6 text-center sm:p-8">
          <h1 className="m-0 text-2xl font-bold text-white">Sign in to apply</h1>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Sign in with your student account to apply for {job.title}.
          </p>
          <Link
            to="/login"
            state={{ accountType: 'student', from: location.pathname }}
            className="mt-5 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
          >
            Sign in
          </Link>
        </section>
      </main>
    )
  }

  if (!isStudent) {
    return (
      <main className="min-h-[65vh] bg-[#0d0c15] px-4 py-12 text-slate-100">
        <section className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-[#161522] p-6 text-center sm:p-8">
          <h1 className="m-0 text-2xl font-bold text-white">Student account required</h1>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Only students can submit applications for this role.
          </p>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#0d0c15] px-4 py-8 text-slate-100 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <Link
          className="inline-flex items-center gap-2 text-sm font-semibold text-violet-300 hover:text-white"
          to={`/jobs/${job.id}`}
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Back to job details
        </Link>

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,.8fr)]">
          <section className="rounded-2xl border border-white/10 bg-[#161522] p-5 sm:p-7">
            {submitted ? (
              <div role="status" className="py-5">
                <CheckCircle2 className="text-emerald-400" size={38} aria-hidden="true" />
                <h1 className="mt-4 text-2xl font-bold text-white">Application submitted</h1>
                <p className="mt-3 text-sm leading-6 text-slate-300">
                  Your application for {job.title} at {job.company} has been recorded.
                  Your PDF was attached to this application.
                </p>
                <Link
                  to={`/jobs/${job.id}`}
                  className="mt-6 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
                >
                  Return to job details
                </Link>
              </div>
            ) : (
              <>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">
                  Job application
                </p>
                <h1 className="m-0 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Apply with your CV
                </h1>
                <p className="mt-3 text-sm leading-6 text-slate-300">
                  Attach a PDF CV to submit your application for this role.
                </p>

                <form className="mt-7" onSubmit={handleSubmit} noValidate>
                  <label
                    htmlFor="application-cv"
                    className="mb-2 block text-sm font-semibold text-slate-200"
                  >
                    CV document <span className="text-violet-300">*</span>
                  </label>
                  <label
                    htmlFor="application-cv"
                    className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-violet-400/40 bg-[#0d0c15] px-4 py-7 text-center hover:border-violet-300"
                  >
                    <Upload className="text-violet-300" size={26} aria-hidden="true" />
                    <span className="mt-3 text-sm font-semibold text-white">
                      Choose your PDF CV
                    </span>
                    <span className="mt-1 text-xs text-slate-400">PDF, up to 2 MB</span>
                    <input
                      id="application-cv"
                      name="cv"
                      type="file"
                      accept=".pdf,application/pdf"
                      className="sr-only"
                      onChange={(event) => {
                        setCvFile(event.target.files?.[0] || null)
                        setFormError('')
                      }}
                    />
                  </label>

                  {cvFile && (
                    <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                      <FileText className="shrink-0 text-violet-300" size={20} aria-hidden="true" />
                      <span className="min-w-0 flex-1 break-all text-sm text-slate-200">
                        {cvFile.name}
                      </span>
                      <span className="shrink-0 text-xs text-slate-400">
                        {formatFileSize(cvFile.size)}
                      </span>
                    </div>
                  )}

                  <div className="mt-5 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-4 text-sm leading-6 text-amber-100">
                    Your PDF will be saved with this application and shared with the employer for this job.
                  </div>

                  {formError && (
                    <p className="mt-4 text-sm text-rose-300" role="alert">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? 'Submitting application...' : 'Submit application'}
                  </button>
                </form>
              </>
            )}
          </section>

          <aside className="rounded-2xl border border-white/10 bg-[#161522] p-5 sm:p-6">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
              Applying for
            </p>
            <h2 className="m-0 text-xl font-bold text-white">{job.title}</h2>
            <p className="mt-2 text-sm text-slate-300">{job.company}</p>
            <div className="mt-5 grid gap-3 border-t border-white/10 pt-5 text-sm text-slate-300">
              <p className="m-0 flex items-center gap-2">
                <MapPin className="text-violet-300" size={16} aria-hidden="true" />
                {job.location || 'Location not specified'}
              </p>
              <p className="m-0 flex items-center gap-2">
                <Briefcase className="text-violet-300" size={16} aria-hidden="true" />
                {job.type || 'Job opportunity'}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}

function ManageApplication({ record, token, refresh, title }) {
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [preview, setPreview] = useState('')
  const [available, setAvailable] = useState(record.hasCv)
  const pending = record.status.toLowerCase() === 'pending'
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  async function request(method) {
    const replacing = method === 'PUT'
    const removing = method === 'DELETE'
    if (replacing && getCvError(file)) return setMessage(getCvError(file))
    if (removing && !window.confirm('Withdraw this application and permanently delete its PDF? You can apply again if the job is open.')) return
    setBusy(true)
    setMessage('')
    try {
      const headers = { Authorization: 'Bearer ' + token }
      if (replacing) headers['Content-Type'] = 'application/pdf'
      const response = await fetch(getApiUrl('/applications/' + record._id + (removing ? '' : '/cv')), {
        method, headers, body: replacing ? file : undefined,
      })
      if (response.status === 409) {
        window.alert('Application changed. Reloading its status.')
        return refresh()
      }
      if (!response.ok) throw new Error((await response.json().catch(() => null))?.message || 'Request failed. Please retry.')
      if (removing) {
        window.alert('Application withdrawn.')
        return refresh()
      }
      if (replacing) {
        setPreview('')
        setAvailable(true)
        setFile(null)
        setMessage('CV replaced. Your application is still pending.')
      } else {
        const blob = await response.blob()
        if (blob.type !== 'application/pdf') throw new Error('PDF unavailable.')
        setPreview(URL.createObjectURL(blob))
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#0d0c15] px-4 py-10 text-white">
      <section className="mx-auto max-w-3xl space-y-5 rounded-2xl border border-white/10 bg-[#161522] p-6">
        <Link to="/jobs" className="text-violet-300">← Browse jobs</Link>
        <h1 className="text-2xl font-bold">{title || 'My application'}</h1>
        <p>Already applied · <span className="capitalize text-violet-300">{record.status}</span></p>
        {record.rejectionReason && <p className="break-words text-rose-200">{record.rejectionReason}</p>}
        <History record={record} />
        <fieldset disabled={busy} className="space-y-4 disabled:opacity-60">
          {available ? <button className="text-violet-300" onClick={() => preview ? setPreview('') : request('GET')}>
            {preview ? 'Close preview' : 'View / download CV'}
          </button> : <p>No PDF attached.</p>}
          {preview && <div>
            <a className="underline" href={preview} download="My-CV.pdf">Download PDF</a>
            <iframe title="Submitted CV" src={preview} className="mt-3 h-[60vh] w-full" />
          </div>}
          {pending ? <div className="space-y-4 border-t border-white/10 pt-4">
            <label className="block text-sm">New CV for this application only · PDF up to 2 MB
              <input type="file" accept=".pdf,application/pdf" className="mt-2 block w-full"
                onChange={event => { setFile(event.target.files[0]); event.target.value = '' }} />
            </label>
            {file && <p className="break-all">{file.name} · {formatFileSize(file)}</p>}
            <div className="flex flex-wrap gap-4">
              <button disabled={!file} className="rounded-lg bg-violet-600 px-4 py-2 disabled:opacity-50" onClick={() => request('PUT')}>{available ? 'Replace CV' : 'Attach CV'}</button>
              <button className="text-rose-300" onClick={() => request('DELETE')}>Withdraw application</button>
            </div>
          </div> : <p>Only pending applications can be changed or withdrawn.</p>}
        </fieldset>
        <p role="status">{busy ? 'Working…' : message}</p>
      </section>
    </main>
  )
}
