import { useEffect, useId, useMemo, useState } from 'react'
import {
  khopTuKhoa,
  LOP_MAU_NHAN,
  LOP_NHAN_THE,
  LOP_TRUONG,
} from '../../components/giaoDienPhongHop.js'

const GIOI_HAN_HIEN_THI = 30

export default function ComboboxDeXuat({
  nhan,
  danhSach,
  daChon,
  onChon,
  onBo,
  goiY = 'Tìm theo tên hoặc phòng ban…',
  macDinh,
  mau,
  disabled = false,
}) {
  const id = useId()
  const [tuKhoa, setTuKhoa] = useState('')
  const [mo, setMo] = useState(false)
  const [viTri, setViTri] = useState(-1)
  const daChonIds = useMemo(() => new Set(daChon.map((muc) => muc.id)), [daChon])
  const ketQua = danhSach.filter(
    (muc) =>
      !daChonIds.has(muc.id) && khopTuKhoa([muc.ten, muc.moTa].filter(Boolean).join(' '), tuKhoa),
  )
  const hienThi = ketQua.slice(0, GIOI_HAN_HIEN_THI)
  const dangTro = mo ? hienThi[viTri] : null

  useEffect(() => {
    if (dangTro)
      document.getElementById(`${id}-${dangTro.id}`)?.scrollIntoView?.({ block: 'nearest' })
  }, [id, dangTro])

  function dong() {
    setMo(false)
    setViTri(-1)
  }

  function chon(muc) {
    onChon(muc)
    setTuKhoa('')
    dong()
  }

  function xuLyPhim(event) {
    if (event.key === 'Escape' && mo) {
      event.preventDefault()
      dong()
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setMo(true)
      if (!hienThi.length) return
      const cuoi = hienThi.length - 1
      setViTri((cu) =>
        event.key === 'ArrowDown' ? Math.min(cu + 1, cuoi) : cu <= 0 ? cuoi : cu - 1,
      )
    } else if (event.key === 'Enter' && mo) {
      event.preventDefault()
      if (dangTro) chon(dangTro)
    }
  }

  return (
    <div className="min-w-0 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={id}
          className={mau ? LOP_NHAN_THE + ' ' + LOP_MAU_NHAN[mau] : 'block text-sm font-semibold'}
        >
          {nhan}
        </label>
        {mau && (
          <span className="text-xs text-slate-600 phong-toi:text-phong-chu-phu">
            Đã chọn {daChon.length}
          </span>
        )}
      </div>
      <div
        className="relative"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) dong()
        }}
      >
        <input
          id={id}
          value={tuKhoa}
          disabled={disabled}
          autoComplete="off"
          placeholder={goiY}
          className={LOP_TRUONG}
          role="combobox"
          aria-autocomplete="list"
          aria-controls={`${id}-ds`}
          aria-expanded={mo && !disabled}
          aria-activedescendant={dangTro && !disabled ? `${id}-${dangTro.id}` : undefined}
          onFocus={() => setMo(true)}
          onClick={() => setMo(true)}
          onKeyDown={xuLyPhim}
          onChange={(event) => {
            setTuKhoa(event.target.value)
            setViTri(-1)
            setMo(true)
          }}
        />
        {mo && !disabled && (
          <div className="absolute z-20 mt-1 w-full rounded-xl border border-slate-200 bg-white p-1 shadow-lg phong-toi:border-phong-vien phong-toi:bg-phong-mat">
            <ul
              id={`${id}-ds`}
              role="listbox"
              aria-label={nhan}
              className="max-h-64 overflow-y-auto"
            >
              {hienThi.map((muc, i) => (
                <li
                  key={muc.id}
                  id={`${id}-${muc.id}`}
                  role="option"
                  aria-selected={i === viTri}
                  className={`cursor-pointer rounded-lg px-3 py-2 text-sm ${
                    i === viTri
                      ? 'bg-blue-100 text-blue-950 phong-toi:bg-phong-nhan-xanh phong-toi:text-phong-xanh'
                      : 'hover:bg-slate-100 phong-toi:hover:bg-phong-mat-noi'
                  }`}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => chon(muc)}
                >
                  <span className="block font-medium">{muc.ten}</span>
                  {muc.moTa && (
                    <span className="block text-xs text-slate-600 phong-toi:text-phong-chu-phu">
                      {muc.moTa}
                    </span>
                  )}
                </li>
              ))}
            </ul>
            {!hienThi.length && (
              <p className="px-3 py-2 text-sm" role="status">
                Không có kết quả phù hợp.
              </p>
            )}
            {ketQua.length > GIOI_HAN_HIEN_THI && (
              <p className="border-t px-3 py-2 text-xs text-slate-600 phong-toi:text-phong-chu-phu">
                Hiển thị {GIOI_HAN_HIEN_THI}/{ketQua.length}. Nhập tên để thu hẹp kết quả.
              </p>
            )}
          </div>
        )}
      </div>
      {daChon.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label={`${nhan} đã chọn`}>
          {daChon.map((muc) => (
            <li
              key={muc.id}
              className="flex max-w-full items-center gap-1 rounded-lg bg-slate-100 py-1 pr-1 pl-2.5 text-sm phong-toi:bg-phong-mat-noi"
            >
              <span className="min-w-0 wrap-anywhere">
                {muc.ten}
                {mau && muc.moTa && (
                  <small className="block text-slate-600 phong-toi:text-phong-chu-phu">
                    {muc.moTa}
                  </small>
                )}
              </span>
              <button
                type="button"
                onClick={() => onBo(muc.id)}
                disabled={disabled}
                className="grid size-6 shrink-0 place-items-center rounded hover:bg-slate-200 phong-toi:hover:bg-phong-nhan-xanh"
                aria-label={`Bỏ ${muc.ten} khỏi ${nhan.toLowerCase()}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      {daChon.length === 0 && macDinh && (
        <p className="text-xs text-slate-600 phong-toi:text-phong-chu-phu">{macDinh}</p>
      )}
    </div>
  )
}
