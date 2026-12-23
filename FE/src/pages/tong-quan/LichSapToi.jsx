import { useMemo } from 'react'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'

export default function LichSapToi({ duLieu, onXemLich }) {
  const { loi, hienTai } = duLieu
  const lich = useMemo(() => {
    return duLieu.lich?.filter(m => m.trangThai === 'DA_XAC_NHAN' && Date.parse(m.thoiGianBatDau) >= hienTai)
      .sort((a, b) => Date.parse(a.thoiGianBatDau) - Date.parse(b.thoiGianBatDau)).slice(0, 3)
  }, [duLieu.lich, hienTai])

  return (
    <section data-giao-dien={import.meta.env.DEV ? 'pages/tong-quan/LichSapToi.jsx' : undefined} className="em-dashboard-card">
      <div className="em-dashboard-card-head">
        <h2>Lịch họp sắp tới</h2>
        <button type="button" className="em-dashboard-link" onClick={onXemLich}>Mở lịch họp</button>
      </div>
      {loi ? <p role="alert" className="em-dashboard-empty">{loi}</p>
        : !lich ? <p role="status" className="em-dashboard-empty">Đang tải lịch họp…</p>
        : lich.length === 0 ? <p className="em-dashboard-empty">Chưa có lịch họp sắp tới.</p>
        : <ul className="divide-y divide-slate-100 px-4">
          {lich.map((muc) => (
            <li key={muc.lichHopId} className="flex items-start gap-3 py-3">
              <span className="em-dashboard-icon bg-violet-50 text-violet-700">
                <CalendarDays size={17} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="wrap-anywhere font-semibold">{muc.tieuDeCuocHop}</p>
                <p className="mt-1 text-sm text-slate-600">
                  {dinhDangNgayGio(muc.thoiGianBatDau)}{muc.tenPhongHop && ` · ${muc.tenPhongHop}`}
                </p>
              </div>
            </li>
          ))}
        </ul>}
    </section>
  )
}
