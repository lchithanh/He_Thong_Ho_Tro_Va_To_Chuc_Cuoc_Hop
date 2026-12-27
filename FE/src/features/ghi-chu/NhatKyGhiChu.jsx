import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { NoiDungSoanThao } from '../../components/SoanThaoVanBan.jsx'
import { buttons, field } from './styles.js'
import { dongNhatKy, phimGhi } from './soTay.js'
import { chuanHoaTimKiem } from '../../lich-hop/lichHopHienThi.js'

export default function NhatKyGhiChu({
  danhSach,
  kichHoat,
  dangXuLy,
  banXoa,
  onSua,
  onXoa,
  onHoanTac,
  cuonLan,
  thanhVien = [],
  onTaiLai,
  onTrangThaiSua,
}) {
  const khung = useRef(null)
  const ganCuoi = useRef(true)
  const [sua, setSua] = useState(null)
  const [noiDung, setNoiDung] = useState(null)
  const [hienCuoi, setHienCuoi] = useState(false)
  const [tuKhoa, setTuKhoa] = useState('')
  const [nguoiLoc, setNguoiLoc] = useState('')
  const [loai, setLoai] = useState('tat-ca')
  const dangSua = sua !== null
  useEffect(() => onTrangThaiSua?.(dangSua), [dangSua, onTrangThaiSua])
  const tatCa = dongNhatKy(danhSach ?? [])
  const ten = [...new Set(tatCa.map((n) => n.nguoiPhatBieu).filter(Boolean))]
  const loc = ten.includes(nguoiLoc) ? nguoiLoc : ''
  const dong = tatCa
    .filter(
      (n) =>
        (!loc || n.nguoiPhatBieu === loc) &&
        (loai === 'tat-ca' || (loai === 'chot' ? n.noiDungChot?.trim() : n.yKienChinh?.trim())) &&
        chuanHoaTimKiem(
          [n.nguoiPhatBieu, n.chuDe, n.yKienChinh, n.noiDungChot].filter(Boolean).join(' '),
        ).includes(chuanHoaTimKiem(tuKhoa)),
    )
    .map((n, i, ds) => {
      const gianDoan = i === 0 || ds[i - 1].thuTu !== n.thuTu - 1
      return gianDoan ? { ...n, doiChuDe: true, hienNguoi: true } : n
    })
  const refCuon = useRef(cuonLan)

  function cuonCuoi() {
    if (!khung.current) return
    khung.current.scrollTop = khung.current.scrollHeight
    ganCuoi.current = true
    setHienCuoi(false)
  }
  useLayoutEffect(() => {
    const moi = cuonLan !== refCuon.current
    refCuon.current = cuonLan
    if (kichHoat && (ganCuoi.current || moi) && !dangSua) cuonCuoi()
  }, [danhSach, kichHoat, dangSua, cuonLan])

  function batDauSua(n) {
    if (dangSua && sua.ghiChuId !== n.ghiChuId && !window.confirm('Bỏ chỉnh sửa chưa lưu?')) return
    setSua(n)
    setNoiDung({
      chuDe: n.chuDe ?? '',
      nguoiPhatBieu: n.nguoiPhatBieu ?? '',
      yKienChinh: n.yKienChinh ?? '',
      noiDungChot: n.noiDungChot ?? '',
      phienBan: n.phienBan,
    })
  }
  async function luuSua() {
    if (!noiDung || !(noiDung.yKienChinh.trim() || noiDung.noiDungChot.trim())) return
    if (await onSua(sua.ghiChuId, noiDung)) {
      setSua(null)
      setNoiDung(null)
    }
  }
  const huy = () => {
    setSua(null)
    setNoiDung(null)
  }
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-1 px-3 pt-2 text-xs">
        {[
          ['tat-ca', 'Tất cả'],
          ['y-kien', 'Ý kiến'],
          ['chot', 'Chủ trì chốt'],
        ].map(([id, ten]) => (
          <button
            type="button"
            key={id}
            aria-pressed={loai === id}
            onClick={() => setLoai(id)}
            className={
              'border px-2 py-1 ' +
              (loai === id
                ? 'border-teal-600 text-teal-700 phong-toi:text-phong-xanh'
                : 'border-slate-200 phong-toi:border-phong-vien')
            }
          >
            {ten}
          </button>
        ))}
        <select
          aria-label="Lọc người phát biểu"
          className="max-w-48 rounded border px-2 py-1"
          value={loc}
          onChange={(e) => setNguoiLoc(e.target.value)}
        >
          <option value="">Tất cả người phát biểu</option>
          {ten.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        {onTaiLai && (
          <button
            type="button"
            onClick={onTaiLai}
            disabled={dangXuLy}
            className="ml-auto px-2 py-1 text-teal-700 phong-toi:text-phong-xanh"
          >
            Tải lại
          </button>
        )}
      </div>
      <div className="shrink-0 flex items-center gap-2 px-3 py-2 text-xs">
        <input
          type="search"
          aria-label="Tìm ghi chú"
          className={field + ' !min-h-8 !py-1 flex-1'}
          value={tuKhoa}
          onChange={(e) => setTuKhoa(e.target.value)}
          placeholder="Tìm theo tên, nội dung, chủ đề…"
        />
        {(tuKhoa || loc || loai !== 'tat-ca') && (
          <>
            <span role="status" className="shrink-0 text-slate-500 phong-toi:text-phong-chu-phu">
              {dong.length}/{tatCa.length}
            </span>
            <button
              type="button"
              className={buttons.secondary + ' !min-h-8 !px-2'}
              onClick={() => {
                setTuKhoa('')
                setNguoiLoc('')
                setLoai('tat-ca')
              }}
            >
              Xóa lọc
            </button>
          </>
        )}
      </div>
      <div
        ref={khung}
        onScroll={(e) => {
          const el = e.currentTarget
          ganCuoi.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80
          setHienCuoi(!ganCuoi.current)
        }}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-1 sm:px-4 [scrollbar-gutter:stable]"
        aria-label="Nhật ký ghi chú"
      >
        {danhSach?.length === 0 && (
          <div className="py-12 text-center text-sm text-slate-500 phong-toi:text-phong-chu-phu">
            Chưa có ghi chú. Gõ nội dung ở ô nhập và nhấn Enter để bắt đầu.
          </div>
        )}
        {tatCa.length > 0 && dong.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500 phong-toi:text-phong-chu-phu">
            Không tìm thấy ghi chú phù hợp.
          </p>
        )}
        {dong.map((n) => (
          <div key={n.ghiChuId}>
            {n.doiChuDe && (
              <div className="my-2 flex items-center gap-3 text-xs font-semibold text-slate-500 phong-toi:text-phong-chu-phu">
                <span className="h-px flex-1 bg-slate-200 phong-toi:bg-phong-vien" />
                <span className="max-w-[80%] break-words px-1 py-1 text-center phong-toi:bg-phong-mat-noi">
                  {n.chuDe || 'Nội dung chung'}
                </span>
                <span className="h-px flex-1 bg-slate-200 phong-toi:bg-phong-vien" />
              </div>
            )}
            <article
              className={
                'em-note-entry group grid grid-cols-[2rem_2rem_minmax(0,1fr)] items-start gap-2 border-b border-slate-100 phong-toi:border-phong-vien px-1 py-1.5 sm:gap-2 ' +
                (banXoa?.ghiChuId === n.ghiChuId
                  ? 'opacity-60 bg-slate-100 phong-toi:bg-phong-mat-noi'
                  : '')
              }
            >
              <span
                title="Thứ tự ghi chú"
                className="pt-1 text-xs tabular-nums text-slate-500 phong-toi:text-phong-chu-phu"
              >
                #{n.thuTu}
              </span>
              {n.hienNguoi ? (
                <span
                  aria-hidden="true"
                  className={
                    'flex size-8 items-center justify-center rounded-full text-xs font-bold ' +
                    (n.noiDungChot
                      ? 'bg-emerald-100 text-emerald-800 phong-toi:bg-phong-nhan-luc phong-toi:text-phong-luc'
                      : 'bg-blue-100 text-blue-800 phong-toi:bg-phong-nhan-xanh phong-toi:text-phong-xanh')
                  }
                >
                  {n.nguoiPhatBieu
                    ?.trim()
                    .split(/\s+/)
                    .slice(-2)
                    .map((s) => s[0])
                    .join('')
                    .toUpperCase() || '—'}
                </span>
              ) : (
                <span />
              )}
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  {n.hienNguoi && (
                    <strong className="min-w-0 break-words text-sm">
                      {n.nguoiPhatBieu || 'Không chỉ định'}
                    </strong>
                  )}
                  <div className="ml-auto flex flex-wrap items-center gap-3 text-xs font-semibold">
                    <span
                      title={`Mã ghi chú ${n.ghiChuId}`}
                      className="font-normal text-slate-500 phong-toi:text-phong-chu-phu"
                    >
                      v{n.phienBan ?? 1}
                    </span>
                    {banXoa?.ghiChuId === n.ghiChuId ? (
                      <button
                        type="button"
                        onClick={onHoanTac}
                        className="text-teal-700 phong-toi:text-phong-xanh"
                      >
                        Hoàn tác
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          aria-label={'Sửa ghi chú ' + n.thuTu}
                          disabled={dangXuLy || !!banXoa}
                          className="text-teal-700 phong-toi:text-phong-xanh disabled:opacity-50"
                          onClick={() => batDauSua(n)}
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          aria-label={'Xóa ghi chú ' + n.thuTu}
                          disabled={dangXuLy || !!banXoa || dangSua}
                          className="text-rose-700 phong-toi:text-phong-do disabled:opacity-50"
                          onClick={() => onXoa(n)}
                        >
                          Xóa
                        </button>
                      </>
                    )}
                  </div>
                </div>
                {!!n.nguonAi?.length && (
                  <details className="text-xs text-teal-700 phong-toi:text-phong-xanh">
                    <summary className="cursor-pointer">
                      ✦ Nguồn hỗ trợ AI ({n.nguonAi.length})
                    </summary>
                    {n.nguonAi.map((s, i) => (
                      <p key={i}>
                        Phiên âm #{s.phienAmId} V{s.phienBan}
                        {s.ketQuaAiId ? ' · Phân tích #' + s.ketQuaAiId : ''} · {s.loai}
                      </p>
                    ))}
                    <p>Nguồn khi tạo ghi chú; nội dung có thể đã được chỉnh sửa.</p>
                  </details>
                )}
                {sua?.ghiChuId === n.ghiChuId ? (
                  <div className="space-y-2 rounded-lg border border-teal-300 p-2">
                    <details className="text-xs">
                      <summary className="cursor-pointer font-semibold">
                        Đổi người phát biểu hoặc chủ đề
                      </summary>
                      <label className="mt-2 block">
                        Người phát biểu
                        <select
                          aria-label="Sửa người phát biểu"
                          className={field}
                          value={noiDung.nguoiPhatBieu}
                          disabled={dangXuLy}
                          onChange={(e) =>
                            setNoiDung((old) => ({ ...old, nguoiPhatBieu: e.target.value }))
                          }
                        >
                          <option value="">Không chỉ định</option>
                          {noiDung.nguoiPhatBieu &&
                            !thanhVien.some((m) => m.hoTen === noiDung.nguoiPhatBieu) && (
                              <option value={noiDung.nguoiPhatBieu}>{noiDung.nguoiPhatBieu}</option>
                            )}
                          {thanhVien.map((m) => (
                            <option key={m.nguoiDungId ?? m.hoTen} value={m.hoTen}>
                              {m.hoTen}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="mt-2 block">
                        Chủ đề
                        <input
                          className={field}
                          maxLength={255}
                          value={noiDung.chuDe}
                          disabled={dangXuLy}
                          onChange={(e) => setNoiDung((old) => ({ ...old, chuDe: e.target.value }))}
                        />
                      </label>
                    </details>
                    {['yKienChinh', 'noiDungChot'].map((k, i) => (
                      <label key={k} className="block text-xs font-semibold">
                        {k === 'yKienChinh' ? 'Ý kiến' : 'Chủ trì chốt'}
                        <textarea
                          autoFocus={i === 0}
                          className={field + ' mt-1 resize-y'}
                          maxLength={4000}
                          rows={3}
                          disabled={dangXuLy}
                          value={noiDung[k]}
                          onChange={(e) => setNoiDung((old) => ({ ...old, [k]: e.target.value }))}
                          onKeyDown={(e) => {
                            if (phimGhi(e)) {
                              e.preventDefault()
                              luuSua()
                            } else if (e.key === 'Escape') {
                              e.stopPropagation()
                              huy()
                            }
                          }}
                        />
                      </label>
                    ))}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className={buttons.primary}
                        disabled={
                          dangXuLy || !(noiDung.yKienChinh.trim() || noiDung.noiDungChot.trim())
                        }
                        onClick={luuSua}
                      >
                        Lưu chỉnh sửa
                      </button>
                      <button
                        type="button"
                        className={buttons.secondary}
                        disabled={dangXuLy}
                        onClick={huy}
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {n.yKienChinh && (
                      <NoiDungSoanThao className="text-sm leading-5" noiDung={n.yKienChinh} />
                    )}
                    {n.noiDungChot && (
                      <div className="rounded-lg border-l-4 border-emerald-500 bg-emerald-50 px-3 py-2 text-sm phong-toi:bg-phong-nhan-luc phong-toi:text-phong-chu">
                        <strong className="mb-1 block text-xs text-emerald-800 phong-toi:text-phong-luc">
                          ✓ CHỦ TRÌ CHỐT
                        </strong>
                        <NoiDungSoanThao noiDung={n.noiDungChot} />
                      </div>
                    )}
                  </>
                )}
              </div>
            </article>
          </div>
        ))}
      </div>
      {hienCuoi && (
        <button
          type="button"
          className={buttons.secondary + ' absolute bottom-2 right-3 '}
          onClick={cuonCuoi}
        >
          ↓ Ghi chú mới nhất
        </button>
      )}
    </div>
  )
}
