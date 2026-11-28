import dotenv from 'dotenv'
import http from 'node:http'
import https from 'node:https'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import cors from 'cors'
import express from 'express'
import { db, databaseStatus } from './db.js'

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
dotenv.config({ path: path.join(backendRoot, '.env') })

const app = express()
const port = Number(process.env.PORT) || 4000
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173'

app.use(cors({ origin: clientOrigin }))
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'smartcrm-backend',
    woocommerceConfigured: Boolean(
      process.env.WC_STORE_URL &&
        process.env.WC_CONSUMER_KEY &&
        process.env.WC_CONSUMER_SECRET
    ),
    webhookConfigured: Boolean(process.env.WEBHOOK_SECRET),
    aiConfigured: Boolean(
      process.env.AI_BASE_URL && process.env.AI_API_KEY && process.env.AI_MODEL
    ),
    database: databaseStatus().connected ? 'connected' : 'unavailable'
  })
})

function cleanText(value) {
    return typeof value === 'string' ? value.trim() : ''
}

  function validateCustomer(body, { partial = false } = {}) {
    const name = cleanText(body.name)
    const email = cleanText(body.email).toLowerCase()
    const phone = cleanText(body.phone)
    const city = cleanText(body.city)
    const source = cleanText(body.source) || 'Local'

    if (!partial && (!name || !email)) {
      return { error: 'Name and email are required.' }
    }
    if (Object.prototype.hasOwnProperty.call(body, 'name') && !name) {
      return { error: 'Name cannot be empty.' }
    }
    if (Object.prototype.hasOwnProperty.call(body, 'email') && !email) {
      return { error: 'Email cannot be empty.' }
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { error: 'Enter a valid email address.' }
    }

    return { value: { name, email, phone: phone || null, city: city || null, source } }
  }

function customerNotFound(res, id) {
    return res.status(404).json({ error: `Customer ${id} was not found.` })
  }

app.get('/api/customers', (req, res) => {
    const query = cleanText(req.query.search).toLowerCase()
    const statement = query
      ? db.prepare(`
          SELECT * FROM customers
          WHERE lower(name) LIKE ? OR lower(email) LIKE ? OR lower(COALESCE(city, '')) LIKE ?
          ORDER BY name COLLATE NOCASE ASC
        `)
      : db.prepare('SELECT * FROM customers ORDER BY name COLLATE NOCASE ASC')

    const customers = query
      ? statement.all(`%${query}%`, `%${query}%`, `%${query}%`)
      : statement.all()

    res.json(customers)
})

app.get('/api/customers/:id', (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: 'Customer ID must be a positive integer.' })
    }
    const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(id)
    if (!customer) return customerNotFound(res, id)
    res.json(customer)
})

app.post('/api/customers', (req, res) => {
    const result = validateCustomer(req.body || {})
    if (result.error) return res.status(400).json({ error: result.error })

    try {
      const values = result.value
      const created = db.prepare(`
        INSERT INTO customers (name, email, phone, city, source)
        VALUES (?, ?, ?, ?, ?)
      `).run(values.name, values.email, values.phone, values.city, values.source)
      res.status(201).json(db.prepare('SELECT * FROM customers WHERE id = ?').get(Number(created.lastInsertRowid)))
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE' ||
          error.message?.includes('UNIQUE constraint failed')) {
        return res.status(409).json({ error: 'A customer with that email already exists.' })
      }
      console.error('Unable to create customer:', error)
      res.status(500).json({ error: 'Unable to create customer.' })
    }
})

app.put('/api/customers/:id', (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: 'Customer ID must be a positive integer.' })
    }

    const existing = db.prepare('SELECT * FROM customers WHERE id = ?').get(id)
    if (!existing) return customerNotFound(res, id)

    const body = req.body || {}
    const result = validateCustomer(body, { partial: true })
    if (result.error) return res.status(400).json({ error: result.error })

    const values = result.value
    const updated = {
      name: Object.prototype.hasOwnProperty.call(body, 'name') ? values.name : existing.name,
      email: Object.prototype.hasOwnProperty.call(body, 'email') ? values.email : existing.email,
      phone: Object.prototype.hasOwnProperty.call(body, 'phone') ? values.phone : existing.phone,
      city: Object.prototype.hasOwnProperty.call(body, 'city') ? values.city : existing.city,
      source: Object.prototype.hasOwnProperty.call(body, 'source') ? values.source : existing.source
    }

    try {
      db.prepare(`
        UPDATE customers
        SET name = ?, email = ?, phone = ?, city = ?, source = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(updated.name, updated.email, updated.phone, updated.city, updated.source, id)
      res.json(db.prepare('SELECT * FROM customers WHERE id = ?').get(id))
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE' ||
          error.message?.includes('UNIQUE constraint failed')) {
        return res.status(409).json({ error: 'A customer with that email already exists.' })
      }
      console.error('Unable to update customer:', error)
      res.status(500).json({ error: 'Unable to update customer.' })
    }
})

app.delete('/api/customers/:id', (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: 'Customer ID must be a positive integer.' })
    }

    const existing = db.prepare('SELECT * FROM customers WHERE id = ?').get(id)
    if (!existing) return customerNotFound(res, id)

    db.prepare('DELETE FROM customers WHERE id = ?').run(id)
    res.status(204).send()
})

const demoOrders = [
    {
      id: 1842,
      number: '1842',
      status: 'pending',
      date_created: '2026-11-28T09:40:00',
      total: '4280',
      currency: 'INR',
      customer_name: 'Priya Shah',
      billing: { first_name: 'Priya', last_name: 'Shah', email: 'priya.shah@example.com', phone: '', city: 'Mumbai', country: 'IN' },
      shipping: { first_name: 'Priya', last_name: 'Shah', city: 'Mumbai', country: 'IN' },
      line_items: [{ id: 1, name: 'Studio lighting kit', quantity: 2, total: '4280' }]
    },
    {
      id: 1839,
      number: '1839',
      status: 'processing',
      date_created: '2026-11-27T14:20:00',
      total: '2150',
      currency: 'INR',
      customer_name: 'Arjun Mehta',
      billing: { first_name: 'Arjun', last_name: 'Mehta', email: 'arjun.mehta@example.com', phone: '', city: 'Bengaluru', country: 'IN' },
      shipping: { first_name: 'Arjun', last_name: 'Mehta', city: 'Bengaluru', country: 'IN' },
      line_items: [{ id: 2, name: 'Camera mount', quantity: 1, total: '2150' }]
    },
    {
      id: 1831,
      number: '1831',
      status: 'on-hold',
      date_created: '2026-11-25T11:15:00',
      total: '4290',
      currency: 'INR',
      customer_name: 'Elena Rossi',
      billing: { first_name: 'Elena', last_name: 'Rossi', email: 'elena.rossi@example.com', phone: '', city: 'Rome', country: 'IT' },
      shipping: { first_name: 'Elena', last_name: 'Rossi', city: 'Rome', country: 'IT' },
      line_items: [{ id: 3, name: 'Backdrop stand', quantity: 1, total: '4290' }]
    },
    {
      id: 1828,
      number: '1828',
      status: 'processing',
      date_created: '2026-11-25T08:30:00',
      total: '3200',
      currency: 'USD',
      customer_name: 'Noah Bennett',
      billing: { first_name: 'Noah', last_name: 'Bennett', email: 'noah.bennett@example.com', phone: '', city: 'Austin', country: 'US' },
      shipping: { first_name: 'Noah', last_name: 'Bennett', city: 'Austin', country: 'US' },
      line_items: [{ id: 4, name: 'LED panel', quantity: 1, total: '3200' }]
    },
    {
      id: 1822,
      number: '1822',
      status: 'completed',
      date_created: '2026-11-24T16:45:00',
      total: '1890',
      currency: 'INR',
      customer_name: 'Meera Iyer',
      billing: { first_name: 'Meera', last_name: 'Iyer', email: 'meera.iyer@example.com', phone: '', city: 'Chennai', country: 'IN' },
      shipping: { first_name: 'Meera', last_name: 'Iyer', city: 'Chennai', country: 'IN' },
      line_items: [{ id: 5, name: 'Light diffuser', quantity: 3, total: '1890' }]
    }
]

function woocommerceConfigured() {
    return Boolean(process.env.WC_STORE_URL && process.env.WC_CONSUMER_KEY && process.env.WC_CONSUMER_SECRET)
}

function woocommerceUrl(pathname) {
    const base = process.env.WC_STORE_URL.trim().replace(/\/+$/, '')
    return `${base}/wp-json/wc/v3/${pathname}`
}

async function fetchWooCommerce(pathname) {
    const url = new URL(woocommerceUrl(pathname))
    const credentials = Buffer.from(
      `${process.env.WC_CONSUMER_KEY}:${process.env.WC_CONSUMER_SECRET}`,
      'utf8'
    ).toString('base64')

    const isLocalDevelopmentHost =
      url.protocol === 'https:' &&
      (url.hostname === 'localhost' ||
        url.hostname === '127.0.0.1' ||
        url.hostname.endsWith('.local'))

    return new Promise((resolve, reject) => {
      const requestOptions = {
        protocol: url.protocol,
        hostname: url.hostname,
        port: url.port || undefined,
        path: `${url.pathname}${url.search}`,
        method: 'GET',
        headers: {
          Authorization: `Basic ${credentials}`,
          Accept: 'application/json'
        },
        ...(isLocalDevelopmentHost ? { rejectUnauthorized: false } : {})
      }

      const transport = url.protocol === 'http:' ? http : https
      const request = transport.request(requestOptions, (response) => {
        let responseText = ''
        response.setEncoding('utf8')
        response.on('data', (chunk) => {
          responseText += chunk
        })
        response.on('end', () => {
          let body = null
          try {
            body = responseText ? JSON.parse(responseText) : null
          } catch {
            return reject(new Error(`WooCommerce returned invalid JSON (status ${response.statusCode}).`))
          }

          if (!response.statusCode || response.statusCode < 200 || response.statusCode >= 300) {
            const message = body?.message || `WooCommerce returned status ${response.statusCode}.`
            return reject(new Error(message))
          }
          resolve(body)
        })
      })

      request.setTimeout(20000, () => {
        request.destroy(new Error('WooCommerce request timed out.'))
      })
      request.on('error', (error) => {
        reject(error)
      })
      request.end()
    })
}

function normalizeWooCommerceOrder(order) {
    const billing = order.billing || {}
    const customerName = `${billing.first_name || ''} ${billing.last_name || ''}`.trim()
      || order.customer_name
      || 'Guest customer'

    return {
      id: order.id,
      number: order.number || String(order.id),
      customer: customerName,
      email: billing.email || '',
      phone: billing.phone || '',
      status: order.status || 'pending',
      date: order.date_created || '',
      total: Number(order.total || 0),
      currency: order.currency || '',
      billing,
      shipping: order.shipping || {},
      line_items: Array.isArray(order.line_items) ? order.line_items : []
    }
}

function demoResult() {
    return {
      orders: demoOrders.map(normalizeDemoOrder),
      demo: true,
      configured: woocommerceConfigured(),
      error: woocommerceConfigured()
        ? 'WooCommerce could not be reached. Showing demo orders.'
        : 'WooCommerce credentials are not configured. Showing demo orders.'
    }
}

function normalizeDemoOrder(order) {
    return normalizeWooCommerceOrder({
      ...order,
      billing: order.billing,
      shipping: order.shipping
    })
}

app.get('/api/orders', async (req, res) => {
    if (!woocommerceConfigured()) {
      return res.json(demoResult())
    }

    try {
      const parameters = new URLSearchParams({ per_page: '100', page: '1', orderby: 'date', order: 'desc' })
      if (req.query.status && req.query.status !== 'all') parameters.set('status', req.query.status)
      const orders = await fetchWooCommerce(`orders?${parameters.toString()}`)
      res.json({ orders: orders.map(normalizeWooCommerceOrder), demo: false, configured: true, error: null })
    } catch (error) {
      console.error('Unable to fetch WooCommerce orders:', error.message)
      res.json({ ...demoResult(), error: 'Unable to reach WooCommerce. Showing demo orders.' })
    }
})

app.get('/api/orders/:id', async (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: 'Order ID must be a positive integer.' })
    }

    if (!woocommerceConfigured()) {
      const demo = demoOrders.find((order) => order.id === id)
      return demo
        ? res.json({ order: normalizeDemoOrder(demo), demo: true, configured: false, error: 'WooCommerce credentials are not configured.' })
        : res.status(404).json({ error: `Demo order ${id} was not found.` })
    }

    try {
      const order = await fetchWooCommerce(`orders/${id}`)
      res.json({ order: normalizeWooCommerceOrder(order), demo: false, configured: true, error: null })
    } catch (error) {
      console.error(`Unable to fetch WooCommerce order ${id}:`, error.message)
      const demo = demoOrders.find((order) => order.id === id)
      if (demo) {
        return res.json({
          order: normalizeDemoOrder(demo),
          demo: true,
          configured: true,
          error: 'Unable to reach WooCommerce. Showing demo order details.'
        })
      }
      res.status(502).json({ error: 'Unable to reach WooCommerce.' })
    }
})

app.get('/api/dashboard/stats', (_req, res) => {
    const customerCount = db.prepare('SELECT COUNT(*) AS count FROM customers').get()?.count || 0
    const followUpCount = db.prepare(`
      SELECT COUNT(*) AS count
      FROM communications
      WHERE lower(status) IN ('pending', 'draft')
    `).get()?.count || 0

    res.json({ customerCount, followUpCount })
})

app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' })
})

app.use((error, _req, res, _next) => {
    if (error instanceof SyntaxError && 'body' in error) {
      return res.status(400).json({ error: 'Request body must contain valid JSON.' })
    }
    console.error(error)
    res.status(500).json({ error: 'An unexpected server error occurred.' })
})

app.listen(port, () => {
  console.log(`SmartCRM backend listening on http://localhost:${port}`)
})
