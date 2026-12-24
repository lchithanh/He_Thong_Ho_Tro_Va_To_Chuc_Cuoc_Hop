import { khoaNhap, docNhap, luuNhap } from '../../features/ghi-chu/nhapSoTay.js'
import '../thuky/GhiChuCuocHop.css'
import AiHoSoPanel from '../../features/ghi-chu/AiHoSoPanel.jsx'
import { useEffect, useRef, useState } from 'react'
import { buttons, field } from '../../features/ghi-chu/styles.js'
import { useGhiChuCuocHop } from '../../features/ghi-chu/useGhiChuCuocHop.js'
import { dsChuDe, dsNguoiHop, phimGhi, taoDuLieuGhiNhan } from '../../features/ghi-chu/soTay.js'
import ThanhChuDe from '../../features/ghi-chu/ThanhChuDe.jsx'
import ThanhChonNguoi from '../../features/ghi-chu/ThanhChonNguoi.jsx'
import NhatKyGhiChu from '../../features/ghi-chu/NhatKyGhiChu.jsx'
import CongCuGhiChu from '../../features/ghi-chu/CongCuGhiChu.jsx'
import XemTruocBienBan from '../../features/ghi-chu/XemTruocBienBan.jsx'
import ThongTinPhienHop from '../../features/ghi-chu/ThongTinPhienHop.jsx'
import NotebookPen from 'lucide-react/dist/esm/icons/notebook-pen.mjs'
import FileText from 'lucide-react/dist/esm/icons/file-text.mjs'
import Send from 'lucide-react/dist/esm/icons/send.mjs'
import Maximize from 'lucide-react/dist/esm/icons/maximize.mjs'
import Minimize from 'lucide-react/dist/esm/icons/minimize.mjs'
import Mic from 'lucide-react/dist/esm/icons/mic.mjs'
import Keyboard from 'lucide-react/dist/esm/icons/keyboard.mjs'
import LayoutDashboard from 'lucide-react/dist/esm/icons/layout-dashboard.mjs'
import History from 'lucide-react/dist/esm/icons/history.mjs'
import Users from 'lucide-react/dist/esm/icons/users.mjs'
import Vote from 'lucide-react/dist/esm/icons/vote.mjs'
import Award from 'lucide-react/dist/esm/icons/award.mjs'

export default function GhiChuCuocHop({
  nguoiDungId,
  cuocHopId,
  token,
  kichHoat,
  thanhVien,
  hop,
  onMoMuc,
  mucDuocMo = [],
  congCu = {},
  onTrangThaiNhap,
}) {
  const { danhSach, loiTai, loiLuu, thongBao, banXoa, dangXuLy, luu, yeuCauXoa, hoanTac, taiLai } =
    useGhiChuCuocHop(cuocHopId, token, kichHoat)
  const keyNhap = khoaNhap(nguoiDungId, cuocHopId)
  const [nhap] = useState(() => docNhap(keyNhap))
  const [nguoi, setNguoi] = useState(nhap?.nguoi ?? '')
  const [chuDe, setChuDe] = useState(nhap?.chuDe ?? '')
  const [noiDung, setNoiDung] = useState(nhap?.noiDung ?? '')
  const [nguonAi, setNguonAi] = useState(nhap?.nguonAi ?? [])
  const [chot, setChot] = useState(nhap?.chot === true)
  const [loiNhap, setLoiNhap] = useState(false)
  const [dangSuaNhatKy, setDangSuaNhatKy] = useState(false)
  useEffect(() => {
    onTrangThaiNhap?.(!!noiDung.trim() || dangXuLy || dangSuaNhatKy || !!banXoa)
  }, [onTrangThaiNhap, noiDung, dangXuLy, dangSuaNhatKy, banXoa])
  useEffect(() => {
    const loi = !luuNhap(keyNhap, { nguoi, chuDe, noiDung, nguonAi, chot })
    if (loi !== loiNhap) setLoiNhap(loi)
  }, [keyNhap, nguoi, chuDe, noiDung, nguonAi, chot, loiNhap])
  const [mucCongCu, setMucCongCu] = useState('')
  const [tapTrung, setTapTrung] = useState(false)
  const [anThanhVien, setAnThanhVien] = useState(true)
  const [toi, setToi] = useState(false)
  const [cuonLan, setCuonLan] = useState(0)
  const [troGiup, setTroGiup] = useState(false)
  const oNhap = useRef(null)
  const khung = useRef(null)
  const nhatKy = useRef(null)
  const dangGui = useRef(false)
  const ds = dsNguoiHop(thanhVien)
  const chuTri = ds.find((n) => n.vaiTroTaiCuocHop === 'CHU_TRI')?.hoTen || hop?.tenChuTri || ''
  const nguoiDangGhi = chot ? chuTri : nguoi
  const cacChuDe = dsChuDe(hop?.noiDungDuKien, danhSach)
  const dangTapTrung = kichHoat && tapTrung
  const congCuDuocMo = ['bieu-quyet', 'bau-chon'].filter(
    (muc) => mucDuocMo.includes(muc) && congCu[muc],
  )
  const coNghiQuyet = mucDuocMo.includes('nghi-quyet') && !!congCu['nghi-quyet']
  const cacCongCu = [
    'thong-tin',
    ...congCuDuocMo,
    ...(coNghiQuyet ? ['nghi-quyet'] : []),
    'bien-ban',
    'ai',
  ]
  const congCuHienTai = kichHoat && cacCongCu.includes(mucCongCu) ? mucCongCu : null
  const xemTruoc = congCuHienTai === 'bien-ban'
  const moBieuQuyet = congCuDuocMo.includes(congCuHienTai)
  const daTai = danhSach !== null
  const sanSang = daTai && !dangXuLy
  const focusNhap = () => oNhap.current?.focus({ preventScroll: true })

  useEffect(() => {
    if (kichHoat && daTai) focusNhap()
  }, [kichHoat, daTai])
  useEffect(() => {
    if (!kichHoat) {
      setTapTrung(false)
      hoanTac()
    }
  }, [kichHoat, hoanTac]) // Không hủy nội dung đang gõ khi chuyển mục phòng họp.
  useEffect(() => {
    if (!dangTapTrung) return
    const cu = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = cu
    }
  }, [dangTapTrung])

  function chenTuAi(text, source, ten) {
    const next = [noiDung, text].filter(Boolean).join('\n\n')
    if (next.length > 4000 || !source || nguonAi.length >= 20) return false
    if (ten) setNguoi(ten)
    setNguonAi((old) => [...old, source])
    setNoiDung(next)
    setChot(false)
    return true
  }

  function doiNguoi(ten) {
    setNguoi(ten)
    focusNhap()
  }
  function doiChot(giaTri = !chot) {
    setChot(giaTri)
    focusNhap()
  }
  async function ghi(e) {
    e?.preventDefault()
    if (!sanSang || !kichHoat || dangGui.current || !noiDung.trim()) return
    dangGui.current = true
    const duLieu = { ...taoDuLieuGhiNhan(chuDe, nguoiDangGhi, noiDung, chot), nguonAi }
    try {
      if (await luu(null, duLieu)) {
        luuNhap(keyNhap, { noiDung: '' })
        setNoiDung('')
        setNguonAi([])
        setChot(false)
        setCuonLan((n) => n + 1)
      }
    } finally {
      dangGui.current = false
      requestAnimationFrame(focusNhap)
    }
  }

  function phimTat(e) {
    if (
      e.defaultPrevented ||
      e.nativeEvent?.isComposing ||
      e.keyCode === 229 ||
      e.target.closest?.('dialog')
    )
      return
    if (e.key === 'Escape') {
      if (congCuHienTai) {
        setMucCongCu('')
        focusNhap()
      } else if (tapTrung) {
        setTapTrung(false)
        focusNhap()
      }
      return
    }
    if (tapTrung && e.key === 'Tab') {
      const dsNut = [
        ...(khung.current?.querySelectorAll(
          'button:not(:disabled),textarea:not(:disabled),input:not(:disabled),select:not(:disabled),a[href]',
        ) ?? []),
      ].filter((el) => el.getClientRects().length > 0)
      if (dsNut.length && e.shiftKey && document.activeElement === dsNut[0]) {
        e.preventDefault()
        dsNut.at(-1).focus()
      }
      if (dsNut.length && !e.shiftKey && document.activeElement === dsNut.at(-1)) {
        e.preventDefault()
        dsNut[0].focus()
      }
    }
    if (!sanSang || e.target !== oNhap.current) return
    if (phimGhi(e)) {
      e.preventDefault()
      if (!e.repeat) ghi()
      return
    }
    if (
      e.altKey &&
      !e.ctrlKey &&
      !e.metaKey &&
      /^[1-9]$/.test(e.key) &&
      ds[Number(e.key) - 1] &&
      !chot
    ) {
      e.preventDefault()
      doiNguoi(ds[Number(e.key) - 1].hoTen)
    }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'd') {
      e.preventDefault()
      doiChot()
    }
  }

  return (
    <div
      ref={khung}
      onKeyDown={phimTat}
      role={dangTapTrung ? 'dialog' : undefined}
      aria-modal={dangTapTrung || undefined}
      aria-label="Sổ tay thư ký"
      className={
        (toi ? 'khong-gian-toi ' : '') +
        (dangTapTrung
          ? 'fixed inset-0 z-[100] p-2 sm:p-4 bg-slate-100 phong-toi:bg-phong-nen '
          : '') +
        'so-tay-phang text-slate-900 phong-toi:text-phong-chu'
      }
    >
      <section
        className={
          'so-tay-shell mx-auto flex min-w-0 flex-col overflow-hidden border border-slate-200 bg-white phong-toi:border-phong-vien phong-toi:bg-phong-mat ' +
          (dangTapTrung
            ? 'so-tay-tap-trung h-full max-w-none overflow-y-auto'
            : 'min-h-[36rem] max-w-none')
        }
      >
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
        <div
          className={
            'so-tay-khong-gian flex-1 min-h-0 ' + (anThanhVien ? 'so-tay-an-thanh-vien' : '')
          }
        >
          <nav
            aria-label="Không gian ghi chú và nguồn dữ liệu"
            className="so-tay-nguon border-slate-200 phong-toi:border-phong-vien bg-white phong-toi:bg-phong-mat p-3 text-sm"
          >
            <h4 className="px-2 pb-2 text-xs font-bold uppercase">
              Thành viên dự họp ({ds.length})
            </h4>
            <p className="px-2 pb-2 text-xs text-slate-500 phong-toi:text-phong-chu-phu">
              Đang có mặt:{' '}
              {ds.filter((n) => n.trangThaiThamDu === 'CO_MAT' && !n.thoiGianRoiCuocHop).length}/
              {ds.length} thành viên nội bộ
            </p>
            <ul className="em-notebook-members">
              {ds.map((member) => (
                <li key={member.nguoiDungId ?? member.hoTen}>
                  <button
                    type="button"
                    className="so-tay-lien-ket"
                    disabled={!sanSang || chot}
                    aria-pressed={nguoiDangGhi === member.hoTen}
                    onClick={() => {
                      doiNguoi(member.hoTen)
                      focusNhap()
                    }}
                  >
                    <Users size={14} />
                    <span>{member.hoTen}</span>
                    <small>
                      {member.thoiGianRoiCuocHop
                        ? 'Đã rời'
                        : member.trangThaiThamDu === 'CO_MAT'
                          ? 'Có mặt'
                          : member.trangThaiThamDu === 'VANG_MAT'
                            ? 'Vắng mặt'
                            : 'Chưa điểm danh'}
                    </small>
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="so-tay-lien-ket"
              aria-pressed={congCuHienTai === 'ai'}
              onClick={() => setMucCongCu('ai')}
            >
              <Mic size={17} /> Ghi âm &amp; AI
            </button>
            <details>
              <summary className="cursor-pointer px-2 py-2 font-semibold">Công cụ cuộc họp</summary>
              <button
                type="button"
                aria-pressed={xemTruoc}
                onClick={() => {
                  setMucCongCu('bien-ban')
                  focusNhap()
                }}
                className="so-tay-lien-ket"
              >
                <LayoutDashboard size={17} /> Tổng hợp ghi chú
              </button>
              <button
                type="button"
                onClick={() =>
                  nhatKy.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
                }
                className="so-tay-lien-ket"
              >
                <History size={17} /> Nhật ký ghi chú{' '}
                <span className="ml-auto text-xs tabular-nums text-slate-500 phong-toi:text-phong-chu-phu">
                  {danhSach?.length ?? '—'}
                </span>
              </button>
              <button
                type="button"
                aria-pressed={congCuHienTai === 'thong-tin'}
                className="so-tay-lien-ket"
                onClick={() => setMucCongCu('thong-tin')}
              >
                <FileText size={17} /> Thông tin họp
              </button>
              {onMoMuc && mucDuocMo.includes('diem-danh') && (
                <button
                  type="button"
                  className="so-tay-lien-ket"
                  onClick={() => {
                    setTapTrung(false)
                    onMoMuc('diem-danh')
                  }}
                >
                  <Users size={17} /> Điểm danh
                </button>
              )}
              {congCuDuocMo.includes('bieu-quyet') && (
                <button
                  type="button"
                  aria-pressed={congCuHienTai === 'bieu-quyet'}
                  className="so-tay-lien-ket"
                  onClick={() => setMucCongCu('bieu-quyet')}
                >
                  <Vote size={17} /> Biểu quyết
                </button>
              )}
              {congCuDuocMo.includes('bau-chon') && (
                <button
                  type="button"
                  aria-pressed={congCuHienTai === 'bau-chon'}
                  className="so-tay-lien-ket"
                  onClick={() => setMucCongCu('bau-chon')}
                >
                  <Award size={17} /> Bầu chọn
                </button>
              )}
              {coNghiQuyet ? (
                <button
                  type="button"
                  className="so-tay-lien-ket"
                  aria-pressed={congCuHienTai === 'nghi-quyet'}
                  onClick={() => setMucCongCu('nghi-quyet')}
                >
                  <FileText size={17} /> Nghị quyết
                </button>
              ) : (
                onMoMuc &&
                mucDuocMo.includes('nghi-quyet') && (
                  <button
                    type="button"
                    className="so-tay-lien-ket"
                    onClick={() => {
                      setTapTrung(false)
                      onMoMuc('nghi-quyet')
                    }}
                  >
                    <FileText size={17} /> Nghị quyết
                  </button>
                )
              )}
              <div className="so-tay-nguon-nhom mt-3 border-t border-slate-200 phong-toi:border-phong-vien pt-3">
                <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500 phong-toi:text-phong-chu-phu">
                  Nguồn dữ liệu cuộc họp
                </p>
                <button
                  type="button"
                  onClick={focusNhap}
                  disabled={!sanSang}
                  className="so-tay-lien-ket"
                >
                  <NotebookPen size={17} /> Ghi chú thư ký{' '}
                  <span className="ml-auto text-xs tabular-nums text-slate-500 phong-toi:text-phong-chu-phu">
                    {danhSach?.length ?? '—'}
                  </span>
                </button>
                {onMoMuc && mucDuocMo.includes('tai-lieu') && (
                  <button
                    type="button"
                    className="so-tay-lien-ket"
                    onClick={() => {
                      setTapTrung(false)
                      onMoMuc('tai-lieu')
                    }}
                  >
                    <FileText size={17} /> Hồ sơ và tài liệu
                  </button>
                )}
                <p className="px-2 pt-3 text-xs leading-5 text-slate-500 phong-toi:text-phong-chu-phu">
                  Dự thảo cập nhật từ ghi chú đã lưu.
                </p>
              </div>
            </details>
          </nav>
          <div className={'so-tay-luoi min-h-0 flex-1 ' + (congCuHienTai ? 'so-tay-hai-cot' : '')}>
            <div className="so-tay-dau-vao flex min-w-0 min-h-0 flex-col border border-slate-200 phong-toi:border-phong-vien bg-white phong-toi:bg-phong-mat">
              <div className="shrink-0 px-3 pt-3 pb-2 sm:px-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-bold text-sm">Ghi chú trực tiếp</h4>
                  <span className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">
                    {danhSach?.length ?? '—'} đã lưu
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 phong-toi:text-phong-chu-phu">
                  Enter để ghi · Shift + Enter xuống dòng
                </p>
              </div>
              <ThanhChuDe
                chuDe={chuDe}
                cacChuDe={cacChuDe}
                onChange={setChuDe}
                onDaChon={focusNhap}
                disabled={!sanSang}
              />
              <details className="mx-3 my-2 rounded border border-slate-200 p-2 text-xs">
                <summary className="cursor-pointer font-semibold">
                  Ghi nhận nội dung phát sinh ngoài kế hoạch
                </summary>
                <p className="my-2 text-slate-500">
                  Chỉ ghi nhận khi chủ trì đồng ý; nội dung này được lưu vào sổ và dự thảo biên bản,
                  không sửa nội dung kế hoạch đã duyệt.
                </p>
                <form
                  className="flex flex-wrap gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const ten = new FormData(e.currentTarget).get('phatSinh')?.trim()
                    if (!ten) return
                    setChuDe('Phát sinh: ' + ten)
                    e.currentTarget.reset()
                    focusNhap()
                  }}
                >
                  <input
                    name="phatSinh"
                    aria-label="Tên nội dung phát sinh"
                    maxLength={245}
                    required
                    disabled={!sanSang}
                    placeholder="Tên nội dung phát sinh"
                    className={field + ' flex-1'}
                  />
                  <button type="submit" disabled={!sanSang} className={buttons.secondary}>
                    Chọn để ghi nhận
                  </button>
                </form>
                {chuDe.startsWith('Phát sinh: ') && (
                  <p className="mt-2 font-semibold text-amber-700">Đang ghi: {chuDe}</p>
                )}
              </details>

              {loiTai && (
                <p role="alert" className="px-3 pt-2 text-sm text-rose-700 phong-toi:text-phong-do">
                  {loiTai}
                </p>
              )}
              {!loiTai && danhSach === null && (
                <p role="status" className="p-3 text-sm">
                  Đang tải ghi chú…
                </p>
              )}

              <form
                onSubmit={ghi}
                className="shrink-0 space-y-2 border-b border-slate-200 p-3 phong-toi:border-phong-vien sm:px-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div
                    role="group"
                    aria-label="Loại ghi chú"
                    className="flex items-center gap-1 text-xs font-semibold"
                  >
                    {[false, true].map((v) => (
                      <button
                        key={String(v)}
                        type="button"
                        aria-pressed={chot === v}
                        disabled={!sanSang}
                        className={
                          'border px-3 py-1.5 ' +
                          (chot === v
                            ? v
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-800 phong-toi:bg-phong-nhan-luc phong-toi:text-phong-luc'
                              : 'border-teal-600 bg-teal-50 text-teal-800 phong-toi:bg-phong-nhan-xanh phong-toi:text-phong-xanh'
                            : 'border-transparent text-slate-500 phong-toi:text-phong-chu-phu')
                        }
                        onClick={() => doiChot(v)}
                      >
                        {v ? 'Kết luận của chủ trì' : 'Ý kiến đóng góp'}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    aria-expanded={troGiup}
                    className="flex items-center gap-1 text-xs text-slate-500 phong-toi:text-phong-chu-phu"
                    onClick={() => setTroGiup((v) => !v)}
                  >
                    <Keyboard size={15} /> Phím tắt
                  </button>
                </div>
                <ThanhChonNguoi
                  thanhVien={ds}
                  nguoi={nguoiDangGhi}
                  onChange={doiNguoi}
                  disabled={!sanSang}
                  chot={chot}
                />
                <div
                  className={
                    'border bg-white phong-toi:bg-phong-mat ' +
                    (chot ? 'border-emerald-500' : 'border-slate-300 phong-toi:border-phong-vien')
                  }
                >
                  <textarea
                    aria-keyshortcuts="Enter Control+Enter Meta+Enter"
                    ref={oNhap}
                    aria-label={chot ? 'Nội dung chủ trì chốt' : 'Nội dung ghi chú'}
                    rows={5}
                    maxLength={4000}
                    value={noiDung}
                    disabled={!sanSang}
                    onChange={(e) => {
                      setNoiDung(e.target.value)
                      if (!e.target.value.trim()) setNguonAi([])
                    }}
                    placeholder={
                      chot
                        ? 'Ghi quyết định thực tế của chủ trì…'
                        : 'Nhập nội dung phát biểu hoặc kết luận cuộc họp…'
                    }
                    className={
                      field +
                      ' !border-0 !bg-transparent !shadow-none !text-base min-w-0 min-h-24 max-h-60 resize-y focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-600'
                    }
                  />
                  <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-2 py-1.5 phong-toi:border-phong-vien">
                    <span
                      className={
                        'text-xs tabular-nums ' +
                        (noiDung.length >= 3800 ? 'text-amber-700' : 'text-slate-500')
                      }
                    >
                      {noiDung.length}/4000
                    </span>
                    <button
                      type="button"
                      disabled={!sanSang}
                      className={buttons.secondary + ' !min-h-8 !px-2 !text-xs'}
                      onClick={() => setMucCongCu('ai')}
                    >
                      <Mic size={16} /> Ghi âm &amp; phiên âm
                    </button>
                    <span className="flex-1" />
                    <button
                      type="submit"
                      disabled={!sanSang || !noiDung.trim()}
                      className={buttons.primary + ' !min-h-8 !px-3'}
                    >
                      <Send size={15} />
                      {dangXuLy ? 'Đang xử lý…' : 'Ghi nhận'}
                    </button>
                  </div>
                </div>
                {noiDung.trim() && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span
                      role="status"
                      className={
                        loiNhap
                          ? 'text-amber-700 phong-toi:text-phong-vang'
                          : 'text-teal-700 phong-toi:text-phong-luc'
                      }
                    >
                      {loiNhap
                        ? 'Không lưu được nháp trên trình duyệt'
                        : nhap?.noiDung === noiDung
                          ? 'Đã khôi phục nháp trong tab này'
                          : 'Đã lưu nháp trong tab này'}{' '}
                      · Chưa ghi vào sổ
                    </span>
                    <button
                      type="button"
                      disabled={!sanSang}
                      className="underline"
                      onClick={() => {
                        if (window.confirm('Xóa nội dung chưa ghi nhận trong ô nhập?')) {
                          setNoiDung('')
                          setNguonAi([])
                          setChot(false)
                          focusNhap()
                        }
                      }}
                    >
                      Bỏ nháp
                    </button>
                  </div>
                )}
                {nguonAi.length > 0 && (
                  <div className="rounded border border-teal-300 p-2 text-xs space-y-1">
                    <strong>Nguồn hỗ trợ AI ({nguonAi.length})</strong>
                    {nguonAi.map((n, i) => (
                      <div key={i}>
                        Phiên âm #{n.phienAmId} V{n.phienBan}
                        {n.ketQuaAiId ? ' · Phân tích #' + n.ketQuaAiId : ''} · {n.loai}{' '}
                        <button
                          type="button"
                          className="underline"
                          onClick={() => setNguonAi((old) => old.filter((_, j) => i !== j))}
                        >
                          Bỏ liên kết
                        </button>
                      </div>
                    ))}
                    <p>Nguồn tham khảo, không chứng minh nội dung ghi chú trùng khớp AI.</p>
                  </div>
                )}
                {troGiup && (
                  <div className="space-y-1 border-l-2 border-teal-500 px-2 py-1 text-xs text-slate-600 phong-toi:text-phong-chu-phu">
                    <p>
                      Mở Ghi âm & AI để ghi âm bằng microphone, nghe lại và gửi Gemini phiên âm.
                      Kiểm tra văn bản trước khi ghi nhận.
                    </p>
                    <p>
                      Enter ghi · Shift+Enter xuống dòng · Alt+1–9 đổi người · Ctrl+Shift+D đổi loại
                      ghi chú.
                    </p>
                  </div>
                )}
                {loiLuu && (
                  <p role="alert" className="text-xs text-rose-700 phong-toi:text-phong-do">
                    {loiLuu}
                  </p>
                )}
                {banXoa && (
                  <p role="status" className="text-xs">
                    Sẽ xóa ghi chú sau 6 giây khi không có thao tác lưu.{' '}
                    <button type="button" className="font-bold underline" onClick={hoanTac}>
                      Hoàn tác
                    </button>
                  </p>
                )}
                {!banXoa && thongBao && (
                  <p role="status" className="text-xs text-emerald-700 phong-toi:text-phong-luc">
                    {thongBao}
                  </p>
                )}
              </form>
              <div
                ref={nhatKy}
                className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 phong-toi:border-phong-vien px-3 py-3 sm:px-4"
              >
                <h4 className="text-sm font-semibold">Nhật ký ghi chú</h4>
                <span className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">
                  {danhSach?.length ?? '—'} mục
                </span>
              </div>
              <NhatKyGhiChu
                danhSach={danhSach}
                kichHoat={kichHoat}
                dangXuLy={dangXuLy}
                banXoa={banXoa}
                onTrangThaiSua={setDangSuaNhatKy}
                onSua={luu}
                onXoa={yeuCauXoa}
                onHoanTac={hoanTac}
                cuonLan={cuonLan}
                thanhVien={ds}
                onTaiLai={taiLai}
              />
            </div>
            {congCuHienTai && (
              <CongCuGhiChu
                muc={congCuHienTai}
                mucDuocMo={cacCongCu}
                onChon={setMucCongCu}
                onDong={() => {
                  setMucCongCu('')
                  focusNhap()
                }}
                congCu={{
                  ...congCu,
                  ai: (
                    <AiHoSoPanel
                      key={cuocHopId}
                      cuocHopId={cuocHopId}
                      token={token}
                      hop={hop}
                      thanhVien={ds}
                      onChenGhiChu={sanSang ? chenTuAi : undefined}
                    />
                  ),
                  'thong-tin': (
                    <ThongTinPhienHop
                      hop={hop}
                      thanhVien={thanhVien}
                      onChonChuDe={(t) => {
                        setChuDe(t)
                        focusNhap()
                      }}
                    />
                  ),
                }}
                onMoTrang={
                  onMoMuc &&
                  ((muc) => {
                    setTapTrung(false)
                    onMoMuc(muc)
                  })
                }
                duThao={
                  <XemTruocBienBan
                    cuocHopId={cuocHopId}
                    token={token}
                    danhSach={danhSach}
                    hop={hop}
                    thanhVien={thanhVien}
                    trongCongCu
                    onDong={() => {
                      setMucCongCu('')
                      focusNhap()
                    }}
                    mucDuocMo={congCuDuocMo}
                    onMoMuc={setMucCongCu}
                  />
                }
              />
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
