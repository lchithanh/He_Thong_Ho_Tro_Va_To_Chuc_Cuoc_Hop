import { useEffect, useState } from 'react'
import { layDeNghiHuyChoToi } from '../../api/cuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { LOP_NUT_CHINH, LOP_NUT_PHU } from '../../components/giaoDienPhongHop.js'
import ChiTietDeXuat from '../ho-so/TrangChiTietHoSo.jsx'

export default function HoSoDeNghiHuyChoDuyet({ token, nguoiDung }) {
  const phien = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [loi, setLoi] = useState('')
  const [lanTai, setLanTai] = useState(0)
  const [dangXem, setDangXem] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    layDeNghiHuyChoToi(token, controller.signal)
      .then(ds => { if (!controller.signal.aborted) { setDanhSach(ds); setLoi('') } })
      .catch(error => { if (!controller.signal.aborted) setLoi(error.message) })
    return () => controller.abort()
  }, [token, lanTai, phien])

  if (dangXem) return <ChiTietDeXuat key={dangXem.cuocHopId} cuocHopId={dangXem.cuocHopId}
    token={token} nguoiDung={nguoiDung} tabBanDau="ke-hoach"
    onQuayLai={() => { setDangXem(null); setLanTai(lan => lan + 1) }} />

  return <section data-giao-dien={import.meta.env.DEV ? 'pages/phe-duyet/HoSoDeNghiHuyChoDuyet.jsx' : undefined} className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-lg font-semibold">Đề nghị hủy cần xử lý</h2>
      <button type="button" className={LOP_NUT_PHU} onClick={() => setLanTai(lan => lan + 1)}>Tải lại</button>
    </div>
    {loi ? <p role="alert" className="text-red-800">{loi}</p> : !danhSach
      ? <p role="status">Đang tải…</p> : !danhSach.length
        ? <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">Không có đề nghị hủy chờ bạn xử lý.</p>
        : danhSach.map(muc => <article key={muc.deNghi.deNghiId} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">{muc.tieuDe}</h3>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">Chờ quyết định hủy</span>
          </div>
          <p className="text-xs text-slate-600">{muc.deNghi.nguoiDeNghi}</p>
          <p className="whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 text-sm">{muc.deNghi.lyDo}</p>
          <button type="button" className={LOP_NUT_CHINH} onClick={() => setDangXem(muc)}>Mở hồ sơ để xử lý</button>
        </article>)}
  </section>
}
