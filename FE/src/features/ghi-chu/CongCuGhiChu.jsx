import { buttons } from './styles.js'
import { MucPhongDaMo } from '../../components/MucPhongDaMo.jsx'

const TEN = {
  'thong-tin': 'Thông tin',
  'bieu-quyet': 'Biểu quyết',
  'bau-chon': 'Bầu chọn',
  'nghi-quyet': 'Nghị quyết',
  'bien-ban': 'Tổng hợp',
  'ai': 'Trợ lý AI',
}

export default function CongCuGhiChu({
  muc,
  mucDuocMo,
  onChon,
  onDong,
  congCu,
  duThao,
  onMoTrang,
}) {
  return (
    <aside
      aria-label="Công cụ cuộc họp bên cạnh ghi chú"
      className="so-tay-ket-qua flex min-h-0 min-w-0 flex-col border border-slate-200 phong-toi:border-phong-vien bg-white phong-toi:bg-phong-mat"
    >
      <header className="shrink-0 border-b border-slate-200 phong-toi:border-phong-vien bg-white phong-toi:bg-phong-mat p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">
            {muc === 'ai'
              ? 'Trợ lý Gemini'
              : muc === 'bien-ban'
                ? 'Tổng hợp ghi chú'
                : 'Công cụ cuộc họp'}
          </h3>
          <div className="flex gap-1">
            {['bieu-quyet', 'bau-chon', 'nghi-quyet'].includes(muc) && onMoTrang && (
              <button
                type="button"
                className={buttons.secondary + ' !min-h-8 !py-1 !text-xs'}
                onClick={() => onMoTrang(muc)}
              >
                Mở toàn trang
              </button>
            )}
            <button
              type="button"
              aria-label="Thu gọn công cụ"
              className={buttons.secondary + ' !min-h-8 !py-1 !text-xs'}
              onClick={onDong}
            >
              Thu gọn
            </button>
          </div>
        </div>
        <div
          role="group"
          aria-label="Chọn công cụ cuộc họp"
          className="so-tay-cong-cu-tabs mt-2 flex border-b border-slate-200 phong-toi:border-phong-vien"
        >
          {mucDuocMo.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === muc}
              onClick={() => onChon(id)}
              className={
                'min-h-10 flex-1 border-b-2 px-1 text-sm font-semibold transition-colors ' +
                (id === muc
                  ? 'border-teal-600 text-teal-700 phong-toi:text-phong-xanh'
                  : 'border-transparent text-slate-500 phong-toi:text-phong-chu-phu hover:bg-slate-50')
              }
            >
              {TEN[id]}
            </button>
          ))}
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-auto overscroll-contain p-2 sm:p-3 [scrollbar-gutter:stable]">
        {mucDuocMo
          .filter((id) => id !== 'ai')
          .map((id) => (
            <MucPhongDaMo key={id} id={'so-tay-' + id} kichHoat={id === muc}>
              {id === 'bien-ban' ? duThao : congCu[id]}
            </MucPhongDaMo>
          ))}
        {muc === 'ai' && congCu.ai}
      </div>
    </aside>
  )
}
