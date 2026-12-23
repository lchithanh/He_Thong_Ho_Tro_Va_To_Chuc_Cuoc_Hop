import { dauGiaoDien } from '../../utils/dauGiaoDien.js'
export default function DieuHuongVanBan({
  LOAI_VAN_BAN,
  loai,
  setLoai,
}) {
  return (
    <header {...dauGiaoDien(import.meta.url)} className="rounded-xl border border-slate-200 bg-white px-5 pt-4">
      <h1 className="text-xl font-bold text-slate-900">Văn bản đã phát hành</h1>
      <nav aria-label="Loại văn bản đã phát hành" className="mt-3 flex flex-wrap gap-2">
        {Object.entries(LOAI_VAN_BAN).map(([id, { ten }]) => (
          <button
            type="button"
            key={id}
            aria-pressed={id === loai}
            onClick={() => setLoai(id)}
            className={`border-b-2 px-3 py-2.5 text-sm font-semibold ${id === loai
              ? 'border-emerald-700 text-emerald-800'
              : 'border-transparent text-slate-600 hover:text-slate-900'}`}
          >
            {ten}
          </button>
        ))}
      </nav>
    </header>
  )
}
