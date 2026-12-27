export function decisionChange(current, input, at = new Date()) {
  const from = current.toLowerCase()
  const status = input?.status
  const reason = status === 'rejected' && typeof input.reason === 'string' ? input.reason.trim() : ''
  if (!['shortlisted','rejected'].includes(status)) return { error: 'Choose Shortlist or Reject.' }
  if (input.previous !== from || status === from) return { conflict: 'Decision changed. Refresh applicants.' }
  if (status === 'rejected' && (reason.length < 5 || reason.length > 500)) {
    return { error: 'Give a rejection reason of 5 to 500 characters.' }
  }
  return { status, reason, event: { from, status, reason, at } }
}
