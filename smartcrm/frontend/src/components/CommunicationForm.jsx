const communicationTypes = [
  ['email', 'Email'],
  ['phone', 'Phone'],
  ['whatsapp', 'WhatsApp']
]

export default function CommunicationForm({
  customers,
  initialValue,
  saving,
  error,
  onCancel,
  onSubmit
}) {
  async function submit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    await onSubmit({
      customer_id: Number(formData.get('customer_id')),
      type: formData.get('type'),
      subject: formData.get('subject'),
      body: formData.get('body'),
      follow_up_at: formData.get('follow_up_at'),
      status: formData.get('status')
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 py-6 backdrop-blur-sm" role="dialog" aria-modal="true">
      <form onSubmit={submit} className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">Customer activity</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-950">
              {initialValue ? 'Edit communication' : 'Log communication'}
            </h2>
          </div>
          <button type="button" onClick={onCancel} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close form">
            ×
          </button>
        </div>

        {error ? (
          <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        ) : null}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Customer" required>
            <select name="customer_id" defaultValue={initialValue?.customer_id || ''} required className="form-input">
              <option value="" disabled>Select a customer</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>{customer.name} · {customer.email}</option>
              ))}
            </select>
          </Field>
          <Field label="Type" required>
            <select name="type" defaultValue={initialValue?.type?.toLowerCase() || 'email'} required className="form-input">
              {communicationTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </Field>
          <Field label="Subject">
            <input name="subject" defaultValue={initialValue?.subject || ''} maxLength="200" className="form-input" placeholder="Optional subject" />
          </Field>
          <Field label="Follow-up date">
            <input name="follow_up_at" type="date" defaultValue={initialValue?.follow_up_at || ''} className="form-input" />
          </Field>
          <Field label="Status" required>
            <select name="status" defaultValue={initialValue?.status?.toLowerCase() || 'pending'} className="form-input">
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Notes" required>
              <textarea name="body" defaultValue={initialValue?.body || ''} required maxLength="5000" rows="5" className="form-input resize-y" placeholder="Add a concise note about the interaction..." />
            </Field>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
            {saving ? 'Saving...' : initialValue ? 'Save changes' : 'Save communication'}
          </button>
        </div>
      </form>
    </div>
  )
}

function Field({ label, required, children }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}{required ? ' *' : ''}
      <span className="mt-1.5 block">{children}</span>
    </label>
  )
}
