import { useEffect, useState } from 'react'
import PageIntro from '../components/PageIntro.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { requestJson } from '../lib/api.js'
import { formatOrderMoney } from '../lib/format.js'

export default function Dashboard({ navigate }) {
  const [summary, setSummary] = useState(null)
  const [orderSummary, setOrderSummary] = useState(null)
  const [summaryLoading, setSummaryLoading] = useState(true)
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [summaryError, setSummaryError] = useState('')
  const [ordersError, setOrdersError] = useState('')

  useEffect(() => {
    let active = true
    requestJson('/api/dashboard/summary')
      .then((body) => {
        if (active) setSummary(body)
      })
      .catch((loadError) => {
        if (active) setSummaryError(loadError.message || 'Unable to load dashboard data.')
      })
      .finally(() => {
        if (active) setSummaryLoading(false)
      })
    requestJson('/api/orders?per_page=5')
      .then((body) => {
        if (active) setOrderSummary(body)
      })
      .catch((loadError) => {
        if (active) setOrdersError(loadError.message || 'Unable to load order data.')
      })
      .finally(() => {
        if (active) setOrdersLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageIntro
        title="Dashboard"
        text="A live overview of your customers, WooCommerce orders, and customer follow-ups."
      />

      {summaryError ? (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {summaryError}
        </div>
      ) : null}
      {ordersError ? (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {ordersError}
        </div>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <OverviewCard label="Customers" icon="customers" value={summary?.customerCount ?? (summaryLoading ? '...' : 0)} detail="Saved in SmartCRM" tone="indigo" />
        <OverviewCard
          label="WooCommerce orders"
          icon="orders"
          value={orderSummary?.total ?? (ordersLoading ? '...' : 0)}
          detail={ordersLoading ? 'Loading store total' : orderSummary?.demo ? 'Demo data shown' : 'Live store total'}
          tone="violet"
        />
        <OverviewCard label="Pending follow-ups" icon="pending" value={summary?.pendingCommunicationCount ?? (summaryLoading ? '...' : 0)} detail="Communication records" tone="amber" />
        <OverviewCard label="Completed activity" icon="completed" value={summary?.completedCommunicationCount ?? (summaryLoading ? '...' : 0)} detail="Communication records" tone="green" />
      </section>

      <section className="grid min-w-0 gap-4 xl:grid-cols-5">
        <section className="surface-card min-w-0 xl:col-span-3">
          <SectionHeader title="Recent orders" action="View orders" onAction={() => navigate('/orders')} />
          {orderSummary?.demo ? (
            <p className="border-y border-amber-100 bg-amber-50 px-5 py-2.5 text-xs font-medium text-amber-800">
              Demo orders — {orderSummary.error || 'Live order data is unavailable.'}
            </p>
          ) : null}
          {ordersLoading ? (
            <EmptyState>Loading recent orders...</EmptyState>
          ) : !orderSummary?.orders?.length ? (
            <EmptyState>No recent orders found.</EmptyState>
          ) : (
            <div className="max-w-full overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-indigo-100/80 bg-indigo-50/45 text-[11px] uppercase tracking-[0.12em] text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Order</th>
                    <th className="px-5 py-3 font-semibold">Customer</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Total</th>
                    <th className="px-5 py-3 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orderSummary.orders.map((order) => (
                    <tr key={order.id} className="table-row">
                      <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-900">#{order.number}</td>
                      <td className="px-5 py-3.5 text-slate-700">{order.customer}</td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <StatusBadge status={displayOrderStatus(order.status)} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-slate-700">{formatOrderMoney(order.total, order.currency)}</td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">{formatDate(order.date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="surface-card min-w-0 xl:col-span-2">
          <SectionHeader title="Recent communications" action="View activity" onAction={() => navigate('/communications')} />
          {summaryLoading ? (
            <EmptyState>Loading communication activity...</EmptyState>
          ) : !summary?.recentCommunications?.length ? (
            <EmptyState>No communication activity yet.</EmptyState>
          ) : (
            <ul className="divide-y divide-slate-100">
              {summary.recentCommunications.map((record) => (
                <li key={record.id} className="px-5 py-4 transition-colors hover:bg-indigo-50/35">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{record.subject || `${record.type} communication`}</p>
                      <p className="mt-1 text-sm text-slate-500">{record.customer_name}</p>
                    </div>
                    <StatusBadge status={displayCommunicationStatus(record.status)} />
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-600">{record.body}</p>
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span>{record.type}</span>
                    {record.follow_up_at ? <span>Follow-up {formatDate(record.follow_up_at)}</span> : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>
    </div>
  )
}

function OverviewCard({ label, icon, value, detail, tone }) {
  const tones = {
    indigo: { icon: 'bg-indigo-100 text-indigo-700', accent: 'from-indigo-500 to-violet-500' },
    violet: { icon: 'bg-violet-100 text-violet-700', accent: 'from-violet-500 to-fuchsia-400' },
    amber: { icon: 'bg-amber-100 text-amber-700', accent: 'from-amber-400 to-orange-400' },
    green: { icon: 'bg-emerald-100 text-emerald-700', accent: 'from-emerald-400 to-teal-400' }
  }
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-violet-100/50 transition duration-200 hover:shadow-md hover:shadow-violet-100/70">
      <span className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${tones[tone].accent}`} />
      <div className="flex items-start justify-between gap-3">
        <p className="pt-1 text-[13px] font-semibold text-slate-500">{label}</p>
        <span className={`flex h-8 w-8 items-center justify-center rounded-xl transition duration-200 group-hover:scale-105 ${tones[tone].icon}`}>
          <MetricIcon name={icon} />
        </span>
      </div>
      <p className="mt-2 text-[28px] font-bold leading-none tracking-tight text-slate-950">{value}</p>
      <p className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-full bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-500">
        <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
        <span className="truncate">{detail}</span>
      </p>
    </article>
  )
}

function SectionHeader({ title, action, onAction }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5">
      <h2 className="text-sm font-bold tracking-tight text-slate-900">{title}</h2>
      <button type="button" onClick={onAction} className="group inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50">
        {action}<ArrowIcon />
      </button>
    </div>
  )
}

function EmptyState({ children }) {
  return <p className="px-5 py-14 text-center text-sm text-slate-500">{children}</p>
}

function MetricIcon({ name }) {
  const paths = {
    customers: <><circle cx="9" cy="8" r="3" /><path d="M3.5 19c.6-2.8 2.8-4.5 5.5-4.5S14.4 16.2 15 19" /><path d="M16 11.5a2.5 2.5 0 1 0 0-5" /><path d="M17 15c1.8.5 3 1.8 3.5 4" /></>,
    orders: <><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    pending: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /></>,
    completed: <><circle cx="12" cy="12" r="8.5" /><path d="m8.5 12.2 2.3 2.3 4.8-5" /></>
  }
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 10h11m-4-4 4 4-4 4" />
    </svg>
  )
}

function displayOrderStatus(status) {
  const labels = { pending: 'Pending', processing: 'Processing', 'on-hold': 'On hold', completed: 'Completed' }
  return labels[String(status || '').toLowerCase()] || status
}

function displayCommunicationStatus(status) {
  return String(status || '').toLowerCase() === 'completed' ? 'Completed' : 'Pending'
}

function formatDate(value) {
  if (!value) return '-'
  const date = new Date(value.includes('T') ? value : `${value}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' }).format(date)
}
