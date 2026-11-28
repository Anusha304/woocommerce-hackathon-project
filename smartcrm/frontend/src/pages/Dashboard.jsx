import { useEffect, useState } from 'react'
import StatusBadge from '../components/StatusBadge.jsx'
import { activities, orders } from '../data/sampleData.js'
import { formatMoney, formatOrderMoney } from '../lib/format.js'

export default function Dashboard({ navigate }) {
  const [stats, setStats] = useState({ customerCount: null, followUpCount: null })
  const [recentOrders, setRecentOrders] = useState(orders.slice(0, 5).map((order) => ({
    id: order.id,
    number: order.number,
    customer: order.customer,
    status: order.status,
    total: order.total,
    date: order.date,
    currency: 'INR'
  })))
  const [ordersDemo, setOrdersDemo] = useState(true)

  useEffect(() => {
    let cancelled = false

    Promise.all([
      fetch('/api/dashboard/stats').then((response) => {
        if (!response.ok) throw new Error('Unable to load dashboard statistics.')
        return response.json()
      }),
      fetch('/api/orders').then((response) => {
        if (!response.ok) throw new Error('Unable to load recent orders.')
        return response.json()
      })
    ]).then(([nextStats, orderBody]) => {
      if (cancelled) return
      setStats(nextStats)
      setRecentOrders((orderBody.orders || []).slice(0, 5))
      setOrdersDemo(Boolean(orderBody.demo))
    }).catch(() => {
      if (cancelled) return
    })

    return () => {
      cancelled = true
    }
  }, [])

  const recentActivity = activities.slice(0, 5)

  return (
    <div className="space-y-6">
      <PageIntro
        title="Dashboard"
        text="A snapshot of customers, orders, and internal follow-ups."
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <OverviewCard
          label="Total Customers"
          value={stats.customerCount ?? '...'}
          detail="Real customer records"
        />
        <OverviewCard
          label="Total Orders"
          value={recentOrders.length}
          detail={ordersDemo ? 'Demo orders currently shown' : 'Recent WooCommerce orders'}
        />
        <OverviewCard
          label="Pending Follow-ups"
          value={stats.followUpCount ?? '...'}
          detail="Real pending communications"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-5">
        <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white xl:col-span-3">
          <SectionHeader
            title="Recent Orders"
            action="View all"
            onAction={() => navigate('/orders')}
          />
          {ordersDemo ? (
            <p className="border-b border-amber-100 bg-amber-50 px-5 py-2 text-xs font-medium text-amber-800">
              Demo orders — WooCommerce is not configured or could not be reached.
            </p>
          ) : null}
          <div className="max-w-full overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-y border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-slate-100 last:border-b-0">
                    <td className="px-5 py-3.5 font-medium text-slate-900">#{order.number}</td>
                    <td className="px-5 py-3.5 text-slate-700">{order.customer}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <StatusBadge status={displayDashboardStatus(order.status)} />
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-slate-700">
                      {order.currency
                        ? formatOrderMoney(order.total, order.currency)
                        : formatMoney(order.total)}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-slate-500">
                      {formatDashboardDate(order.date)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white xl:col-span-2">
          <SectionHeader
            title="Recent Customer Activity"
            action="View all"
            onAction={() => navigate('/communications')}
          />
          <ul className="divide-y divide-slate-100">
            {recentActivity.map((item) => (
              <li key={item.id} className="px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{item.title}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {item.customer}
                      {item.orderNumber ? ` · #${item.orderNumber}` : ''}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-2 text-xs text-slate-400">{item.at}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}

function OverviewCard({ label, value, detail }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white px-5 py-5">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
      <p className="mt-2 text-sm text-slate-500">{detail}</p>
    </article>
  )
}

function displayDashboardStatus(status) {
  const labels = {
    pending: 'Pending',
    processing: 'Processing',
    'on-hold': 'On hold',
    completed: 'Completed'
  }
  return labels[String(status || '').toLowerCase()] || status
}

function formatDashboardDate(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(date)
}

export function PageIntro({ title, text }) {
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-500">{text}</p>
    </div>
  )
}

function SectionHeader({ title, action, onAction }) {
  return (
    <div className="flex items-center justify-between px-5 py-4">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      <button type="button" onClick={onAction} className="text-sm font-medium text-slate-600 hover:text-slate-900">
        {action}
      </button>
    </div>
  )
}
