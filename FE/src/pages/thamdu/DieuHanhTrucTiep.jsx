import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { dongHo, mocThamDu, tyLeHop } from './dieuHanh.js'

export function ThoiLuong({ batDau, han }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const ms = han ? han - now : now - Date.parse(batDau)
  return <span role="timer" className="font-semibold tabular-nums">
    {han && ms <= 0 ? 'Hết giờ nhắc · Vòng vẫn mở' : dongHo(ms)}
  </span>
}

export function NhacVongBau() {
  const [han, setHan] = useState(null)
  const [phut, setPhut] = useState(5)
  return <div className="flex flex-wrap items-center gap-2 rounded-lg border p-2 text-xs">
    <strong>Nhắc giờ trên máy này</strong>
    {han ? <ThoiLuong han={han}/> : <select aria-label="Thời lượng nhắc bầu chọn" className="rounded border p-1"
      value={phut} onChange={e=>setPhut(Number(e.target.value))}>
      {[1,3,5,10,15].map(n=><option key={n} value={n}>{n} phút</option>)}
    </select>}
    <button type="button" className="font-semibold text-teal-700 underline" onClick={()=>setHan(han ? null : Date.now()+60000*phut)}>
      {han ? 'Đặt lại' : 'Bắt đầu'}
    </button>
    <span>Không tự đóng vòng. Rời màn hình sẽ đặt lại giờ.</span>
  </div>
}

export function TyLeTrucTiep({ bc, danhSach, taiLai }) {
  const [mo,setMo] = useState(false)
  if (bc === undefined) return <span role="status">Đang tải tỷ lệ tham dự…</span>
  if (tyLeHop(bc) == null) return <button type="button" onClick={taiLai}>Chưa có tỷ lệ · Tải lại</button>
  const giam = bc.lichSuGiamTyLe ?? []
  const moc = mo ? mocThamDu(danhSach) : []
  return <div className="my-2 rounded-lg border border-slate-200 p-3 text-xs">
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <strong>Toàn cuộc họp · {bc.coMat}/{bc.tongMoi} người ({tyLeHop(bc)}%)</strong>
      <progress className="h-2 min-w-24 flex-1 accent-teal-600" aria-label="Tỷ lệ tham dự gồm khách ngoài" value={bc.coMat} max={bc.tongMoi}/>
      <span>Tối thiểu {bc.tyLeToiThieu}%</span>
      <button type="button" className="font-semibold underline" onClick={()=>setMo(!mo)} aria-expanded={mo}>Nhật ký tham dự</button>
      <button type="button" onClick={taiLai}>Cập nhật</button>
    </div>
    {bc.datTyLe === false && <p role="alert" className="mt-2 rounded bg-red-50 p-2 font-semibold text-red-800">
      Dưới ngưỡng tham dự · Cần thêm {Math.max(0,Math.ceil(bc.tongMoi*bc.tyLeToiThieu/100)-bc.coMat)} người có mặt để đạt tỷ lệ.
    </p>}
    {mo && <div className="mt-3 grid gap-4 border-t pt-3 md:grid-cols-2">
      <div><strong>Mốc gần nhất của thành viên nội bộ</strong>
        <ol className="max-h-48 overflow-auto">{moc.map((m,i)=><li key={i} className="py-1">{dinhDangNgayGio(m.luc)} · {m.hoTen} · {m.ten}</li>)}</ol>
        {!moc.length && <p>Chưa có mốc điểm danh.</p>}
      </div>
      <div><strong>Lịch sử giảm tỷ lệ · Gồm khách ngoài</strong>
        <ol className="max-h-48 overflow-auto">{[...giam].reverse().map((m,i)=><li key={i} className="py-1">{dinhDangNgayGio(m.thoiDiem)} · {m.coMatTruoc}/{m.tongMoiTruoc} → {m.coMat}/{m.tongMoi} · Ngưỡng {m.nguong}%</li>)}</ol>
        {!giam.length && <p>Chưa ghi nhận lần giảm nào.</p>}
      </div>
    </div>}
  </div>
}

export function TrinhChieu({ hop, bc, dong }) {
  const ref = useRef(null)
  useEffect(()=>{
    const el = ref.current
    el.showModal()
    const thoat = ()=>{ if (!document.fullscreenElement) el.close() }
    document.addEventListener('fullscreenchange',thoat)
    // Dialog vẫn phủ màn hình khi trình duyệt từ chối Fullscreen API.
    document.documentElement.requestFullscreen?.().catch(()=>{})
    return ()=>{
      document.removeEventListener('fullscreenchange',thoat)
      if (document.fullscreenElement === document.documentElement) document.exitFullscreen().catch(()=>{})
    }
  },[])
  return createPortal(<dialog ref={ref} onClose={dong} className="em-presentation fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-auto" aria-label="Trình chiếu cuộc họp">
    <div className="flex flex-wrap items-center justify-between gap-4 text-xl">
      <ThoiLuong batDau={hop.thoiGianBatDau}/>
      {tyLeHop(bc)!=null && <span>Tham dự {bc.coMat}/{bc.tongMoi} · {tyLeHop(bc)}%</span>}
      <button type="button" className="rounded border px-4 py-2 text-sm" onClick={()=>ref.current.close()}>Thoát trình chiếu</button>
    </div>
    <h1>{hop.tieuDe}</h1>
    <section><h2>Nội dung dự kiến</h2><p>{hop.noiDungDuKien || 'Chưa có nội dung dự kiến.'}</p></section>
  </dialog>,document.body)
}
