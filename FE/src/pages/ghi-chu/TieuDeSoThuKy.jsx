import { buttons } from '../../features/ghi-chu/styles.js'
import NotebookPen from 'lucide-react/dist/esm/icons/notebook-pen.mjs'
import FileText from 'lucide-react/dist/esm/icons/file-text.mjs'
import Maximize from 'lucide-react/dist/esm/icons/maximize.mjs'
import Minimize from 'lucide-react/dist/esm/icons/minimize.mjs'
import Users from 'lucide-react/dist/esm/icons/users.mjs'

export function TieuDeSoThuKy({
  hop,
  danhSach,
  anThanhVien,
  setAnThanhVien,
  congCuHienTai,
  setMucCongCu,
  xemTruoc,
  congCuDuocMo,
  moBieuQuyet,
  tapTrung,
  setTapTrung,
  focusNhap,
  toi,
  setToi,
}) {
  return (
    <header className="flex shrink-0 flex-wrap items-center gap-2 border-b border-slate-200 px-3 py-2 phong-toi:border-phong-vien sm:px-4">
      <NotebookPen
        size={21}
        className="text-teal-700 phong-toi:text-phong-xanh"
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        <h3 className="font-bold">Ghi chú cuộc họp</h3>
        <p className="truncate text-xs text-slate-500 phong-toi:text-phong-chu-phu">
          {hop?.tieuDe || 'Nhật ký cuộc họp'} · {danhSach?.length ?? '—'} ghi chú
        </p>
      </div>
      <button
        type="button"
        className={buttons.secondary + ' !min-h-9 !px-2.5'}
        aria-expanded={!anThanhVien}
        onClick={() => setAnThanhVien((v) => !v)}
      >
        <Users size={16} />
        {anThanhVien ? 'Hiện thành viên' : 'Ẩn thành viên'}
      </button>
      <button
        type="button"
        className="so-tay-ai-button"
        aria-pressed={congCuHienTai === 'ai'}
        onClick={() => setMucCongCu((v) => (v === 'ai' ? '' : 'ai'))}
      >
        ✦ Gemini AI
      </button>
      <button
        type="button"
        className={buttons.secondary + ' !min-h-9 !px-2.5'}
        aria-expanded={xemTruoc}
        onClick={() => setMucCongCu((v) => (v === 'bien-ban' ? '' : 'bien-ban'))}
      >
        <FileText size={16} />
        <span className="hidden sm:inline">{xemTruoc ? 'Ẩn tổng hợp' : 'Xem tổng hợp'}</span>
        <span className="sr-only sm:hidden">Xem tổng hợp nội dung</span>
      </button>
      {congCuDuocMo.length > 0 && (
        <button
          type="button"
          className={buttons.secondary + ' !min-h-9 !px-2.5'}
          aria-expanded={moBieuQuyet}
          onClick={() => setMucCongCu(moBieuQuyet ? '' : congCuDuocMo[0])}
        >
          {congCuDuocMo.length === 2
            ? 'Biểu quyết & bầu chọn'
            : congCuDuocMo[0] === 'bieu-quyet'
              ? 'Biểu quyết'
              : 'Bầu chọn'}
        </button>
      )}
      <button
        type="button"
        className={buttons.secondary + ' !min-h-9 !px-2.5'}
        aria-pressed={tapTrung}
        onClick={() => {
          setTapTrung((v) => !v)
          focusNhap()
        }}
      >
        {tapTrung ? <Minimize size={16} /> : <Maximize size={16} />}
        <span>{tapTrung ? 'Thoát tập trung' : 'Tập trung'}</span>
      </button>
      <button
        type="button"
        className={buttons.secondary + ' !min-h-9 !px-2.5'}
        aria-label="Đổi giao diện sáng tối"
        aria-pressed={toi}
        onClick={() => setToi((v) => !v)}
      >
        {toi ? '☀ Sáng' : '☾ Tối'}
      </button>
    </header>
  )
}
