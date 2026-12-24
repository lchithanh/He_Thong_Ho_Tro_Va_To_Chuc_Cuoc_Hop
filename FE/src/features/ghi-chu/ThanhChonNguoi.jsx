import { field } from './styles.js'

export default function ThanhChonNguoi({ thanhVien, nguoi, onChange, disabled, chot }) {
  const nhanh = thanhVien.slice(0, 9)
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 phong-toi:text-phong-chu-phu">
        <span className="min-w-0 break-words">
          Đang ghi:{' '}
          <strong className="text-slate-700 phong-toi:text-phong-chu">
            {nguoi || 'Không chỉ định'}
          </strong>
          {chot && ' · Chủ trì chốt'}
        </span>
      </div>
      <div
        className="flex gap-1.5 overflow-x-auto pb-1"
        role="group"
        aria-label="Chọn nhanh người phát biểu"
      >
        {nhanh.map((m, i) => (
          <button
            key={m.nguoiDungId ?? m.hoTen}
            type="button"
            title={m.hoTen + ' · Alt + ' + (i + 1)}
            aria-label={m.hoTen}
            aria-pressed={nguoi === m.hoTen}
            disabled={disabled || chot}
            className={
              'max-w-40 shrink-0 rounded-full border px-2.5 py-1.5 text-xs font-semibold disabled:opacity-60 ' +
              (nguoi === m.hoTen
                ? 'border-teal-600 bg-teal-50 text-teal-800 phong-toi:bg-phong-nhan-luc phong-toi:text-phong-luc'
                : 'border-slate-200 bg-white text-slate-700 phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi phong-toi:text-phong-chu')
            }
            onClick={() => onChange(m.hoTen)}
          >
            <span className="mr-1 opacity-70">{i + 1}.</span>
            {m.hoTen.split(/\s+/).slice(-2).join(' ')}
            {m.vaiTroTaiCuocHop === 'CHU_TRI' ? ' · CT' : ''}
          </button>
        ))}
      </div>
      <select
        className={field + ' !min-h-8 !py-1'}
        aria-label="Chọn người phát biểu từ toàn bộ danh sách"
        disabled={disabled || chot}
        value={nguoi}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Không chỉ định người phát biểu</option>
        {nguoi && !thanhVien.some((m) => m.hoTen === nguoi) && (
          <option value={nguoi}>{nguoi}</option>
        )}
        {thanhVien.map((m) => (
          <option key={m.nguoiDungId ?? m.hoTen} value={m.hoTen}>
            {m.hoTen}
            {m.vaiTroTaiCuocHop === 'CHU_TRI' ? ' · Chủ trì' : ''}
            {m.trangThaiThamDu === 'CO_MAT' && !m.thoiGianRoiCuocHop ? ' · Có mặt' : ''}
          </option>
        ))}
      </select>
    </div>
  )
}
