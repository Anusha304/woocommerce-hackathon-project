import { Router } from 'express'
import { db } from '../db.js'

const router = Router()

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function validateCustomer(body, { partial = false } = {}) {
  const name = cleanText(body.name)
  const email = cleanText(body.email).toLowerCase()
  const phone = cleanText(body.phone)
  const city = cleanText(body.city)
  const source = cleanText(body.source) || 'Local'

  if (!partial && (!name || !email)) return { error: 'Name and email are required.' }
  if (Object.prototype.hasOwnProperty.call(body, 'name') && !name) return { error: 'Name cannot be empty.' }
  if (Object.prototype.hasOwnProperty.call(body, 'email') && !email) return { error: 'Email cannot be empty.' }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Enter a valid email address.' }
  }
  return { value: { name, email, phone: phone || null, city: city || null, source } }
}

function getId(value) {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

function notFound(res, id) {
  return res.status(404).json({ error: `Customer ${id} was not found.` })
}

router.get('/', (req, res) => {
  const query = cleanText(req.query.search).toLowerCase()
  const statement = query
    ? db.prepare(`
        SELECT * FROM customers
        WHERE lower(name) LIKE ? OR lower(email) LIKE ? OR lower(COALESCE(city, '')) LIKE ?
        ORDER BY name COLLATE NOCASE ASC
      `)
    : db.prepare('SELECT * FROM customers ORDER BY name COLLATE NOCASE ASC')
  res.json(query
    ? statement.all(`%${query}%`, `%${query}%`, `%${query}%`)
    : statement.all())
})

router.get('/:id', (req, res) => {
  const id = getId(req.params.id)
  if (!id) return res.status(400).json({ error: 'Customer ID must be a positive integer.' })
  const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(id)
  if (!customer) return notFound(res, id)
  res.json(customer)
})

router.post('/', (req, res) => {
  const result = validateCustomer(req.body || {})
  if (result.error) return res.status(400).json({ error: result.error })
  const { name, email, phone, city, source } = result.value

  try {
    const created = db.prepare(`
      INSERT INTO customers (name, email, phone, city, source)
      VALUES (?, ?, ?, ?, ?)
    `).run(name, email, phone, city, source)
    res.status(201).json(
      db.prepare('SELECT * FROM customers WHERE id = ?').get(Number(created.lastInsertRowid))
    )
  } catch (error) {
    if (error.message?.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ error: 'A customer with that email already exists.' })
    }
    console.error('Unable to create customer:', error)
    res.status(500).json({ error: 'Unable to create customer.' })
  }
})

router.put('/:id', (req, res) => {
  const id = getId(req.params.id)
  if (!id) return res.status(400).json({ error: 'Customer ID must be a positive integer.' })
  const existing = db.prepare('SELECT * FROM customers WHERE id = ?').get(id)
  if (!existing) return notFound(res, id)

  const body = req.body || {}
  const result = validateCustomer(body, { partial: true })
  if (result.error) return res.status(400).json({ error: result.error })
  const values = result.value
  const updated = {
    name: Object.hasOwn(body, 'name') ? values.name : existing.name,
    email: Object.hasOwn(body, 'email') ? values.email : existing.email,
    phone: Object.hasOwn(body, 'phone') ? values.phone : existing.phone,
    city: Object.hasOwn(body, 'city') ? values.city : existing.city,
    source: Object.hasOwn(body, 'source') ? values.source : existing.source
  }

  try {
    db.prepare(`
      UPDATE customers
      SET name = ?, email = ?, phone = ?, city = ?, source = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(updated.name, updated.email, updated.phone, updated.city, updated.source, id)
    res.json(db.prepare('SELECT * FROM customers WHERE id = ?').get(id))
  } catch (error) {
    if (error.message?.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ error: 'A customer with that email already exists.' })
    }
    console.error('Unable to update customer:', error)
    res.status(500).json({ error: 'Unable to update customer.' })
  }
})

router.delete('/:id', (req, res) => {
  const id = getId(req.params.id)
  if (!id) return res.status(400).json({ error: 'Customer ID must be a positive integer.' })
  const existing = db.prepare('SELECT id FROM customers WHERE id = ?').get(id)
  if (!existing) return notFound(res, id)
  db.prepare('DELETE FROM customers WHERE id = ?').run(id)
  res.status(204).send()
})

export default router
