import { Router } from 'express'
import { db } from '../db.js'

const router = Router()

router.get('/summary', (_req, res) => {
  const customerCount = db.prepare('SELECT COUNT(*) AS count FROM customers').get().count
  const communicationCounts = db.prepare(`
    SELECT
      SUM(CASE WHEN lower(status) = 'pending' THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN lower(status) = 'completed' THEN 1 ELSE 0 END) AS completed
    FROM communications
  `).get()
  const recentCommunications = db.prepare(`
    SELECT communications.id, communications.customer_id, communications.channel AS type,
           communications.subject, communications.body, communications.status,
           communications.follow_up_at, communications.created_at, communications.updated_at,
           customers.name AS customer_name
    FROM communications
    JOIN customers ON customers.id = communications.customer_id
    ORDER BY communications.updated_at DESC, communications.id DESC
    LIMIT 5
  `).all()

  res.json({
    customerCount,
    pendingCommunicationCount: communicationCounts.pending || 0,
    completedCommunicationCount: communicationCounts.completed || 0,
    recentCommunications
  })
})

export default router
