import { Router } from 'express'
import {
  getDemoOrder,
  getDemoOrders,
  getWooCommerceOrder,
  isWooCommerceConfigured,
  listWooCommerceOrders
} from '../services/woocommerce.js'

const router = Router()

function listFallback(error, configured) {
  return {
    orders: getDemoOrders(),
    total: getDemoOrders().length,
    demo: true,
    configured,
    error: configured
      ? 'Unable to reach WooCommerce. Showing demo orders.'
      : 'WooCommerce credentials are not configured. Showing demo orders.',
    detail: error?.message || null
  }
}

router.get('/', async (req, res) => {
  const configured = isWooCommerceConfigured()
  if (!configured) return res.json(listFallback(null, false))

  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1)
  const perPage = Math.min(100, Math.max(1, Number.parseInt(req.query.per_page, 10) || 100))
  const status = typeof req.query.status === 'string' ? req.query.status : undefined
  try {
    const result = await listWooCommerceOrders({ page, perPage, status })
    res.json({
      ...result,
      demo: false,
      configured: true,
      error: null
    })
  } catch (error) {
    console.error('Unable to fetch WooCommerce orders:', error.message)
    res.json(listFallback(error, true))
  }
})

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Order ID must be a positive integer.' })
  }
  const configured = isWooCommerceConfigured()
  if (!configured) {
    const order = getDemoOrder(id)
    return order
      ? res.json({ order, demo: true, configured: false, error: 'WooCommerce credentials are not configured.' })
      : res.status(404).json({ error: `Demo order ${id} was not found.` })
  }

  try {
    const order = await getWooCommerceOrder(id)
    res.json({ order, demo: false, configured: true, error: null })
  } catch (error) {
    console.error(`Unable to fetch WooCommerce order ${id}:`, error.message)
    const fallbackOrder = getDemoOrder(id)
    if (fallbackOrder) {
      return res.json({
        order: fallbackOrder,
        demo: true,
        configured: true,
        error: 'Unable to reach WooCommerce. Showing demo order details.'
      })
    }
    res.status(502).json({ error: 'Unable to reach WooCommerce.' })
  }
})

export default router
