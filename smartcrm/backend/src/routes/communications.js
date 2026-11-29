import { Router } from 'express'
import { db } from '../db.js'

const router = Router()
const communicationSelect = `
  SELECT communications.*, communications.channel AS type,
         customers.name AS customer_name, customers.email AS customer_email
  FROM communications
  JOIN customers ON customers.id = communications.customer_id
`
const channels = new Map([
  ['email', 'Email'],
  ['phone', 'Phone'],
  ['whatsapp', 'WhatsApp']
])
const statuses = new Map([
  ['pending', 'pending'],
  ['completed', 'completed']
])

function parseId(value) {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

function parseFollowUp(value) {
  if (value === '' || value === null || value === undefined) return { value: null }
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return { error: 'Follow-up date must use YYYY-MM-DD format.' }
  }
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    return { error: 'Enter a valid follow-up date.' }
  }
  return { value }
}

function validate(body, { partial = false } = {}) {
  const customerId = body.customer_id === '' || body.customer_id === null
    ? null
    : parseId(body.customer_id)
  const rawChannel = String(body.type ?? body.channel ?? '').trim().toLowerCase()
  const channel = channels.get(rawChannel)
  const subject = typeof body.subject === 'string' ? body.subject.trim() : ''
  const content = typeof body.body === 'string' ? body.body.trim() : ''
  const rawStatus = String(body.status ?? 'pending').trim().toLowerCase()
  const status = statuses.get(rawStatus)
  const followUp = parseFollowUp(body.follow_up_at)

  if (!partial && !customerId) return { error: 'Select a customer.' }
  if (Object.hasOwn(body, 'customer_id') && !customerId) return { error: 'Select a valid customer.' }
  if (!partial && !channel) return { error: 'Select Email, Phone, or WhatsApp as the type.' }
  if (Object.hasOwn(body, 'type') || Object.hasOwn(body, 'channel')) {
    if (!channel) return { error: 'Select Email, Phone, or WhatsApp as the type.' }
  }
  if (!partial && !content) return { error: 'A note is required.' }
  if (Object.hasOwn(body, 'body') && !content) return { error: 'A note is required.' }
  if (subject.length > 200) return { error: 'Subject must be 200 characters or fewer.' }
  if (content.length > 5000) return { error: 'Note must be 5000 characters or fewer.' }
  if (!status || ((Object.hasOwn(body, 'status') || !partial) && !status)) {
    return { error: 'Status must be Pending or Completed.' }
  }
  if (followUp.error) return followUp

  return {
    value: {
      customer_id: customerId,
      channel,
      subject: subject || null,
      body: content,
      status,
      follow_up_at: followUp.value
    }
  }
}

function getCustomer(customerId) {
  return db.prepare('SELECT id FROM customers WHERE id = ?').get(customerId)
}

router.get('/', (req, res) => {
  const status = String(req.query.status || '').toLowerCase()
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
  const clauses = []
  const parameters = []
  if (status && status !== 'all') {
    if (!statuses.has(status)) return res.status(400).json({ error: 'Status must be Pending or Completed.' })
    clauses.push('lower(communications.status) = ?')
    parameters.push(status)
  }
  if (search) {
    clauses.push('(lower(customers.name) LIKE ? OR lower(communications.subject) LIKE ? OR lower(communications.body) LIKE ?)')
    const term = `%${search.toLowerCase()}%`
    parameters.push(term, term, term)
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : ''
  const records = db.prepare(`
    ${communicationSelect}
    ${where}
    ORDER BY COALESCE(communications.follow_up_at, substr(communications.created_at, 1, 10)) DESC,
             communications.updated_at DESC, communications.id DESC
  `).all(...parameters)
  res.json(records)
})

router.get('/:id', (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: 'Communication ID must be a positive integer.' })
  const record = db.prepare(`${communicationSelect} WHERE communications.id = ?`).get(id)
  if (!record) return res.status(404).json({ error: `Communication ${id} was not found.` })
  res.json(record)
})

router.post('/', (req, res) => {
  const result = validate(req.body || {})
  if (result.error) return res.status(400).json({ error: result.error })
  if (!getCustomer(result.value.customer_id)) {
    return res.status(400).json({ error: 'Selected customer does not exist.' })
  }
  const values = result.value
  const inserted = db.prepare(`
    INSERT INTO communications (customer_id, direction, channel, subject, body, status, follow_up_at)
    VALUES (?, 'internal', ?, ?, ?, ?, ?)
  `).run(values.customer_id, values.channel, values.subject, values.body, values.status, values.follow_up_at)
  const record = db.prepare(`${communicationSelect} WHERE communications.id = ?`)
    .get(Number(inserted.lastInsertRowid))
  res.status(201).json(record)
})

router.put('/:id', (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(400).json({ error: 'Communication ID must be a positive integer.' })
  const existing = db.prepare('SELECT * FROM communications WHERE id = ?').get(id)
  if (!existing) return res.status(404).json({ error: `Communication ${id} was not found.` })

  const body = req.body || {}
  const result = validate(body, { partial: true })
  if (result.error) return res.status(400).json({ error: result.error })
  const values = result.value
  const updated = {
    customer_id: Object.hasOwn(body, 'customer_id') ? values.customer_id : existing.customer_id,
    channel: Object.hasOwn(body, 'type') || Object.hasOwn(body, 'channel') ? values.channel : existing.channel,
    subject: Object.hasOwn(body, 'subject') ? values.subject : existing.subject,
    body: Object.hasOwn(body, 'body') ? values.body : existing.body,
    status: Object.hasOwn(body, 'status') ? values.status : existing.status,
    follow_up_at: Object.hasOwn(body, 'follow_up_at') ? values.follow_up_at : existing.follow_up_at
  }
  if (!getCustomer(updated.customer_id)) {
    return res.status(400).json({ error: 'Selected customer does not exist.' })
  }

  db.prepare(`
    UPDATE communications
    SET customer_id = ?, channel = ?, subject = ?, body = ?, status = ?,
        follow_up_at = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    updated.customer_id,
    updated.channel,
    updated.subject,
    updated.body,
    updated.status,
    updated.follow_up_at,
    id
  )
  res.json(db.prepare(`${communicationSelect} WHERE communications.id = ?`).get(id))
})

export default router
