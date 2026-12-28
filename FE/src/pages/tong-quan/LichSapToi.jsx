import { useMemo } from 'react'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'

export default function LichSapToi({ duLieu, onXemLich }) {
  const { loi, hienTai } = duLieu
  const lich = useMemo(() => {
    if (!duLieu.lich) return null
    const sapToi = []
    for (const muc of duLieu.lich) {
      if (muc.trangThai === 'DA_XAC_NHAN' && Date.parse(muc.thoiGianBatDau) >= hienTai)
        sapToi.push(muc)
    }
    sapToi.sort((a, b) => Date.parse(a.thoiGianBatDau) - Date.parse(b.thoiGianBatDau))
    return sapToi.slice(0, 3)
  }, [duLieu.lich, hienTai])

  return (
    <section className="em-dashboard-card">
      <div className="em-dashboard-card-head flex min-h-[54px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-[15px] py-[11px]">
        <h2>Lịch họp sắp tới</h2>
        <button type="button" className="em-dashboard-link" onClick={onXemLich}>
          Mở lịch họp
        </button>
      </div>
      {loi ? (
        <p role="alert" className="em-dashboard-empty px-[15px] pt-1.5 pb-[17px] text-[#526581]">
          {loi}
        </p>
      ) : !lich ? (
        <p role="status" className="em-dashboard-empty px-[15px] pt-1.5 pb-[17px] text-[#526581]">
          Đang tải lịch họp…
        </p>
      ) : lich.length === 0 ? (
        <p className="em-dashboard-empty px-[15px] pt-1.5 pb-[17px] text-[#526581]">
          Chưa có lịch họp sắp tới.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 px-4">
          {lich.map((muc) => (
            <li key={muc.lichHopId} className="flex items-start gap-3 py-3">
              <span className="em-dashboard-icon bg-violet-50 text-violet-700">
                <CalendarDays size={17} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="wrap-anywhere font-semibold">{muc.tieuDeCuocHop}</p>
                <p className="mt-1 text-sm text-slate-600">
                  {dinhDangNgayGio(muc.thoiGianBatDau)}
                  {muc.tenPhongHop && ` · ${muc.tenPhongHop}`}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
