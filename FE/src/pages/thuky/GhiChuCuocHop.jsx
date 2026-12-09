import './GhiChuCuocHop.css'
import { useEffect, useRef, useState } from 'react'
import { buttons, field } from '../../features/ghi-chu/styles.js'
import { useGhiChuCuocHop } from '../../features/ghi-chu/useGhiChuCuocHop.js'
import { dsChuDe, dsNguoiHop, phimGhi, taoDuLieuGhiNhan } from '../../features/ghi-chu/soTay.js'
import ThanhChuDe from '../../features/ghi-chu/ThanhChuDe.jsx'
import ThanhChonNguoi from '../../features/ghi-chu/ThanhChonNguoi.jsx'
import NhatKyGhiChu from '../../features/ghi-chu/NhatKyGhiChu.jsx'
import CongCuGhiChu from '../../features/ghi-chu/CongCuGhiChu.jsx'
import XemTruocBienBan from '../../features/ghi-chu/XemTruocBienBan.jsx'
import ThongTinPhienHop from '../../features/ghi-chu/ThongTinPhienHop.jsx'
import NotebookPen from 'lucide-react/dist/esm/icons/notebook-pen.mjs'
import FileText from 'lucide-react/dist/esm/icons/file-text.mjs'
import Send from 'lucide-react/dist/esm/icons/send.mjs'
import Maximize from 'lucide-react/dist/esm/icons/maximize.mjs'
import Minimize from 'lucide-react/dist/esm/icons/minimize.mjs'

export default function GhiChuCuocHop({ cuocHopId, token, kichHoat, thanhVien, hop, onMoMuc, mucDuocMo = [], congCu = {} }) {
  const { danhSach, loiTai, loiLuu, thongBao, banXoa, dangXuLy, luu, yeuCauXoa, hoanTac, taiLai } = useGhiChuCuocHop(cuocHopId, token, kichHoat)
  const [nguoi, setNguoi] = useState('')
  const [chuDe, setChuDe] = useState('')
  const [noiDung, setNoiDung] = useState('')
  const [chot, setChot] = useState(false)
  const [mucCongCu, setMucCongCu] = useState('')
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
  const congCuDuocMo = ['bieu-quyet','bau-chon'].filter(muc=>mucDuocMo.includes(muc) && congCu[muc])
  const cacCongCu = ['thong-tin',...congCuDuocMo,'bien-ban']
  const congCuHienTai = kichHoat && cacCongCu.includes(mucCongCu) ? mucCongCu : null
  const xemTruoc = congCuHienTai === 'bien-ban'
  const moBieuQuyet = congCuDuocMo.includes(congCuHienTai)
  const daTai = danhSach !== null
  const sanSang = daTai && !dangXuLy
  const focusNhap = () => oNhap.current?.focus({ preventScroll: true })

  useEffect(() => { if (kichHoat && daTai) focusNhap() }, [kichHoat, daTai])
  useEffect(() => {
    if (!kichHoat) { setTapTrung(false); hoanTac() }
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
    const duLieu = taoDuLieuGhiNhan(chuDe, nguoiDangGhi, noiDung, chot)
    try {
      if (await luu(null,duLieu)) { setNoiDung(''); setChot(false); setCuonLan(n=>n+1) }
    } finally { dangGui.current=false; requestAnimationFrame(focusNhap) }
  }

  function phimTat(e) {
    if (e.defaultPrevented || e.nativeEvent?.isComposing || e.keyCode===229 || e.target.closest?.('dialog')) return
    if (e.key==='Escape') {
      if (congCuHienTai) { setMucCongCu(''); focusNhap() }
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

  return <div ref={khung} onKeyDown={phimTat} role={dangTapTrung?'dialog':undefined} aria-modal={dangTapTrung||undefined} aria-label="Sổ tay thư ký" className={(toi?'khong-gian-toi ':'')+(dangTapTrung?'fixed inset-0 z-[100] p-2 sm:p-4 bg-slate-100 phong-toi:bg-phong-nen ':'')+'so-tay-phang text-slate-900 phong-toi:text-phong-chu'}>
    <section className={'notebook-canvas mx-auto flex min-w-0 flex-col overflow-hidden border border-slate-200 bg-white phong-toi:border-phong-vien phong-toi:bg-phong-mat '+(dangTapTrung?'h-full max-w-none max-xl:overflow-y-auto xl:overflow-hidden':'min-h-[36rem] max-w-none')}>
      <header className="flex shrink-0 flex-wrap items-center gap-2 border-b border-slate-200 px-3 py-2 phong-toi:border-phong-vien sm:px-4">
        <NotebookPen size={21} className="text-teal-700 phong-toi:text-phong-xanh" aria-hidden="true"/>
        <div className="min-w-0 flex-1"><h3 className="font-bold">Sổ tay thư ký</h3><p className="truncate text-xs text-slate-500 phong-toi:text-phong-chu-phu">{hop?.tieuDe || 'Nhật ký cuộc họp'} · {danhSach?.length??'—'} ghi chú</p></div>
        <button type="button" className={buttons.secondary+' !min-h-9 !px-2.5'} aria-expanded={congCuHienTai==='thong-tin'} onClick={()=>setMucCongCu(v=>v==='thong-tin'?'':'thong-tin')}>Thông tin họp</button>
        <button type="button" className={buttons.secondary+' !min-h-9 !px-2.5'} aria-expanded={xemTruoc} onClick={()=>setMucCongCu(v=>v==='bien-ban'?'':'bien-ban')}><FileText size={16}/><span className="hidden sm:inline">Biên bản</span><span className="sr-only sm:hidden">Xem trước biên bản</span></button>
        {congCuDuocMo.length>0 && <button type="button" className={buttons.secondary+' !min-h-9 !px-2.5'} aria-expanded={moBieuQuyet} onClick={()=>setMucCongCu(moBieuQuyet?'':congCuDuocMo[0])}>{congCuDuocMo.length===2 ? "Biểu quyết & bầu chọn" : congCuDuocMo[0]==="bieu-quyet" ? "Biểu quyết" : "Bầu chọn"}</button>}
        <button type="button" className={buttons.secondary+' !min-h-9 !px-2.5'} aria-pressed={tapTrung} onClick={()=>{setTapTrung(v=>!v);focusNhap()}}>{tapTrung?<Minimize size={16}/>:<Maximize size={16}/>}<span>{tapTrung?'Thoát tập trung':'Tập trung'}</span></button>
        <button type="button" className={buttons.secondary+' !min-h-9 !px-2.5'} aria-label="Đổi giao diện sáng tối" aria-pressed={toi} onClick={()=>setToi(v=>!v)}>{toi?'☀ Sáng':'☾ Tối'}</button>
      </header>
      <div className="notebook-columns flex min-h-0 flex-1 flex-col">
        <div className="notebook-journal flex min-w-0 flex-col">
          <ThanhChuDe chuDe={chuDe} cacChuDe={cacChuDe} onChange={setChuDe} onDaChon={focusNhap} disabled={!sanSang}/>
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-3 pt-2 text-xs text-slate-500 phong-toi:text-phong-chu-phu">
            <span>{danhSach?.filter(n=>n.noiDungChot?.trim()).length??'—'} nội dung chốt · Thứ tự ghi nhận</span>
            <button type="button" className="font-semibold text-teal-700 phong-toi:text-phong-xanh" disabled={dangXuLy} onClick={taiLai}>Tải lại</button>
          </div>
          {loiTai && <p role="alert" className="px-3 pt-2 text-sm text-rose-700 phong-toi:text-phong-do">{loiTai}</p>}
          {!loiTai && danhSach===null && <p role="status" className="p-3 text-sm">Đang tải ghi chú…</p>}
          <NhatKyGhiChu danhSach={danhSach} kichHoat={kichHoat} dangXuLy={dangXuLy} banXoa={banXoa} onSua={luu} onXoa={yeuCauXoa} onHoanTac={hoanTac} cuonLan={cuonLan} thanhVien={ds}/>
          <form onSubmit={ghi} className="shrink-0 space-y-1.5 border-t border-slate-200 bg-slate-50 p-2 phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi sm:px-4">
            <ThanhChonNguoi thanhVien={ds} nguoi={nguoiDangGhi} onChange={doiNguoi} disabled={!sanSang} chot={chot}/>
            <div className="flex flex-wrap items-end gap-2">
              <textarea ref={oNhap} aria-label={chot?'Nội dung chủ trì chốt':'Nội dung ghi chú'} rows={3} maxLength={4000} value={noiDung} disabled={!sanSang}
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
        {congCuHienTai && <CongCuGhiChu muc={congCuHienTai} mucDuocMo={cacCongCu} onChon={setMucCongCu}
          onDong={()=>{setMucCongCu('');focusNhap()}} congCu={{...congCu, 'thong-tin': <ThongTinPhienHop hop={hop} thanhVien={thanhVien} onChonChuDe={t=>{setChuDe(t);focusNhap()}} />}}
          onMoTrang={onMoMuc && (muc=>{setTapTrung(false);onMoMuc(muc)})}
          duThao={<XemTruocBienBan danhSach={danhSach??[]} hop={hop} thanhVien={thanhVien} trongCongCu
            onDong={()=>{setMucCongCu('');focusNhap()}} mucDuocMo={congCuDuocMo} onMoMuc={setMucCongCu}/>}/>}
      </div>
    </section>
  </div>
}
