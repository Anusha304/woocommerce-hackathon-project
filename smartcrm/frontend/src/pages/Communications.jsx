import { useEffect, useMemo, useState } from 'react'
import CommunicationForm from '../components/CommunicationForm.jsx'
import PageIntro from '../components/PageIntro.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { requestJson } from '../lib/api.js'

const statusFilters = [
  ['All activity', 'all'],
  ['Pending', 'pending'],
  ['Completed', 'completed']
]

export default function Communications() {
  const [customers, setCustomers] = useState([])
  const [records, setRecords] = useState([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [editing, setEditing] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  async function loadData() {
    setLoading(true)
    setError('')
    try {
      const [customerData, communicationData] = await Promise.all([
        requestJson('/api/customers'),
        requestJson('/api/communications')
      ])
      setCustomers(customerData)
      setRecords(communicationData)
    } catch (loadError) {
      setError(loadError.message || 'Unable to load communications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const visibleRecords = useMemo(() => {
    const term = search.trim().toLowerCase()
    return records.filter((record) => {
      if (statusFilter !== 'all' && record.status.toLowerCase() !== statusFilter) return false
      return !term || `${record.customer_name} ${record.subject || ''} ${record.body} ${record.type}`
        .toLowerCase()
        .includes(term)
    })
  }, [records, search, statusFilter])

  function openCreate() {
    setEditing(null)
    setFormError('')
    setFormOpen(true)
  }

  function openEdit(record) {
    setEditing(record)
    setFormError('')
    setFormOpen(true)
  }

  async function saveCommunication(value) {
    setSaving(true)
    setFormError('')
    try {
      await requestJson(editing ? `/api/communications/${editing.id}` : '/api/communications', {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(value)
      })
      setFormOpen(false)
      setEditing(null)
      await loadData()
    } catch (saveError) {
      setFormError(saveError.message || 'Unable to save communication.')
    } finally {
      setSaving(false)
    }
  }

  const completedCount = records.filter((record) => record.status.toLowerCase() === 'completed').length
  const pendingCount = records.length - completedCount

  return (
    <div className="space-y-7">
      <PageIntro
        title="Communications"
        text="Log customer conversations, add follow-up dates, and keep the team aligned. SmartCRM records activity only; it does not send messages."
        action={(
          <button type="button" onClick={openCreate} disabled={customers.length === 0} className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">
            Log communication
          </button>
        )}
      />

      <section className="grid gap-3 sm:grid-cols-3">
        <SummaryCard label="Total activity" value={records.length} detail="Saved records" />
        <SummaryCard label="Pending" value={pendingCount} detail="Needs follow-up" tone="amber" />
        <SummaryCard label="Completed" value={completedCount} detail="Resolved activity" tone="green" />
      </section>

      {error ? (
        <div role="alert" className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between">
          <span>{error}</span>
          <button type="button" onClick={loadData} className="font-semibold underline">Try again</button>
        </div>
      ) : null}
      {!loading && customers.length === 0 && !error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Add a customer before logging a communication.
        </div>
      ) : null}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {statusFilters.map(([label, value]) => (
              <button
                key={value}
                type="button"
                onClick={() => setStatusFilter(value)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                  statusFilter === value
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search customer or notes"
            aria-label="Search communications"
            className="form-input sm:max-w-xs"
          />
        </div>

        <div className="border-b border-slate-100 px-5 py-3 text-sm text-slate-500">
          {loading ? 'Loading activity...' : `${visibleRecords.length} of ${records.length} records`}
        </div>

        {loading ? (
          <div className="px-5 py-12 text-center text-sm text-slate-500">Loading communications...</div>
        ) : visibleRecords.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <p className="font-semibold text-slate-800">
              {records.length === 0 ? 'No communications yet' : 'No matching communications'}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {records.length === 0
                ? 'Log a customer interaction to start an activity history.'
                : 'Try a different search or status filter.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {visibleRecords.map((record) => (
              <li key={record.id} className="px-5 py-5 transition hover:bg-slate-50/70">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-slate-900">{record.subject || `${record.type} communication`}</h2>
                      <TypeBadge type={record.type} />
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                      {record.customer_name} <span className="text-slate-300">·</span> {record.customer_email}
                    </p>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{record.body}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                      <span>Updated {formatDateTime(record.updated_at)}</span>
                      {record.follow_up_at ? <span>Follow-up {formatDate(record.follow_up_at)}</span> : null}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                    <StatusBadge status={displayStatus(record.status)} />
                    <button type="button" onClick={() => openEdit(record)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700">
                      Edit
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {formOpen ? (
        <CommunicationForm
          customers={customers}
          initialValue={editing}
          saving={saving}
          error={formError}
          onCancel={() => {
            setFormOpen(false)
            setEditing(null)
          }}
          onSubmit={saveCommunication}
        />
      ) : null}
    </div>
  )
}

function SummaryCard({ label, value, detail, tone = 'indigo' }) {
  const tones = {
    indigo: 'bg-indigo-50 text-indigo-700',
    amber: 'bg-amber-50 text-amber-700',
    green: 'bg-emerald-50 text-emerald-700'
  }
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-3xl font-semibold tracking-tight text-slate-950">{value}</p>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{detail}</span>
      </div>
    </article>
  )
}

function TypeBadge({ type }) {
  const tones = {
    Email: 'bg-sky-50 text-sky-700',
    Phone: 'bg-violet-50 text-violet-700',
    WhatsApp: 'bg-emerald-50 text-emerald-700'
  }
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tones[type] || 'bg-slate-100 text-slate-600'}`}>{type}</span>
}

function displayStatus(status) {
  return status.toLowerCase() === 'completed' ? 'Completed' : 'Pending'
}

function formatDate(value) {
  if (!value) return ''
  const date = new Date(`${value.slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

function formatDateTime(value) {
  if (!value) return 'just now'
  const date = new Date(`${value.replace(' ', 'T')}Z`)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}
