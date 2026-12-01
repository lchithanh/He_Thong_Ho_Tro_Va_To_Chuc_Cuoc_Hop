import { useState } from 'react'
import { LOP_NUT_PHU } from './giaoDienPhongHop.js'

const CO_TRANG = 10

export default function PhanTrangCuocHop({ danhSach = [], children }) {
  const [trangChon, setTrangChon] = useState(0)
  const soTrang = Math.max(1, Math.ceil(danhSach.length / CO_TRANG))
  const trang = Math.min(trangChon, soTrang - 1)
  const dau = trang * CO_TRANG
  return <>
    {children(danhSach.slice(dau, dau + CO_TRANG))}
    {soTrang > 1 && (
      <nav aria-label="Phân trang cuộc họp" className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
        <p>Hiển thị {dau + 1}–{Math.min(dau + CO_TRANG, danhSach.length)} / {danhSach.length}</p>
        <div className="flex items-center gap-2">
          <button type="button" className={LOP_NUT_PHU} disabled={trang === 0} onClick={() => setTrangChon(trang - 1)}>Trang trước</button>
          <span aria-live="polite">{trang + 1}/{soTrang}</span>
          <button type="button" className={LOP_NUT_PHU} disabled={trang + 1 >= soTrang} onClick={() => setTrangChon(trang + 1)}>Trang sau</button>
        </div>
      </nav>
    )}
  </>
}
