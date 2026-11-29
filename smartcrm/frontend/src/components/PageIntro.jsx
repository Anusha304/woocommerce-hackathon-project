export default function PageIntro({ title, text, action }) {
  return (
    <div className="flex flex-col gap-4 border-b border-indigo-100/80 pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-indigo-600">SmartCRM / Workspace</p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950 sm:text-[26px]">{title}</h1>
        <p className="mt-1 max-w-2xl text-[13px] leading-5 text-slate-500">{text}</p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
