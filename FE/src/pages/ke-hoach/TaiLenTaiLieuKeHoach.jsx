import TepHoSo from '../../components/TepHoSo.jsx'
import { LOP_NUT_CHINH } from '../../components/giaoDienPhongHop.js'

export default function TaiLenTaiLieuKeHoach({
  xuLyTaiLen,
  setTepDaChon,
  tepDaChon,
  dangTaiLen,
}) {
  return (
    <form data-giao-dien={import.meta.env.DEV ? 'pages/ke-hoach/TaiLenTaiLieuKeHoach.jsx' : undefined} onSubmit={xuLyTaiLen} className="flex flex-wrap items-end gap-3">
      <label className="grid gap-1 text-sm font-medium">
        Chọn tài liệu
        <input
          name="file"
          onChange={(event) => setTepDaChon(event.target.files[0] ?? null)}
          type="file"
          accept=".pdf,.doc,.docx,.xls,.xlsx"
          required
          className="max-w-full rounded-lg border border-slate-300 p-2"
        />
      </label>
    
      {tepDaChon && <div className="w-full">
        <TepHoSo key={tepDaChon.name + tepDaChon.lastModified} file={tepDaChon} ten={tepDaChon.name}
          tomTat={<span className="wrap-anywhere text-sm">{tepDaChon.name}</span>} />
      </div>}
    
      <button
        type="submit"
        disabled={dangTaiLen}
        className={LOP_NUT_CHINH}
      >
        {dangTaiLen ? 'Đang tải lên…' : 'Tải lên'}
      </button>
    </form>
  )
}
