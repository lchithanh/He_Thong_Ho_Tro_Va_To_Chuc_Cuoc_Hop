import NutBam from './giao-dien/NutBam.jsx'
import { LOP_CHU_PHU, LOP_TRUONG } from './giaoDienPhongHop.js'

function PhanTrangThongBao({ tong, trang, coTrang, onTrang, onCoTrang }) {
  const soTrang = Math.max(1, Math.ceil(tong / coTrang))
  const chiSo = [...new Set([0, trang - 1, trang, trang + 1, soTrang - 1])]
    .filter((muc) => muc >= 0 && muc < soTrang)
    .sort((a, b) => a - b)
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 phong-toi:border-phong-vien">
      <span className={LOP_CHU_PHU}>
        Hiển thị {tong ? trang * coTrang + 1 : 0}–{Math.min((trang + 1) * coTrang, tong)} / {tong}
      </span>
      <nav aria-label="Phân trang thông báo" className="flex flex-wrap items-center gap-1">
        <NutBam type="button" kieu="phu" disabled={trang === 0} onClick={() => onTrang(trang - 1)}>
          Trước
        </NutBam>
        {chiSo.map((muc, index) => (
          <span key={muc} className="inline-flex items-center gap-1">
            {index > 0 && muc - chiSo[index - 1] > 1 && <span aria-hidden="true">…</span>}
            <button
              type="button"
              aria-label={`Trang ${muc + 1}`}
              aria-current={muc === trang ? 'page' : undefined}
              className={`min-h-10 min-w-10 rounded-lg text-sm font-semibold ${muc === trang ? 'bg-blue-800 text-white' : 'hover:bg-blue-50 phong-toi:hover:bg-phong-mat-noi'}`}
              onClick={() => onTrang(muc)}
            >
              {muc + 1}
            </button>
          </span>
        ))}
        <NutBam
          type="button"
          kieu="phu"
          disabled={trang + 1 >= soTrang}
          onClick={() => onTrang(trang + 1)}
        >
          Sau
        </NutBam>
      </nav>
      <label className="flex items-center gap-2">
        Số mục mỗi trang
        <select
          className={LOP_TRUONG + ' w-auto'}
          value={coTrang}
          onChange={(event) => onCoTrang(Number(event.target.value))}
        >
          <option>10</option>
          <option>20</option>
          <option>50</option>
        </select>
      </label>
    </footer>
  )
}

export { PhanTrangThongBao }
