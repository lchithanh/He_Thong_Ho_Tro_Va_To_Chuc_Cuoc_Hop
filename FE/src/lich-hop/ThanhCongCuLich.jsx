import { LOP_NUT } from './dinhDangLich.js'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import ChevronLeft from 'lucide-react/dist/esm/icons/chevron-left.mjs'
import ChevronRight from 'lucide-react/dist/esm/icons/chevron-right.mjs'
import { congNgay } from './lichHopHienThi.js'

export function ThanhCongCuLich({
  chonNgay,
  cheDo,
  chuyenKhoang,
  nhanKhoangLich,
  moLichTrongNgay,
  setMoLichTrongNgay,
  boCuc,
  setBoCuc,
  setCheDo,
  ngayChon,
}) {
  return (
    <div className="em-calendar-toolbar">
      <div className="em-calendar-nav">
        <button
          type="button"
          onClick={() => chonNgay(new Date())}
          className={LOP_NUT + ' em-cal-button px-3'}
        >
          Hôm nay
        </button>
        <button
          type="button"
          aria-label={
            cheDo === 'thang' ? 'Tháng trước' : cheDo === 'ngay' ? 'Ngày trước' : 'Tuần trước'
          }
          onClick={() => chuyenKhoang(-1)}
          className={LOP_NUT + ' w-8'}
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          aria-label={cheDo === 'thang' ? 'Tháng sau' : cheDo === 'ngay' ? 'Ngày sau' : 'Tuần sau'}
          onClick={() => chuyenKhoang(1)}
          className={LOP_NUT + ' w-8'}
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <h2 className="em-calendar-range capitalize" aria-live="polite">
        {nhanKhoangLich}
      </h2>
      <div className="em-calendar-modes">
        <button
          type="button"
          aria-expanded={moLichTrongNgay}
          aria-controls={moLichTrongNgay ? 'em-calendar-day-panel' : undefined}
          onClick={() => setMoLichTrongNgay((v) => !v)}
          className={LOP_NUT + ' em-cal-button gap-1 px-2'}
        >
          <CalendarDays size={15} aria-hidden="true" /> Lịch trong ngày
        </button>
        <select
          aria-label="Bố cục lịch"
          value={boCuc}
          onChange={(event) => setBoCuc(event.target.value)}
          className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700"
        >
          <option value="ngang" disabled={cheDo === 'thang'}>
            Trục giờ ngang
          </option>
          <option value="cot-ngay">{cheDo === 'thang' ? 'Lưới tháng' : 'Cột ngày'}</option>
          <option value="danh-sach">Danh sách</option>
        </select>
        <select
          aria-label="Chế độ lịch"
          value={cheDo}
          onChange={(event) => {
            const cd = event.target.value
            setCheDo(cd)
            if (cd === 'thang' && boCuc === 'ngang') setBoCuc('cot-ngay')
            if (cd === 'tuan-lam-viec' && ngayChon.getDay() === 0) chonNgay(congNgay(ngayChon, -1))
          }}
          className="h-9 max-w-full rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700 focus-visible:outline-blue-600"
        >
          <option value="tuan-lam-viec">Thứ Hai – Thứ Bảy</option>
          <option value="ca-tuan">Cả tuần</option>
          <option value="ngay">Ngày</option>
          <option value="thang">Tháng</option>
        </select>
      </div>
    </div>
  )
}
