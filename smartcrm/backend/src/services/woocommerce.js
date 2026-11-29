import http from 'node:http'
import https from 'node:https'

const demoOrders = [
  {
    id: 1842,
    number: '1842',
    status: 'pending',
    date_created: '2026-11-28T09:40:00',
    total: '4280',
    currency: 'INR',
    customer_name: 'Priya Shah',
    billing: { first_name: 'Priya', last_name: 'Shah', email: 'priya.shah@example.com', city: 'Mumbai', country: 'IN' },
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
    billing: { first_name: 'Arjun', last_name: 'Mehta', email: 'arjun.mehta@example.com', city: 'Bengaluru', country: 'IN' },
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
    billing: { first_name: 'Elena', last_name: 'Rossi', email: 'elena.rossi@example.com', city: 'Rome', country: 'IT' },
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
    billing: { first_name: 'Noah', last_name: 'Bennett', email: 'noah.bennett@example.com', city: 'Austin', country: 'US' },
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
    billing: { first_name: 'Meera', last_name: 'Iyer', email: 'meera.iyer@example.com', city: 'Chennai', country: 'IN' },
    shipping: { first_name: 'Meera', last_name: 'Iyer', city: 'Chennai', country: 'IN' },
    line_items: [{ id: 5, name: 'Light diffuser', quantity: 3, total: '1890' }]
  }
]

export function isWooCommerceConfigured() {
  return Boolean(
    process.env.WC_STORE_URL &&
    process.env.WC_CONSUMER_KEY &&
    process.env.WC_CONSUMER_SECRET
  )
}

function normalizeOrder(order) {
  const billing = order.billing || {}
  const customer = `${billing.first_name || ''} ${billing.last_name || ''}`.trim()
    || order.customer_name
    || 'Guest customer'
  return {
    id: order.id,
    number: order.number || String(order.id),
    customer,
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

export function getDemoOrders() {
  return demoOrders.map(normalizeOrder)
}

export function getDemoOrder(id) {
  const order = demoOrders.find((item) => item.id === id)
  return order ? normalizeOrder(order) : null
}

function buildUrl(resource) {
  const base = process.env.WC_STORE_URL.trim().replace(/\/+$/, '')
  const url = new URL(`${base}/wp-json/wc/v3/${resource}`)
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('WooCommerce URL must use HTTP or HTTPS.')
  }
  return url
}

function requestWooCommerce(resource) {
  const url = buildUrl(resource)
  const credentials = Buffer.from(
    `${process.env.WC_CONSUMER_KEY}:${process.env.WC_CONSUMER_SECRET}`,
    'utf8'
  ).toString('base64')
  const isLocalHttps =
    url.protocol === 'https:' &&
    (url.hostname === 'localhost' ||
      url.hostname === '127.0.0.1' ||
      url.hostname.endsWith('.local'))

  return new Promise((resolve, reject) => {
    const request = (url.protocol === 'http:' ? http : https).request({
      protocol: url.protocol,
      hostname: url.hostname,
      port: url.port || undefined,
      path: `${url.pathname}${url.search}`,
      method: 'GET',
      headers: {
        Authorization: `Basic ${credentials}`,
        Accept: 'application/json'
      },
      ...(isLocalHttps ? { rejectUnauthorized: false } : {})
    }, (response) => {
      let text = ''
      response.setEncoding('utf8')
      response.on('data', (chunk) => {
        text += chunk
      })
      response.on('end', () => {
        let body
        try {
          body = text ? JSON.parse(text) : null
        } catch {
          return reject(new Error(`WooCommerce returned invalid JSON (status ${response.statusCode}).`))
        }
        if (!response.statusCode || response.statusCode < 200 || response.statusCode >= 300) {
          return reject(new Error(body?.message || `WooCommerce returned status ${response.statusCode}.`))
        }
        resolve({
          body,
          total: Number(response.headers['x-wp-total']) || null
        })
      })
    })

    request.setTimeout(20000, () => request.destroy(new Error('WooCommerce request timed out.')))
    request.on('error', reject)
    request.end()
  })
}

export async function listWooCommerceOrders({ page = 1, perPage = 100, status } = {}) {
  const parameters = new URLSearchParams({
    per_page: String(perPage),
    page: String(page),
    orderby: 'date',
    order: 'desc'
  })
  if (status && status !== 'all') parameters.set('status', status)
  const { body, total } = await requestWooCommerce(`orders?${parameters.toString()}`)
  if (!Array.isArray(body)) throw new Error('WooCommerce returned an invalid order list.')
  return { orders: body.map(normalizeOrder), total }
}

export async function getWooCommerceOrder(id) {
  const { body } = await requestWooCommerce(`orders/${id}`)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new Error('WooCommerce returned an invalid order.')
  }
  return normalizeOrder(body)
}
