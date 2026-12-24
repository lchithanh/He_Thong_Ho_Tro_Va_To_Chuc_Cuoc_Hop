export default function DieuHuongPheDuyet({
  tieuDe,
  cacMuc,
  mucHienTai,
  setMucHienTai,
  MUC,
  soTab,
  cheDo,
}) {
  return (
    <header className="rounded-xl border border-slate-200 bg-white px-5 pt-4">
      <h1 className="text-xl font-bold text-slate-900">{tieuDe}</h1>
      <nav aria-label={tieuDe} className="mt-3 flex flex-wrap gap-2">
        {cacMuc.map((id) => (
          <button
            type="button"
            key={id}
            aria-pressed={id === mucHienTai}
            onClick={() => setMucHienTai(id)}
            className={`border-b-2 px-3 py-2.5 text-sm font-semibold ${
              mucHienTai === id
                ? 'border-emerald-700 text-emerald-800'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {MUC[id].ten}
            {soTab[id === 'ket-luan' ? `ket-luan-${cheDo}` : id] != null && (
              <span className="em-view-badge ms-2">
                {soTab[id === 'ket-luan' ? `ket-luan-${cheDo}` : id]}
              </span>
            )}
          </button>
        ))}
      </nav>
    </header>
  )
}
