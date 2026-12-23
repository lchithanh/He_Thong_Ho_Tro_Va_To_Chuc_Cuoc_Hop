import { useEffect, useState } from 'react'
import { LOP_NUT_PHU } from './giaoDienPhongHop.js'

const CO_TRANG = 10

export default function PhanTrangCuocHop({ danhSach = [], children, chiMucCanMo = -1 }) {
  const [trangChon, setTrangChon] = useState(0)
  useEffect(() => {
    if (Number.isInteger(chiMucCanMo) && chiMucCanMo >= 0) setTrangChon(Math.floor(chiMucCanMo / CO_TRANG))
  }, [chiMucCanMo])
  const soTrang = Math.max(1, Math.ceil(danhSach.length / CO_TRANG))
  const trangDich = Number.isInteger(chiMucCanMo) && chiMucCanMo >= 0 ? Math.floor(chiMucCanMo / CO_TRANG) : trangChon
  const trang = Math.min(trangDich, soTrang - 1)
  const dau = trang * CO_TRANG
  return <>
    {children(danhSach.slice(dau, dau + CO_TRANG))}
    {soTrang > 1 && (
      <nav data-giao-dien={import.meta.env.DEV ? 'components/PhanTrangCuocHop.jsx' : undefined} aria-label="Phân trang cuộc họp" className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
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
