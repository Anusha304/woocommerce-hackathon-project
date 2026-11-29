import '../config.js'
import cors from 'cors'
import express from 'express'
import { databaseStatus } from './db.js'
import communicationsRouter from './routes/communications.js'
import customersRouter from './routes/customers.js'
import dashboardRouter from './routes/dashboard.js'
import ordersRouter from './routes/orders.js'
import { isWooCommerceConfigured } from './services/woocommerce.js'

const app = express()
const port = Number(process.env.PORT) || 4000
const clientOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || clientOrigins.includes(origin))
  }
}))
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'smartcrm-backend',
    database: databaseStatus().connected ? 'connected' : 'unavailable',
    woocommerceConfigured: isWooCommerceConfigured()
  })
})

app.use('/api/customers', customersRouter)
app.use('/api/orders', ordersRouter)
app.use('/api/communications', communicationsRouter)
app.use('/api/dashboard', dashboardRouter)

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
  console.log(`SmartCRM backend listening on port ${port}`)
})
