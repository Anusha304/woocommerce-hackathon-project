const tones = {
  Pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  Processing: 'bg-indigo-50 text-indigo-800 ring-indigo-200',
  Completed: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  'On hold': 'bg-orange-50 text-orange-800 ring-orange-200',
  Logged: 'bg-slate-100 text-slate-700 ring-slate-200',
  Approved: 'bg-emerald-50 text-emerald-800 ring-emerald-200'
}

export default function StatusBadge({ status }) {
  const tone = tones[status] || 'bg-slate-100 text-slate-700 ring-slate-200'

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide ring-1 ring-inset ${tone}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-65" />
      {status}
    </span>
  )
}
