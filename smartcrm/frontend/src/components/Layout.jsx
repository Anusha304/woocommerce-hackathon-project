import { useState } from 'react'

const links = [
  { to: '/', label: 'Dashboard', icon: DashboardIcon },
  { to: '/customers', label: 'Customers', icon: CustomersIcon },
  { to: '/orders', label: 'Orders', icon: OrdersIcon },
  { to: '/communications', label: 'Communications', icon: CommunicationsIcon }
]

export default function Layout({ path, onNavigate, children }) {
  const [expanded, setExpanded] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const activePage = links.find((link) => link.to === path)
  const showLabels = expanded || mobileOpen

  function navigate(to) {
    if (window.innerWidth < 1024) setMobileOpen(false)
    onNavigate(to)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        <div
          className={`fixed inset-0 z-30 bg-slate-950/45 backdrop-blur-sm lg:hidden ${mobileOpen ? 'block' : 'hidden'}`}
          onClick={() => setMobileOpen(false)}
        />
        <aside
          id="primary-navigation"
          className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col overflow-visible border-r border-white/10 bg-gradient-to-b from-[#211747] via-[#281c5a] to-[#1e1645] text-white shadow-2xl shadow-indigo-950/20 transition-[width,transform] duration-300 ${
            expanded ? 'lg:w-60' : 'lg:w-[76px]'
          } ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
        >
          <div
            className={`flex border-b border-white/10 py-4 ${
              showLabels ? 'items-center justify-between px-4' : 'flex-col items-center gap-3 px-2'
            }`}
          >
            <a
              href="/"
              onClick={(event) => handleLink(event, '/', navigate)}
              aria-label="SmartCRM home"
              title={showLabels ? undefined : 'SmartCRM'}
              className={`group flex min-w-0 items-center ${
                showLabels ? 'gap-2.5' : 'justify-center'
              }`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-violet-100 ring-1 ring-inset ring-white/10 transition group-hover:bg-white/15">
                <CommerceMark />
              </span>
              <span className={`min-w-0 ${showLabels ? '' : 'sr-only'}`}>
                <span className="block text-sm font-semibold tracking-tight text-white">SmartCRM</span>
                <span className="mt-0.5 block text-[9px] font-medium tracking-[0.12em] text-violet-200/65">WOOCOMMERCE CRM</span>
              </span>
            </a>
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg text-violet-200/70 transition hover:bg-white/10 hover:text-white lg:inline-flex"
              aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
              aria-controls="primary-navigation"
              aria-expanded={expanded}
              title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
            >
              {expanded ? <ChevronLeftIcon /> : <ChevronRightIcon />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-violet-200/70 transition hover:bg-white/10 hover:text-white lg:hidden"
              aria-label="Close navigation"
            >
              <CloseIcon />
            </button>
          </div>
          <nav className={`flex-1 space-y-1 py-5 ${showLabels ? 'px-3' : 'px-2'}`} aria-label="Primary">
            {showLabels ? (
              <p className="mb-2 px-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-violet-200/50">Workspace</p>
            ) : null}
            {links.map((link) => {
              const active = path === link.to
              const Icon = link.icon
              return (
                <a
                  key={link.to}
                  href={link.to}
                  aria-current={active ? 'page' : undefined}
                  title={showLabels ? undefined : link.label}
                  onClick={(event) => handleLink(event, link.to, navigate)}
                  className={`group relative flex h-10 items-center rounded-lg text-[13px] font-semibold transition duration-200 ${
                    showLabels ? 'gap-2.5 px-3' : 'justify-center px-2'
                  } ${
                    active
                      ? 'bg-white/15 text-white shadow-sm shadow-black/10 ring-1 ring-inset ring-white/10'
                      : 'text-violet-100/75 hover:translate-x-0.5 hover:bg-white/[0.07] hover:text-white'
                  }`}
                >
                  {active ? <span className="absolute bottom-2 left-0 top-2 w-0.5 rounded-r bg-violet-200" /> : null}
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition ${active ? 'text-white' : 'text-violet-200/60 group-hover:text-white'}`}>
                    <Icon />
                  </span>
                  <span className={showLabels ? '' : 'sr-only'}>{link.label}</span>
                  {showLabels && active ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-200" /> : null}
                  {!showLabels ? (
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 hidden -translate-y-1/2 whitespace-nowrap rounded-md border border-white/10 bg-[#181039] px-2.5 py-1.5 text-[11px] font-medium text-white opacity-0 shadow-lg shadow-black/20 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 lg:block"
                    >
                      {link.label}
                    </span>
                  ) : null}
                </a>
              )
            })}
          </nav>
          <div className={`border-t border-white/10 py-4 ${showLabels ? 'px-4' : 'flex justify-center px-2'}`}>
            {showLabels ? (
              <>
                <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-violet-200/50">Local workspace</p>
                <p className="mt-1 text-[11px] leading-4 text-violet-100/65">Customer records and follow-ups stay here.</p>
              </>
            ) : (
              <span
                title="Customer records and follow-ups stay in your local workspace."
                aria-label="Local workspace"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-violet-200/60"
              >
                <WorkspaceIcon />
              </span>
            )}
          </div>
        </aside>

        <div className={`flex min-w-0 flex-1 flex-col transition-[padding] duration-300 ${
          expanded ? 'lg:pl-60' : 'lg:pl-[76px]'
        }`}>
          <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-indigo-100/70 bg-white/90 px-4 backdrop-blur-xl lg:hidden">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 shadow-sm hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                aria-label="Open navigation"
                aria-controls="primary-navigation"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(true)}
              >
                <MenuIcon />
              </button>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
                <CommerceMark />
              </span>
              <span className="truncate text-sm font-bold tracking-tight text-slate-900">SmartCRM</span>
            </div>
            <span className="ml-3 truncate text-xs font-medium text-slate-500">{activePage?.label || 'Workspace'}</span>
          </header>
          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7 xl:px-9">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}

function CommerceMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 8h14l-1 12H6L5 8Z" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" />
      <path d="m9.5 14 1.7 1.7 3.5-3.5" />
    </svg>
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
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  )
}

function CustomersIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19c.6-2.8 2.8-4.5 5.5-4.5S14.4 16.2 15 19" />
      <circle cx="17" cy="9" r="2.2" />
      <path d="M16.2 14.6c1.8.3 3.2 1.5 3.8 3.4" />
    </svg>
  )
}

function OrdersIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 7h16l-1.2 11.2a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8L4 7Z" />
      <path d="M8 7V5.5A2.5 2.5 0 0 1 10.5 3h3A2.5 2.5 0 0 1 16 5.5V7" />
    </svg>
  )
}

function CommunicationsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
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

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  )
}

function WorkspaceIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 19V5m0 14h16" />
      <path d="m7 15 4-4 3 2 5-6" />
      <path d="M16 7h3v3" />
    </svg>
  )
}

function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m14.5 6-6 6 6 6" />
    </svg>
  )
}

function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9.5 6 6 6-6 6" />
    </svg>
  )
}
