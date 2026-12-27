import { THU_NGAN, NGAY_THANG } from './dinhDangLich.js'
import { GIO_PHUT, THANG_NAM } from './dinhDangLich.js'
import { LOP_NUT } from './dinhDangLich.js'
import { ChonNgay } from './ChonNgay.jsx'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import Plus from 'lucide-react/dist/esm/icons/plus.mjs'
import { trangThaiLich, canhBaoPhongLich } from './lichHopHienThi.js'

export function ThanhBenLich({
  moLichNho,
  setMoLichNho,
  onMoDeXuat,
  ngayChon,
  chonNgay,
  cheDo,
  setCheDo,
  laHomNay,
  bayGio,
  loiTai,
  danhSach,
  lichNgayChon,
  coBoLoc,
  lichDangXemId,
  moLich,
}) {
  return (
    <aside
      id="em-calendar-day-panel"
      aria-label="Lịch trong ngày"
      className="min-w-0 border-b border-slate-200 px-4 py-3"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          aria-expanded={moLichNho}
          onClick={() => setMoLichNho(!moLichNho)}
          className={LOP_NUT + ' gap-2 px-2'}
        >
          <CalendarDays size={16} aria-hidden="true" /> Chọn ngày
        </button>
        {onMoDeXuat && (
          <button
            type="button"
            aria-label="Đề xuất lịch họp"
            onClick={() => onMoDeXuat(ngayChon, 8)}
            className="grid size-8 place-items-center rounded-lg bg-blue-600 text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            <Plus size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      {moLichNho && (
        <ChonNgay
          ngayChon={ngayChon}
          onChonNgay={(ngay) => {
            chonNgay(ngay)
            if (cheDo === 'tuan-lam-viec' && ngay.getDay() === 0) setCheDo('ngay')
            setMoLichNho(false)
          }}
        />
      )}
      <div className="mt-4 text-center xl:mt-6">
        <h2 className="text-sm font-semibold capitalize text-slate-900">
          {THANG_NAM.format(ngayChon)}
        </h2>
        <p className="mt-1 text-sm font-medium text-blue-700" aria-live="polite">
          {laHomNay ? 'Hôm nay, ' : ''}
          {THU_NGAN.format(ngayChon)} {NGAY_THANG.format(ngayChon)}
        </p>
      </div>
      {laHomNay && (
        <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-emerald-700">
          <span>{GIO_PHUT.format(bayGio)}</span>
          <span className="h-0.5 flex-1 rounded-full bg-emerald-500" aria-hidden="true" />
        </div>
      )}
      <div className="mt-4 max-h-48 overflow-auto xl:max-h-[350px]">
        {loiTai ? (
          <p role="alert" className="text-sm text-red-800">
            {loiTai}
          </p>
        ) : danhSach === null ? (
          <p role="status" className="text-sm text-slate-600">
            Đang tải lịch…
          </p>
        ) : (
          !lichNgayChon.length && (
            <p className="py-2 text-sm text-slate-500">
              {coBoLoc ? 'Không có lịch khớp trong ngày.' : 'Ngày này chưa có lịch họp.'}
            </p>
          )
        )}
        <ul className="space-y-1.5">
          {lichNgayChon.map((lich) => (
            <li key={lich.lichHopId}>
              <button
                type="button"
                aria-pressed={lich.lichHopId === lichDangXemId}
                onClick={() => moLich(ngayChon, lich.lichHopId)}
                className="block w-full rounded-lg bg-slate-50 px-2.5 py-2 text-left text-xs hover:bg-blue-50 aria-pressed:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <span className="block text-slate-600">
                  {lich.thoiGianBatDau.slice(11, 16)} – {lich.thoiGianKetThuc.slice(11, 16)}
                </span>
                <span className="mt-0.5 block break-words font-semibold text-slate-900">
                  {lich.tieuDeCuocHop || 'Lịch #' + lich.lichHopId}
                </span>
                <span className="mt-0.5 block text-slate-600">
                  {[lich.tenPhongHop, canhBaoPhongLich(lich)].filter(Boolean).join(' · ') ||
                    trangThaiLich(lich).ten}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}
