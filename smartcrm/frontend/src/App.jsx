import { useEffect, useState } from 'react'
import Layout from './components/Layout.jsx'
import Communications from './pages/Communications.jsx'
import Customers from './pages/Customers.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Orders from './pages/Orders.jsx'

const pages = {
  '/': Dashboard,
  '/customers': Customers,
  '/orders': Orders,
  '/communications': Communications
}

export default function App() {
  const [path, setPath] = useState(() => normalize(window.location.pathname))

  useEffect(() => {
    const onPop = () => setPath(normalize(window.location.pathname))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  function navigate(to) {
    const next = normalize(to)
    if (next === path) return
    window.history.pushState({}, '', next)
    setPath(next)
  }

  const Page = pages[path]

  return (
    <Layout path={path} onNavigate={navigate}>
      {Page ? <Page navigate={navigate} /> : <MissingPage navigate={navigate} />}
    </Layout>
  )
}

function MissingPage({ navigate }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10">
      <h1 className="text-xl font-semibold text-slate-900">Page not found</h1>
      <p className="mt-2 text-sm text-slate-500">That address is not part of the sample dashboard.</p>
      <button
        type="button"
        onClick={() => navigate('/')}
        className="mt-5 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white"
      >
        Back to dashboard
      </button>
    </div>
  )
}

function normalize(pathname) {
  if (!pathname || pathname === '/') return '/'
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
}
