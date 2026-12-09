import { useEffect, useRef, useState } from 'react'
import { buttons, field } from '../../components/ui/styles.js'
import { useGhiChuCuocHop } from '../../features/ghi-chu/useGhiChuCuocHop.js'
import { dsChuDe, dsNguoiHop, phimGhi } from '../../features/ghi-chu/soTay.js'
import ThanhChuDe from '../../features/ghi-chu/ThanhChuDe.jsx'
import ThanhChonNguoi from '../../features/ghi-chu/ThanhChonNguoi.jsx'
import NhatKyGhiChu from '../../features/ghi-chu/NhatKyGhiChu.jsx'
import XemTruocBienBan from '../../features/ghi-chu/XemTruocBienBan.jsx'
import NotebookPen from 'lucide-react/dist/esm/icons/notebook-pen.mjs'
import FileText from 'lucide-react/dist/esm/icons/file-text.mjs'
import Send from 'lucide-react/dist/esm/icons/send.mjs'
import Maximize from 'lucide-react/dist/esm/icons/maximize.mjs'
import Minimize from 'lucide-react/dist/esm/icons/minimize.mjs'

export default function GhiChuCuocHop({ cuocHopId, token, kichHoat, thanhVien, hop, onMoMuc, mucDuocMo = [] }) {
  const { danhSach, loiTai, loiLuu, thongBao, banXoa, dangXuLy, luu, yeuCauXoa, hoanTac, taiLai } = useGhiChuCuocHop(cuocHopId, token, kichHoat)
  const [nguoi, setNguoi] = useState('')
  const [chuDe, setChuDe] = useState('')
  const [noiDung, setNoiDung] = useState('')
  const [chot, setChot] = useState(false)
  const [xemTruoc, setXemTruoc] = useState(false)
  const [tapTrung, setTapTrung] = useState(false)
  const [toi, setToi] = useState(false)
  const [cuonLan, setCuonLan] = useState(0)
  const oNhap = useRef(null)
  const khung = useRef(null)
  const dangGui = useRef(false)
  const ds = dsNguoiHop(thanhVien)
  const chuTri = ds.find(n=>n.vaiTroTaiCuocHop==='CHU_TRI')?.hoTen || hop?.tenChuTri || ''
  const nguoiDangGhi = chot ? chuTri : nguoi
  const cacChuDe = dsChuDe(hop?.noiDungDuKien, danhSach)
  const dangTapTrung = kichHoat && tapTrung
  const daTai = danhSach !== null
  const sanSang = daTai && !dangXuLy
  const focusNhap = () => oNhap.current?.focus({ preventScroll: true })

  useEffect(() => { if (kichHoat && daTai) focusNhap() }, [kichHoat, daTai])
  useEffect(() => {
    if (!kichHoat) { setTapTrung(false); setXemTruoc(false); hoanTac() }
  }, [kichHoat, hoanTac]) // Không hủy nội dung đang gõ khi chuyển mục phòng họp.
  useEffect(() => {
    if (!dangTapTrung) return
    const cu = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = cu }
  }, [dangTapTrung])

  function doiNguoi(ten) { setNguoi(ten); focusNhap() }
  function doiChot() { setChot(cu=>!cu); focusNhap() }
  async function ghi(e) {
    e?.preventDefault()
    if (!sanSang || !kichHoat || dangGui.current || !noiDung.trim()) return
    dangGui.current = true
    const duLieu = { chuDe:chuDe.trim(), nguoiPhatBieu:nguoiDangGhi || '', yKienChinh:chot?'':noiDung.trim(), noiDungChot:chot?noiDung.trim():'' }
    try {
      if (await luu(null,duLieu)) { setNoiDung(''); setChot(false); setCuonLan(n=>n+1) }
    } finally { dangGui.current=false; requestAnimationFrame(focusNhap) }
  }

  function phimTat(e) {
    if (e.nativeEvent?.isComposing || e.keyCode===229) return
    if (e.key==='Escape') {
      if (xemTruoc) { setXemTruoc(false); focusNhap() }
      else if (tapTrung) { setTapTrung(false); focusNhap() }
      return
    }
    if (tapTrung && e.key==='Tab') {
      const dsNut = [...(khung.current?.querySelectorAll('button:not(:disabled),textarea:not(:disabled),input:not(:disabled),select:not(:disabled),a[href]')??[])].filter(el=>el.getClientRects().length>0)
      if (dsNut.length && e.shiftKey && document.activeElement===dsNut[0]) { e.preventDefault();dsNut.at(-1).focus() }
      if (dsNut.length && !e.shiftKey && document.activeElement===dsNut.at(-1)) { e.preventDefault();dsNut[0].focus() }
    }
    if (!sanSang || e.target!==oNhap.current) return
    if (phimGhi(e)) { e.preventDefault(); ghi(); return }
    if (e.altKey && !e.ctrlKey && !e.metaKey && /^[1-9]$/.test(e.key) && ds[Number(e.key)-1] && !chot) { e.preventDefault();doiNguoi(ds[Number(e.key)-1].hoTen) }
    if ((e.ctrlKey||e.metaKey) && e.shiftKey && e.key.toLowerCase()==='d') { e.preventDefault();doiChot() }
  }

  return <div ref={khung} onKeyDown={phimTat} role={dangTapTrung?'dialog':undefined} aria-modal={dangTapTrung||undefined} aria-label="Sổ tay thư ký" className={(toi?'khong-gian-toi ':'')+(dangTapTrung?'fixed inset-0 z-[100] p-2 sm:p-4 bg-slate-100 phong-toi:bg-phong-nen ':'')+'text-slate-900 phong-toi:text-phong-chu'}>
    <section className={'mx-auto flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white phong-toi:border-phong-vien phong-toi:bg-phong-mat '+(dangTapTrung?'h-full max-w-[90rem]':'h-[clamp(32rem,72dvh,54rem)] max-w-[90rem]')}>
      <header className="flex shrink-0 flex-wrap items-center gap-2 border-b border-slate-200 px-3 py-3 phong-toi:border-phong-vien sm:px-4">
        <NotebookPen size={21} className="text-teal-700 phong-toi:text-phong-xanh" aria-hidden="true"/>
        <div className="min-w-0 flex-1"><h3 className="font-bold">Sổ tay thư ký</h3><p className="truncate text-xs text-slate-500 phong-toi:text-phong-chu-phu">{hop?.tieuDe || 'Nhật ký cuộc họp'} · {danhSach?.length??'—'} ghi chú</p></div>
        <button type="button" className={buttons.secondary+' !min-h-9 !px-2.5'} aria-expanded={xemTruoc} onClick={()=>setXemTruoc(v=>!v)}><FileText size={16}/><span className="hidden sm:inline">Biên bản</span><span className="sr-only sm:hidden">Xem trước biên bản</span></button>
        <button type="button" className={buttons.secondary+' !min-h-9 !px-2.5'} aria-pressed={tapTrung} onClick={()=>{setTapTrung(v=>!v);focusNhap()}}>{tapTrung?<Minimize size={16}/>:<Maximize size={16}/>}<span>{tapTrung?'Thoát tập trung':'Tập trung'}</span></button>
        <button type="button" className={buttons.secondary+' !min-h-9 !px-2.5'} aria-label="Đổi giao diện sáng tối" aria-pressed={toi} onClick={()=>setToi(v=>!v)}>{toi?'☀ Sáng':'☾ Tối'}</button>
      </header>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <ThanhChuDe chuDe={chuDe} cacChuDe={cacChuDe} onChange={setChuDe} onDaChon={focusNhap} disabled={!sanSang}/>
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-3 pt-2 text-xs text-slate-500 phong-toi:text-phong-chu-phu">
            <span>{danhSach?.filter(n=>n.noiDungChot?.trim()).length??'—'} nội dung chốt · Thứ tự ghi nhận</span>
            <button type="button" className="font-semibold text-brand-action phong-toi:text-phong-xanh" disabled={dangXuLy} onClick={taiLai}>Tải lại</button>
          </div>
          {loiTai && <p role="alert" className="px-3 pt-2 text-sm text-rose-700 phong-toi:text-phong-do">{loiTai}</p>}
          {!loiTai && danhSach===null && <p role="status" className="p-3 text-sm">Đang tải ghi chú…</p>}
          <NhatKyGhiChu danhSach={danhSach} kichHoat={kichHoat} dangXuLy={dangXuLy} banXoa={banXoa} onSua={luu} onXoa={yeuCauXoa} onHoanTac={hoanTac} cuonLan={cuonLan} thanhVien={ds}/>
          <form onSubmit={ghi} className="shrink-0 space-y-2 border-t border-slate-200 bg-slate-50 p-3 phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi sm:px-4">
            <ThanhChonNguoi thanhVien={ds} nguoi={nguoiDangGhi} onChange={doiNguoi} disabled={!sanSang} chot={chot}/>
            <div className="flex flex-wrap items-end gap-2">
              <textarea ref={oNhap} aria-label={chot?'Nội dung chủ trì chốt':'Nội dung ghi chú'} rows={2} maxLength={4000} value={noiDung} disabled={!sanSang}
                onChange={e=>setNoiDung(e.target.value)} placeholder={chot?'Gõ quyết định thực tế của chủ trì…':'Gõ nội dung ghi chú…'} className={field+' min-w-0 flex-1 basis-36 resize-y !text-base '+(chot?'!border-emerald-500 !bg-emerald-50 phong-toi:!bg-phong-nhan-luc':'')}/>
              <button type="button" aria-pressed={chot} className={buttons.secondary+' '+(chot?'!bg-emerald-700 !text-white':'')} disabled={!sanSang} onClick={doiChot}>✓ Chốt</button>
              <button type="submit" disabled={!sanSang||!noiDung.trim()} className={buttons.primary}><Send size={16} aria-hidden="true"/>{dangXuLy?'Đang xử lý…':'Ghi'}</button>
            </div>
            <div className="flex flex-wrap justify-between gap-1 text-[11px] text-slate-500 phong-toi:text-phong-chu-phu"><span>Enter ghi · Shift+Enter xuống dòng · Alt+1–9 đổi người · Ctrl+Shift+D chốt</span><span>{noiDung.length}/4000</span></div>
            {loiLuu && <p role="alert" className="text-xs text-rose-700 phong-toi:text-phong-do">{loiLuu}</p>}
            {banXoa && <p role="status" className="text-xs">Sẽ xóa ghi chú sau 6 giây khi không có thao tác lưu. <button type="button" className="font-bold underline" onClick={hoanTac}>Hoàn tác</button></p>}
            {!banXoa && thongBao && <p role="status" className="text-xs text-emerald-700 phong-toi:text-phong-luc">{thongBao}</p>}
          </form>
        </div>
        {xemTruoc && <XemTruocBienBan danhSach={danhSach??[]} hop={hop} thanhVien={thanhVien} onDong={()=>{setXemTruoc(false);focusNhap()}} mucDuocMo={mucDuocMo} onMoMuc={onMoMuc && (muc=>{setTapTrung(false);onMoMuc(muc)})}/>}
      </div>
    </section>
  </div>
}
