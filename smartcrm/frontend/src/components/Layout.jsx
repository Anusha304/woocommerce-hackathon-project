import { useState } from 'react'

const links = [
  { to: '/', label: 'Dashboard', icon: DashboardIcon },
  { to: '/customers', label: 'Customers', icon: CustomersIcon },
  { to: '/orders', label: 'Orders', icon: OrdersIcon },
  { to: '/communications', label: 'Communications', icon: CommunicationsIcon }
]

export default function Layout({ path, onNavigate, children }) {
  const [open, setOpen] = useState(false)

  function navigate(to) {
    setOpen(false)
    onNavigate(to)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        <div
          className={`fixed inset-0 z-30 bg-slate-900/40 lg:hidden ${open ? 'block' : 'hidden'}`}
          onClick={() => setOpen(false)}
        />
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200/80 bg-white shadow-xl shadow-slate-900/5 transition-transform lg:shadow-none lg:translate-x-0 ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <a
            href="/"
            onClick={(event) => handleLink(event, '/', navigate)}
            className="flex items-center gap-3 border-b border-slate-100 px-5 py-5"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-bold text-white shadow-md shadow-indigo-600/20">
              S
            </span>
            <span>
              <span className="block text-sm font-bold tracking-tight text-slate-950">SmartCRM</span>
              <span className="block text-xs font-medium text-slate-500">Customer workspace</span>
            </span>
          </a>
          <nav className="flex-1 space-y-1.5 px-3 py-5" aria-label="Primary">
            {links.map((link) => {
              const active = path === link.to
              const Icon = link.icon
              return (
                <a
                  key={link.to}
                  href={link.to}
                  aria-current={active ? 'page' : undefined}
                  onClick={(event) => handleLink(event, link.to, navigate)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active
                      ? 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-100'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                  }`}
                >
                  <Icon />
                  {link.label}
                </a>
              )
            })}
          </nav>
          <p className="border-t border-slate-100 px-5 py-4 text-xs leading-5 text-slate-500">
            Customer records and follow-ups stay in your local workspace.
          </p>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
          <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-lg lg:hidden">
            <button
              type="button"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 transition hover:bg-slate-50"
              aria-label="Open navigation"
              onClick={() => setOpen(true)}
            >
              <MenuIcon />
            </button>
            <span className="text-sm font-semibold">SmartCRM</span>
          </header>
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}

function handleLink(event, to, navigate) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
    return
  }
  event.preventDefault()
  navigate(to)
}

function DashboardIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  )
}

function CustomersIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19c.6-2.8 2.8-4.5 5.5-4.5S14.4 16.2 15 19" />
      <circle cx="17" cy="9" r="2.2" />
      <path d="M16.2 14.6c1.8.3 3.2 1.5 3.8 3.4" />
    </svg>
  )
}

function OrdersIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 7h16l-1.2 11.2a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8L4 7Z" />
      <path d="M8 7V5.5A2.5 2.5 0 0 1 10.5 3h3A2.5 2.5 0 0 1 16 5.5V7" />
    </svg>
  )
}

function CommunicationsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7A2.5 2.5 0 0 1 16.5 16H9l-4 3v-3.2A2.5 2.5 0 0 1 5 13.5v-7Z" />
    </svg>
  )
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}
