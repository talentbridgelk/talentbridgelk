export default function History({ record }) {
  const events = record.decisions || []
  const first = events[0]?.from || record.status
  return <details className="mt-2 max-w-sm whitespace-normal break-words text-sm font-normal text-slate-300">
    <summary className="cursor-pointer text-violet-300">Application history</summary>
    <ol className="mt-2 space-y-3 border-l border-violet-400/40 pl-3">
      <li>Submitted · {new Date(record.createdAt).toLocaleString()}</li>
      {first?.toLowerCase() !== 'pending' && <li>Earlier status · {first} (date unavailable)</li>}
      {events.map(event=><li key={event._id || event.at}>
        <span className="capitalize">{event.status}</span> · {new Date(event.at).toLocaleString()}
        {event.reason && <p className="text-rose-200">{event.reason}</p>}
      </li>)}
    </ol>
  </details>
}
