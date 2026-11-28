import { useMemo, useState } from 'react'
import StatusBadge from '../components/StatusBadge.jsx'
import { PageIntro } from './Dashboard.jsx'
import { activities } from '../data/sampleData.js'

const filters = ['All', 'Pending', 'Workflow', 'Note', 'Support draft']

export default function Communications() {
  const [kind, setKind] = useState('All')

  const visible = useMemo(() => {
    if (kind === 'All') return activities
    if (kind === 'Pending') return activities.filter((item) => item.status === 'Pending')
    return activities.filter((item) => item.kind === kind)
  }, [kind])

  return (
    <div className="space-y-6">
      <PageIntro
        title="Communications"
        text="Internal notes, follow-up workflows, and support drafts. These records stay in SmartCRM and are not sent to customers."
      />

      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setKind(filter)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium ${
              kind === filter
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white px-5 py-10 text-sm text-slate-500">
          No communications in this view.
        </p>
      ) : (
        <ul className="space-y-3">
          {visible.map((item) => (
            <li key={item.id} className="rounded-2xl border border-slate-200 bg-white px-5 py-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-slate-900">{item.title}</h2>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                      {item.kind}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {item.customer}
                    {item.orderNumber ? ` · Order #${item.orderNumber}` : ''}
                  </p>
                </div>
                <StatusBadge status={item.status} />
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-700">{item.body}</p>
              <p className="mt-3 text-xs text-slate-400">{item.at}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
