export default function DieuHuongKhach({ tabs, muc, nut, phu, setTab, moi }) {
  return (
    <nav className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
      {tabs.map((t) => (
        <button
          key={t}
          aria-pressed={t === muc}
          className={t === muc ? nut : phu}
          onClick={() => setTab(t)}
        >
          {t}
          {t === 'Tài liệu' ? ' (' + (moi.taiLieu?.length || 0) + ')' : ''}
        </button>
      ))}
    </nav>
  )
}
