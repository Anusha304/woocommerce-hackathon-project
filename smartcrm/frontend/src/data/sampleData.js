export const customers = [
  { id: 1, name: 'Priya Shah', email: 'priya.shah@example.com', city: 'Mumbai', source: 'WooCommerce' },
  { id: 2, name: 'Arjun Mehta', email: 'arjun.mehta@example.com', city: 'Bengaluru', source: 'WooCommerce' },
  { id: 3, name: 'Elena Rossi', email: 'elena.rossi@example.com', city: 'Rome', source: 'Guest' },
  { id: 4, name: 'Noah Bennett', email: 'noah.bennett@example.com', city: 'Austin', source: 'WooCommerce' },
  { id: 5, name: 'Meera Iyer', email: 'meera.iyer@example.com', city: 'Chennai', source: 'WooCommerce' },
  { id: 6, name: 'Liam Carter', email: 'liam.carter@example.com', city: 'London', source: 'Local' },
  { id: 7, name: 'Aisha Rahman', email: 'aisha.rahman@example.com', city: 'Hyderabad', source: 'WooCommerce' },
  { id: 8, name: 'Sofia Alvarez', email: 'sofia.alvarez@example.com', city: 'Madrid', source: 'Guest' }
]

export const orders = [
  { id: 1, number: '1842', customer: 'Priya Shah', status: 'Pending', total: 4280, date: '28 Nov 2026' },
  { id: 2, number: '1839', customer: 'Arjun Mehta', status: 'Processing', total: 2150, date: '27 Nov 2026' },
  { id: 3, number: '1836', customer: 'Arjun Mehta', status: 'Completed', total: 6400, date: '26 Nov 2026' },
  { id: 4, number: '1831', customer: 'Elena Rossi', status: 'On hold', total: 4290, date: '25 Nov 2026' },
  { id: 5, number: '1828', customer: 'Noah Bennett', status: 'Processing', total: 3200, date: '25 Nov 2026' },
  { id: 6, number: '1822', customer: 'Meera Iyer', status: 'Pending', total: 1890, date: '24 Nov 2026' },
  { id: 7, number: '1818', customer: 'Aisha Rahman', status: 'Completed', total: 9800, date: '22 Nov 2026' },
  { id: 8, number: '1814', customer: 'Priya Shah', status: 'Completed', total: 7600, date: '20 Nov 2026' },
  { id: 9, number: '1811', customer: 'Liam Carter', status: 'Completed', total: 3180, date: '18 Nov 2026' },
  { id: 10, number: '1806', customer: 'Meera Iyer', status: 'Completed', total: 4230, date: '15 Nov 2026' },
  { id: 11, number: '1802', customer: 'Priya Shah', status: 'Completed', total: 5400, date: '12 Nov 2026' },
  { id: 12, number: '1798', customer: 'Noah Bennett', status: 'Completed', total: 5550, date: '9 Nov 2026' },
  { id: 13, number: '1794', customer: 'Aisha Rahman', status: 'Processing', total: 5120, date: '8 Nov 2026' },
  { id: 14, number: '1788', customer: 'Aisha Rahman', status: 'Completed', total: 4530, date: '4 Nov 2026' },
  { id: 15, number: '1781', customer: 'Sofia Alvarez', status: 'Pending', total: 2560, date: '3 Nov 2026' },
  { id: 16, number: '1776', customer: 'Priya Shah', status: 'Completed', total: 7400, date: '1 Nov 2026' }
]

export const activities = [
  {
    id: 1,
    customer: 'Priya Shah',
    orderNumber: '1842',
    kind: 'Workflow',
    title: 'Payment-pending reminder',
    body: 'Internal follow-up for order 1842. Payment is still pending.',
    status: 'Pending',
    at: '28 Nov 2026, 09:40'
  },
  {
    id: 2,
    customer: 'Elena Rossi',
    orderNumber: '1831',
    kind: 'Support draft',
    title: 'Order on hold reply',
    body: 'Draft reply explaining that order 1831 is on hold pending address confirmation.',
    status: 'Pending',
    at: '28 Nov 2026, 08:15'
  },
  {
    id: 3,
    customer: 'Arjun Mehta',
    orderNumber: '1836',
    kind: 'Workflow',
    title: 'Shipped-order follow-up',
    body: 'Internal follow-up noting that order 1836 is completed.',
    status: 'Logged',
    at: '27 Nov 2026, 16:05'
  },
  {
    id: 4,
    customer: 'Meera Iyer',
    orderNumber: '1822',
    kind: 'Workflow',
    title: 'Payment-pending reminder',
    body: 'Internal follow-up for order 1822. Payment is still pending.',
    status: 'Pending',
    at: '27 Nov 2026, 11:20'
  },
  {
    id: 5,
    customer: 'Noah Bennett',
    orderNumber: null,
    kind: 'Note',
    title: 'Preferred contact time',
    body: 'Asked to be contacted on weekday mornings.',
    status: 'Logged',
    at: '26 Nov 2026, 14:10'
  },
  {
    id: 6,
    customer: 'Liam Carter',
    orderNumber: '1811',
    kind: 'Support draft',
    title: 'Delivery confirmation reply',
    body: 'Draft confirming that order 1811 was completed on 18 Nov.',
    status: 'Approved',
    at: '25 Nov 2026, 10:00'
  },
  {
    id: 7,
    customer: 'Aisha Rahman',
    orderNumber: '1818',
    kind: 'Workflow',
    title: 'Shipped-order follow-up',
    body: 'Internal follow-up noting that order 1818 is completed.',
    status: 'Logged',
    at: '23 Nov 2026, 18:30'
  },
  {
    id: 8,
    customer: 'Priya Shah',
    orderNumber: null,
    kind: 'Note',
    title: 'Wholesale enquiry',
    body: 'Asked about repeat pricing for the studio lighting kit.',
    status: 'Logged',
    at: '21 Nov 2026, 12:45'
  }
]

export function ordersForCustomer(name) {
  return orders.filter((order) => order.customer === name)
}

export function spentByCustomer(name) {
  return ordersForCustomer(name).reduce((sum, order) => sum + order.total, 0)
}

export const pendingFollowUps = activities.filter((item) => item.status === 'Pending')
