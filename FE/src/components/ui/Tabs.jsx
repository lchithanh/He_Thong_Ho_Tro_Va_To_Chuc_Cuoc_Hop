import NotificationBadge from './NotificationBadge.jsx'

export default function Tabs({ items, value, onChange, label, className = '', tablist = false }) {
  function keyDown(event, index) {
    if (!tablist) return
    const last = items.length - 1
    const next = { ArrowRight: (index + 1) % items.length, ArrowLeft: (index + last) % items.length, Home: 0, End: last }[event.key]
    if (next == null) return
    event.preventDefault()
    onChange(items[next].id)
    document.getElementById('tab-' + items[next].id)?.focus()
  }
  return <nav aria-label={label} role={tablist ? 'tablist' : undefined} className={'flex gap-1 overflow-x-auto border-b border-app-border ' + className}>
    {items.map(({ id, label: text, count }, index) => <button key={id} type="button"
      role={tablist ? 'tab' : undefined} id={tablist ? 'tab-' + id : undefined}
      aria-controls={tablist ? 'panel-' + id : undefined} aria-selected={tablist ? id === value : undefined}
      aria-pressed={tablist ? undefined : id === value} tabIndex={tablist ? (id === value ? 0 : -1) : undefined}
      onKeyDown={(event) => keyDown(event, index)} onClick={() => onChange(id)}
      className={'shrink-0 border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors ' + (id === value ? 'border-brand text-brand-action phong-toi:text-brand' : 'border-transparent text-app-muted hover:text-app-ink')}>
      {text}{count > 0 && <><NotificationBadge count={count} className="ms-2 min-w-5 text-xs" /><span className="sr-only"> ({count})</span></>}
    </button>)}
  </nav>
}
