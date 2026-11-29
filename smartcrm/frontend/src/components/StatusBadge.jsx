const tones = {
  Pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  Processing: 'bg-sky-50 text-sky-800 ring-sky-200',
  Completed: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  'On hold': 'bg-orange-50 text-orange-800 ring-orange-200',
  Logged: 'bg-slate-100 text-slate-700 ring-slate-200',
  Approved: 'bg-emerald-50 text-emerald-800 ring-emerald-200'
}

export default function StatusBadge({ status }) {
  const tone = tones[status] || 'bg-slate-100 text-slate-700 ring-slate-200'

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${tone}`}>
      {status}
    </span>
  )
}
