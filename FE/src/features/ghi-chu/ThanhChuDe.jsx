import { useState } from 'react'
import { buttons, field } from './styles.js'

export default function ThanhChuDe({ chuDe, cacChuDe, onChange, onDaChon, disabled }) {
  const [tuNhap, setTuNhap] = useState(false)
  const index = cacChuDe.indexOf(chuDe)
  function chon(t) {
    setTuNhap(false)
    onChange(t)
    onDaChon?.()
  }
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 p-2.5 phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi sm:px-4">
      <button
        type="button"
        className={buttons.secondary + ' !min-h-9 !px-2.5'}
        aria-label="Chủ đề trước"
        disabled={disabled || index <= 0}
        onClick={() => chon(cacChuDe[index - 1])}
      >
        ‹
      </button>
      <div className="min-w-0 flex-1">
        <label className="block text-xs font-semibold text-teal-800 phong-toi:text-phong-xanh">
          Chủ đề{' '}
          {index >= 0 && (
            <span>
              · {index + 1}/{cacChuDe.length}
            </span>
          )}
        </label>
        {tuNhap || (chuDe && index < 0) ? (
          <input
            aria-label="Chủ đề tự nhập"
            className={field + ' !min-h-8 !py-1'}
            value={chuDe}
            maxLength={255}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Nhập chủ đề (tùy chọn)"
          />
        ) : (
          <select
            aria-label="Chọn chủ đề"
            className={field + ' !min-h-8 !py-1'}
            value={chuDe}
            disabled={disabled}
            onChange={(e) => chon(e.target.value)}
          >
            <option value="">Chưa phân chủ đề</option>
            {cacChuDe.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        )}
      </div>
      <button
        type="button"
        className={buttons.secondary + ' !min-h-9 !px-2.5'}
        aria-label="Chủ đề sau"
        disabled={disabled || index >= cacChuDe.length - 1}
        onClick={() => chon(cacChuDe[index + 1])}
      >
        ›
      </button>
      <button
        type="button"
        className="text-xs font-semibold text-teal-700 phong-toi:text-phong-xanh"
        disabled={disabled}
        onClick={() => {
          if (tuNhap || (chuDe && index < 0)) {
            setTuNhap(false)
            onChange('')
          } else setTuNhap(true)
        }}
      >
        {tuNhap || (chuDe && index < 0) ? 'Chọn danh sách' : '+ Chủ đề'}
      </button>
    </div>
  )
}
