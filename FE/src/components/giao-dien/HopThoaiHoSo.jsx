import { dauGiaoDien } from '../../utils/dauGiaoDien.js'
import { useEffect, useId, useRef } from 'react'
import { useKichHoatMucPhong } from '../MucPhongDaMo.jsx'
import { LOP_HOP_THOAI } from './quyChuanGiaoDien.js'
import TieuDeHoSo from './TieuDeHoSo.jsx'

export default function HopThoaiHoSo({ tieuDe, Icon, dangLuu, onDong, thaoTac, rong = false, gon = false, children }) {
  const dialog = useRef(null)
  const id = useId()
  const kichHoat = useKichHoatMucPhong()
  useEffect(() => {
    if (!kichHoat) return
    const phanTu = dialog.current
    phanTu.showModal()
    return () => phanTu.close()
  }, [kichHoat])

  const lopKichThuoc = gon ? ' !w-[min(64rem,calc(100vw-1rem))] !max-w-none !max-h-[84dvh]'
    : rong ? ' !w-[min(92rem,96vw)] !max-w-none' : ''
  return (
    <dialog {...dauGiaoDien(import.meta.url)} ref={dialog} aria-labelledby={id} className={LOP_HOP_THOAI + lopKichThuoc}
      onCancel={(event) => {
        event.preventDefault()
        if (!dangLuu) onDong()
      }}>
      <div className="mb-4 border-b border-slate-200 pb-4 phong-toi:border-phong-vien">
        <TieuDeHoSo Icon={Icon} thaoTac={thaoTac}><span id={id}>{tieuDe}</span></TieuDeHoSo>
      </div>
      {children}
    </dialog>
  )
}
