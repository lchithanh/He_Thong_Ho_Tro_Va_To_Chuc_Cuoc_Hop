import { useEffect, useId, useRef } from 'react'
import { useKichHoatMucPhong } from './MucPhongDaMo.jsx'
import Plus from 'lucide-react/dist/esm/icons/plus.mjs'
import Search from 'lucide-react/dist/esm/icons/search.mjs'
import { LOP_HOP_THOAI, LOP_MAU_NHAN, LOP_NHAN_THE, LOP_NUT_CHINH, LOP_NUT_PHU, LOP_TRUONG } from './giaoDienPhongHop.js'
export function NhanHoSo({ mau = 'thuong', children }) {
  return <span className={LOP_NHAN_THE + ' ' + LOP_MAU_NHAN[mau]}>{children}</span>
}

export function TieuDeHoSo({ Icon, children, phu, thaoTac, cap: TieuDe = 'h3' }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 flex-1 basis-44 items-start gap-3">
        <span className="em-flow-icon grid size-9 shrink-0 place-items-center rounded-lg bg-blue-100 text-blue-900 phong-toi:bg-phong-nhan-xanh phong-toi:text-phong-xanh">
          <Icon size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <TieuDe className="em-flow-title wrap-anywhere font-bold">{children}</TieuDe>
          {phu != null && <div className="mt-1 text-xs text-slate-600 phong-toi:text-phong-chu-phu">{phu}</div>}
        </div>
      </div>
      {thaoTac && <div className="flex max-w-full flex-wrap items-center gap-2">{thaoTac}</div>}
    </div>
  )
}

export function NutTaoHoSo({ children, ...props }) {
  return <button {...props} type="button" className={LOP_NUT_CHINH}><Plus size={16} aria-hidden="true" />{children}</button>
}

export function LocKhoangNgay({ khoangNgay, onKhoangNgay, ten = 'Khoảng ngày' }) {
  const { tuNgay = '', denNgay = '' } = khoangNgay
  return (
    <fieldset aria-label={ten} className="flex flex-wrap items-end gap-2">
      <label className="grid gap-1 text-xs font-medium">
        Từ ngày
        <input className={LOP_TRUONG} type="date" value={tuNgay} max={denNgay || undefined}
          onInput={(event) => onKhoangNgay({ ...khoangNgay, tuNgay: event.target.value })} />
      </label>
      <label className="grid gap-1 text-xs font-medium">
        Đến ngày
        <input className={LOP_TRUONG} type="date" value={denNgay} min={tuNgay || undefined}
          onInput={(event) => onKhoangNgay({ ...khoangNgay, denNgay: event.target.value })} />
      </label>
      {(tuNgay || denNgay) && <button type="button" className={LOP_NUT_PHU}
        onClick={() => onKhoangNgay({})}>Xóa lọc ngày</button>}
    </fieldset>
  )
}

export function LocHoSo({ tuKhoa, onTuKhoa, nhanTim, boLoc, onBoLoc, cacMuc, khoangNgay, onKhoangNgay, tenKhoangNgay }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {cacMuc.length > 0 && <div role="group" aria-label="Lọc theo trạng thái" className="flex flex-wrap gap-2">
        {cacMuc.map(([ma, ten, soLuong]) => (
          <button type="button" key={ma} aria-pressed={boLoc === ma} onClick={() => onBoLoc(ma)}
            className={'rounded-full px-3 py-1.5 text-xs font-semibold ' + (boLoc === ma
              ? 'bg-blue-800 text-white phong-toi:bg-phong-nut'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 phong-toi:bg-phong-mat-noi phong-toi:text-phong-chu-phu phong-toi:hover:bg-phong-nhan-xanh')}>
            {ten}{soLuong != null && <span className="ms-1.5 rounded-full bg-white/90 px-1.5 tabular-nums text-slate-800">{soLuong}</span>}
          </button>
        ))}
      </div>}
      {khoangNgay && <LocKhoangNgay khoangNgay={khoangNgay} onKhoangNgay={onKhoangNgay} ten={tenKhoangNgay} />}
      <div className="relative w-full sm:max-w-64">
        <Search size={15} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-500 phong-toi:text-phong-chu-phu" />
        <input type="search" aria-label={nhanTim} placeholder={nhanTim} className={LOP_TRUONG + ' pl-9'}
          value={tuKhoa} onChange={(event) => onTuKhoa(event.target.value)} />
      </div>
    </div>
  )
}

export function HopThoaiHoSo({ tieuDe, Icon, dangLuu, onDong, thaoTac, rong = false, gon = false, children }) {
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
    <dialog ref={dialog} aria-labelledby={id} className={LOP_HOP_THOAI + lopKichThuoc}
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
