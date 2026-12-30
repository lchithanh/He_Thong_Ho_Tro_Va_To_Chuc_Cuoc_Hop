import NutBam from './giao-dien/NutBam.jsx'
import { useEffect, useState } from 'react'

const CO_TRANG = 10

export default function PhanTrangCuocHop({ danhSach = [], children, chiMucCanMo = -1, trangBanDau = 0, onDoiTrang }) {
  const [trangChon, setTrangChon] = useState(trangBanDau)
  function doiTrang(so) {
    setTrangChon(so)
    onDoiTrang?.(so)
  }
  useEffect(() => {
    if (Number.isInteger(chiMucCanMo) && chiMucCanMo >= 0)
      setTrangChon(Math.floor(chiMucCanMo / CO_TRANG))
  }, [chiMucCanMo])
  const soTrang = Math.max(1, Math.ceil(danhSach.length / CO_TRANG))
  const trangDich =
    Number.isInteger(chiMucCanMo) && chiMucCanMo >= 0
      ? Math.floor(chiMucCanMo / CO_TRANG)
      : trangChon
  const trang = Math.min(trangDich, soTrang - 1)
  const dau = trang * CO_TRANG
  return (
    <>
      {children(danhSach.slice(dau, dau + CO_TRANG))}
      {soTrang > 1 && (
        <nav
          aria-label="Phân trang cuộc họp"
          className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
        >
          <p>
            Hiển thị {dau + 1}–{Math.min(dau + CO_TRANG, danhSach.length)} / {danhSach.length}
          </p>
          <div className="flex items-center gap-2">
            <NutBam
              type="button"
              kieu="phu"
              disabled={trang === 0}
              onClick={() => doiTrang(trang - 1)}
            >
              Trang trước
            </NutBam>
            <span aria-live="polite">
              {trang + 1}/{soTrang}
            </span>
            <NutBam
              type="button"
              kieu="phu"
              disabled={trang + 1 >= soTrang}
              onClick={() => doiTrang(trang + 1)}
            >
              Trang sau
            </NutBam>
          </div>
        </nav>
      )}
    </>
  )
}
