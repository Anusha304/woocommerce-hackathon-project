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
    <div className="space-y-7">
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
        <OverviewCard label="Customers" value={summary?.customerCount ?? (summaryLoading ? '...' : 0)} detail="Saved in SmartCRM" tone="indigo" />
        <OverviewCard
          label="WooCommerce orders"
          value={orderSummary?.total ?? (ordersLoading ? '...' : 0)}
          detail={ordersLoading ? 'Loading store total' : orderSummary?.demo ? 'Demo data shown' : 'Live store total'}
          tone="blue"
        />
        <OverviewCard label="Pending follow-ups" value={summary?.pendingCommunicationCount ?? (summaryLoading ? '...' : 0)} detail="Communication records" tone="amber" />
        <OverviewCard label="Completed activity" value={summary?.completedCommunicationCount ?? (summaryLoading ? '...' : 0)} detail="Communication records" tone="green" />
      </section>

      <section className="grid min-w-0 gap-5 xl:grid-cols-5">
        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50 xl:col-span-3">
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
                <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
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
                    <tr key={order.id} className="border-b border-slate-100 last:border-0">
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

        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50 xl:col-span-2">
          <SectionHeader title="Recent communications" action="View activity" onAction={() => navigate('/communications')} />
          {summaryLoading ? (
            <EmptyState>Loading communication activity...</EmptyState>
          ) : !summary?.recentCommunications?.length ? (
            <EmptyState>No communication activity yet.</EmptyState>
          ) : (
            <ul className="divide-y divide-slate-100">
              {summary.recentCommunications.map((record) => (
                <li key={record.id} className="px-5 py-4">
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

function OverviewCard({ label, value, detail, tone }) {
  const tones = {
    indigo: 'bg-indigo-50 text-indigo-600',
    blue: 'bg-sky-50 text-sky-600',
    amber: 'bg-amber-50 text-amber-700',
    green: 'bg-emerald-50 text-emerald-700'
  }
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">{value}</p>
      <p className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{detail}</p>
    </article>
  )
}

function SectionHeader({ title, action, onAction }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-4">
      <h2 className="text-base font-semibold tracking-tight text-slate-900">{title}</h2>
      <button type="button" onClick={onAction} className="shrink-0 rounded-lg px-2 py-1 text-sm font-semibold text-indigo-600 hover:bg-indigo-50">
        {action}
      </button>
    </div>
  )
}

function EmptyState({ children }) {
  return <p className="px-5 py-12 text-center text-sm text-slate-500">{children}</p>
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
