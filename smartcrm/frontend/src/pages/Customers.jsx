import { useEffect, useMemo, useState } from 'react'
import PageIntro from '../components/PageIntro.jsx'
import { apiFetch } from '../lib/api.js'
import { initials } from '../lib/format.js'

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  city: '',
  source: 'Local'
}

export default function Customers() {
  const [query, setQuery] = useState('')
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  async function loadCustomers() {
    setLoading(true)
    setError('')
    try {
      const response = await apiFetch('/api/customers')
      const body = await readResponse(response)
      setCustomers(body)
    } catch (err) {
      setError(err.message || 'Unable to load customers.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCustomers()
  }, [])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return customers
    return customers.filter((customer) =>
      `${customer.name} ${customer.email} ${customer.city || ''} ${customer.phone || ''}`
        .toLowerCase()
        .includes(term)
    )
  }, [customers, query])

  function openAdd() {
    setEditing(null)
    setForm(emptyForm)
    setFormError('')
    setModalOpen(true)
  }

  function openEdit(customer) {
    setEditing(customer)
    setForm({
      name: customer.name || '',
      email: customer.email || '',
      phone: customer.phone || '',
      city: customer.city || '',
      source: customer.source || 'Local'
    })
    setFormError('')
    setModalOpen(true)
  }

  async function saveCustomer(event) {
    event.preventDefault()
    setSaving(true)
    setFormError('')

    try {
      const method = editing ? 'PUT' : 'POST'
      const url = editing ? `/api/customers/${editing.id}` : '/api/customers'
      const response = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      await readResponse(response)
      setModalOpen(false)
      await loadCustomers()
    } catch (err) {
      setFormError(err.message || 'Unable to save customer.')
    } finally {
      setSaving(false)
    }
  }

  async function deleteCustomer(customer) {
    if (!window.confirm(`Delete ${customer.name}? This cannot be undone.`)) return

    setError('')
    try {
      const response = await apiFetch(`/api/customers/${customer.id}`, { method: 'DELETE' })
      if (!response.ok) await readResponse(response)
      await loadCustomers()
    } catch (err) {
      setError(err.message || 'Unable to delete customer.')
    }
  }

  return (
    <div className="space-y-6">
      <PageIntro
        title="Customers"
        text="Manage customer records stored in SmartCRM."
      />

      <div className="surface-card">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-500">
              {loading ? 'Loading customers...' : `${visible.length} of ${customers.length} customers`}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 sm:w-64">
              <SearchIcon />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search customers"
                aria-label="Search customers"
                className="form-input pl-10"
              />
            </div>
            <button
              type="button"
              onClick={openAdd}
              className="btn-primary shrink-0"
            >
              <PlusIcon />
              Add customer
            </button>
          </div>
        </div>

        {error ? (
          <div className="mx-5 mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        {!loading && visible.length === 0 ? (
          <p className="px-5 py-10 text-sm text-slate-500">
            {customers.length === 0
              ? 'No customers have been added yet.'
              : 'No customers match your search.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-indigo-100/80 bg-indigo-50/45 text-[11px] uppercase tracking-[0.12em] text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">City</th>
                  <th className="px-5 py-3 font-medium">Source</th>
                  <th className="px-5 py-3 font-medium">Phone</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((customer) => (
                  <tr key={customer.id} className="table-row">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-100 text-xs font-bold text-indigo-700 ring-1 ring-inset ring-indigo-200/60">
                          {initials(customer.name)}
                        </span>
                        <span>
                          <span className="block font-medium text-slate-900">{customer.name}</span>
                          <span className="block text-slate-500">{customer.email}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{customer.city || '-'}</td>
                    <td className="px-5 py-3.5 text-slate-700">{customer.source}</td>
                    <td className="px-5 py-3.5 text-slate-700">{customer.phone || '-'}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(customer)}
                          className="btn-secondary px-3 py-1.5 text-xs"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCustomer(customer)}
                          className="rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 shadow-sm transition hover:-translate-y-px hover:border-rose-300 hover:bg-rose-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4" role="dialog" aria-modal="true">
          <form onSubmit={saveCustomer} className="w-full max-w-lg rounded-2xl border border-indigo-100 bg-white p-5 shadow-2xl shadow-indigo-950/15 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                {editing ? 'Edit customer' : 'Add customer'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-700" aria-label="Close">
                ×
              </button>
            </div>

            {formError ? (
              <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {formError}
              </p>
            ) : null}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Name" required>
                <input
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  required
                  className="form-input"
                />
              </Field>
              <Field label="Email" required>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  required
                  className="form-input"
                />
              </Field>
              <Field label="Phone">
                <input
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                  className="form-input"
                />
              </Field>
              <Field label="City">
                <input
                  value={form.city}
                  onChange={(event) => setForm({ ...form, city: event.target.value })}
                  className="form-input"
                />
              </Field>
              <Field label="Source">
                <select
                  value={form.source}
                  onChange={(event) => setForm({ ...form, source: event.target.value })}
                  className="form-input"
                >
                  <option>Local</option>
                  <option>WooCommerce</option>
                  <option>Guest</option>
                </select>
              </Field>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : editing ? 'Save changes' : 'Add customer'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  )
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4 4" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M10 4v12M4 10h12" />
    </svg>
  )
}

function Field({ label, required, children }) {
  return (
    <label className="text-sm font-medium text-slate-700">
      {label}{required ? ' *' : ''}
      <span className="mt-1 block">{children}</span>
    </label>
  )
}

async function readResponse(response) {
  if (response.status === 204) return null
  const body = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(body?.error || `Request failed (${response.status})`)
  }
  return body
}
