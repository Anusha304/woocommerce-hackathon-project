import { useEffect, useMemo, useState } from 'react'
import StatusBadge from '../components/StatusBadge.jsx'
import PageIntro from '../components/PageIntro.jsx'
import { apiFetch } from '../lib/api.js'
import { formatOrderMoney } from '../lib/format.js'

const filters = [
  ['All', 'all'],
  ['Pending', 'pending'],
  ['Processing', 'processing'],
  ['On hold', 'on-hold'],
  ['Completed', 'completed']
]

export default function Orders() {
  const [status, setStatus] = useState('all')
  const [query, setQuery] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [minTotal, setMinTotal] = useState('')
  const [maxTotal, setMaxTotal] = useState('')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [demo, setDemo] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function loadOrders() {
      setLoading(true)
      setError('')
      try {
        const response = await apiFetch('/api/orders')
        const body = await readResponse(response)
        if (!cancelled) {
          setOrders(body.orders || [])
          setDemo(Boolean(body.demo))
          if (body.error) setError(body.error)
        }
      } catch (err) {
        if (!cancelled) setError(err.message || 'Unable to load orders.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    loadOrders()
    return () => {
      cancelled = true
    }
  }, [])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return orders.filter((order) => {
      const statusLabel = normalizeStatus(order.status)
      if (status !== 'all' && statusLabel !== status) return false
      if (term && !`${order.number} ${order.customer} ${order.email || ''}`.toLowerCase().includes(term)) return false

      if (dateFrom) {
        const from = new Date(`${dateFrom}T00:00:00`)
        if (new Date(order.date) < from) return false
      }
      if (dateTo) {
        const to = new Date(`${dateTo}T23:59:59`)
        if (new Date(order.date) > to) return false
      }
      if (minTotal !== '' && Number(order.total) < Number(minTotal)) return false
      if (maxTotal !== '' && Number(order.total) > Number(maxTotal)) return false
      return true
    })
  }, [orders, status, query, dateFrom, dateTo, minTotal, maxTotal])

  async function openDetails(order) {
    setDetailLoading(true)
    setSelectedOrder(order)
    setError('')
    try {
      const response = await apiFetch(`/api/orders/${order.id}`)
      const body = await readResponse(response)
      setSelectedOrder(body.order)
      if (body.error) setError(body.error)
    } catch (err) {
      setError(err.message || 'Unable to load order details.')
    } finally {
      setDetailLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageIntro
        title="Orders"
        text="View WooCommerce order activity and customer details."
      />

      {demo ? (
        <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-white px-4 py-3 text-sm text-amber-800 shadow-sm">
          <strong>Demo orders</strong> — {error || 'WooCommerce is not configured.'}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="surface-card">
        <div className="space-y-4 border-b border-slate-100 px-5 py-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-slate-500">
              {loading ? 'Loading orders...' : `${visible.length} of ${orders.length} orders`}
            </p>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search order ID or customer"
              aria-label="Search order ID or customer"
              className="form-input sm:max-w-xs"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {filters.map(([label, value]) => (
              <button
                key={value}
                type="button"
                onClick={() => setStatus(value)}
                className={`filter-chip ${
                  status === value
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-300/30'
                  : 'bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-xs font-medium text-slate-500">
              From date
              <input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} className="form-input mt-1" />
            </label>
            <label className="text-xs font-medium text-slate-500">
              To date
              <input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} className="form-input mt-1" />
            </label>
            <label className="text-xs font-medium text-slate-500">
              Minimum total
              <input type="number" min="0" value={minTotal} onChange={(event) => setMinTotal(event.target.value)} placeholder="0" className="form-input mt-1" />
            </label>
            <label className="text-xs font-medium text-slate-500">
              Maximum total
              <input type="number" min="0" value={maxTotal} onChange={(event) => setMaxTotal(event.target.value)} placeholder="Any" className="form-input mt-1" />
            </label>
          </div>
        </div>

        {!loading && visible.length === 0 ? (
          <p className="px-5 py-10 text-sm text-slate-500">No orders match the selected filters.</p>
        ) : (
          <div className="max-w-full overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-indigo-100/80 bg-indigo-50/45 text-[11px] uppercase tracking-[0.12em] text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium text-right">Details</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((order) => (
                  <tr key={order.id} className="table-row">
                    <td className="px-5 py-3.5 font-medium text-slate-900">#{order.number}</td>
                    <td className="px-5 py-3.5 text-slate-700">{order.customer}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={displayStatus(order.status)} />
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{formatOrderMoney(order.total, order.currency)}</td>
                    <td className="px-5 py-3.5 text-slate-500">{formatDate(order.date)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button type="button" onClick={() => openDetails(order)} className="btn-secondary px-3 py-1.5 text-xs">
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder ? (
        <OrderDetails
          order={selectedOrder}
          loading={detailLoading}
          demo={demo}
          onClose={() => setSelectedOrder(null)}
        />
      ) : null}
    </div>
  )
}

function OrderDetails({ order, loading, demo, onClose }) {
  const billing = order.billing || {}
  const shipping = order.shipping || {}
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-6" role="dialog" aria-modal="true">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-indigo-100 bg-white p-5 shadow-2xl shadow-indigo-950/15 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900">Order #{order.number}</h2>
              {demo ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">Demo</span> : null}
            </div>
            <p className="mt-1 text-sm text-slate-500">{formatDate(order.date)}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-700" aria-label="Close order details">×</button>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Loading order details...</p>
        ) : (
          <div className="mt-5 space-y-5">
            <div className="grid gap-4 rounded-2xl border border-indigo-100 bg-indigo-50/35 p-4 sm:grid-cols-3">
              <Detail label="Status"><StatusBadge status={displayStatus(order.status)} /></Detail>
              <Detail label="Customer">{order.customer}</Detail>
              <Detail label="Total">{formatOrderMoney(order.total, order.currency)}</Detail>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Detail label="Billing">{[billing.first_name, billing.last_name].filter(Boolean).join(' ') || order.customer}<span className="mt-1 block">{billing.email || order.email}</span><span className="block">{billing.phone}</span></Detail>
              <Detail label="Shipping">{[shipping.first_name, shipping.last_name].filter(Boolean).join(' ') || '-'}<span className="mt-1 block">{shipping.city}{shipping.country ? `, ${shipping.country}` : ''}</span></Detail>
            </div>
            {order.line_items?.length ? (
              <div>
                <h3 className="text-sm font-medium text-slate-700">Items</h3>
                <div className="mt-2 divide-y divide-slate-100 rounded-2xl border border-slate-200">
                  {order.line_items.map((item) => (
                    <div key={item.id} className="flex items-start justify-between gap-4 px-4 py-3 text-sm">
                      <span className="text-slate-700">{item.name}<span className="block text-xs text-slate-400">Quantity: {item.quantity}</span></span>
                      <span className="font-medium text-slate-900">{formatOrderMoney(item.total, order.currency)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}

function Detail({ label, children }) {
  return (
    <div className="text-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
      <div className="mt-1 text-slate-700">{children}</div>
    </div>
  )
}

function normalizeStatus(status) {
  return status === 'on hold' ? 'on-hold' : String(status || '').toLowerCase()
}

function displayStatus(status) {
  const labels = {
    pending: 'Pending',
    processing: 'Processing',
    'on-hold': 'On hold',
    completed: 'Completed'
  }
  return labels[String(status || '').toLowerCase()] || String(status || '-')
}

function formatDate(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(date)
}

async function readResponse(response) {
  const body = await response.json().catch(() => null)
  if (!response.ok) throw new Error(body?.error || `Request failed (${response.status})`)
  return body
}
