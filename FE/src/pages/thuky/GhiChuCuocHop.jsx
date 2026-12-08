import { NoiDungSoanThao } from '../../components/SoanThaoVanBan.jsx'
import { useDongBoDuLieu } from '../../hooks/useDongBoDuLieu.js'
import { useEffect, useRef, useState } from 'react'
import { layGhiChuCuocHop, luuGhiChuCuocHop, xoaGhiChuCuocHop } from '../../services/van-ban/ghiChuService.js'
import { LOAI_Y_KIEN, LOAI_CHOT, taoNhapGhiChu, coNoiDungGhiChu, loaiGhiChuBanDau, taoDuLieuGhiChu, nguoiPhatBieuGanDay } from './ghiChuNhanh.js'

const LOP_TRUONG = 'w-full rounded-lg border border-slate-300 px-3 py-2 phong-toi:truong-phong-hop'
const LOP_NUT = 'rounded-lg border border-slate-300 phong-toi:border-phong-vien px-3 py-2 text-sm font-semibold disabled:opacity-60'
const LOP_CHON = 'border-brand-action bg-teal-50 text-teal-900 phong-toi:bg-phong-nhan-xanh phong-toi:text-phong-xanh'

export default function GhiChuCuocHop({ cuocHopId, token, kichHoat, thanhVien }) {
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [dangSua, setDangSua] = useState(null)
  const [nhap, setNhap] = useState(() => taoNhapGhiChu())
  const [loai, setLoai] = useState(LOAI_Y_KIEN)
  const [moChuDe, setMoChuDe] = useState(false)
  const [nguoiGhiTiep, setNguoiGhiTiep] = useState('')
  const [tuKhoa, setTuKhoa] = useState('')
  const [chiCoNoiDungChot, setChiCoNoiDungChot] = useState(false)
  const [dangXuLy, setDangXuLy] = useState(false)
  const [loiTai, setLoiTai] = useState('')
  const [loiLuu, setLoiLuu] = useState('')
  const [thongBao, setThongBao] = useState('')
  const [lanTai, setLanTai] = useState(0)
  const oGhiChu = useRef(null)
  const dangGui = useRef(false)

  const dsNguoiPhatBieu = (thanhVien ?? []).filter(muc => muc.hoTen && !['TU_CHOI', 'DA_HUY'].includes(muc.trangThaiMoi))
    .sort((a, b) => Number(b.trangThaiThamDu === 'CO_MAT' && !b.thoiGianRoiCuocHop)
      - Number(a.trangThaiThamDu === 'CO_MAT' && !a.thoiGianRoiCuocHop) || a.hoTen.localeCompare(b.hoTen, 'vi'))
  const tenNgoaiDanhSach = nhap.nguoiPhatBieu && !dsNguoiPhatBieu.some(muc => muc.hoTen === nhap.nguoiPhatBieu)
  const ganDay = nguoiPhatBieuGanDay(danhSach ?? [], dsNguoiPhatBieu)
  const daLoc = (danhSach ?? []).filter(muc =>
    (!chiCoNoiDungChot || muc.noiDungChot?.trim()) &&
    [muc.chuDe, muc.nguoiPhatBieu, muc.yKienChinh, muc.noiDungChot].filter(Boolean).join(' ').toLocaleLowerCase('vi').includes(tuKhoa.trim().toLocaleLowerCase('vi')))
    .slice().reverse()
  const sanSang = danhSach !== null
  const coNoiDung = coNoiDungGhiChu(nhap)
  const chuTriChot = loai === LOAI_CHOT

  useEffect(() => {
    if (kichHoat && sanSang && !dangXuLy) oGhiChu.current?.focus()
  }, [kichHoat, sanSang, dangXuLy])

  useEffect(() => {
    if (!kichHoat || dangXuLy) return undefined
    const controller = new AbortController()
    layGhiChuCuocHop(cuocHopId, token, controller.signal)
      .then(duLieu => {
        if (controller.signal.aborted) return
        setDanhSach(duLieu)
        setLoiTai('')
      })
      .catch(loi => {
        if (!controller.signal.aborted) setLoiTai(loi.message)
      })
    return () => controller.abort()
  }, [cuocHopId, token, kichHoat, lanTai, dangXuLy, phienDongBo])

  function capNhat(truong, giaTri) {
    setNhap(cu => ({ ...cu, [truong]: giaTri }))
    setLoiLuu('')
    setThongBao('')
  }

  function doiNguoi(ten) {
    capNhat('nguoiPhatBieu', ten)
    oGhiChu.current?.focus()
  }

  function chonLoai(muc) {
    setLoai(muc)
    oGhiChu.current?.focus()
  }

  function datLai(ten = nguoiGhiTiep) {
    setDangSua(null)
    setNhap(taoNhapGhiChu(null, ten))
    setLoai(LOAI_Y_KIEN)
    setMoChuDe(false)
    setLoiLuu('')
    setThongBao('')
  }

  function chonGhiChu(muc) {
    if (dangSua?.ghiChuId === muc?.ghiChuId) return
    const banGoc = taoNhapGhiChu(dangSua, nguoiGhiTiep)
    const coThayDoi = ['chuDe', LOAI_Y_KIEN, LOAI_CHOT].some(truong => nhap[truong] !== banGoc[truong])
      || (dangSua && nhap.nguoiPhatBieu !== banGoc.nguoiPhatBieu)
    if (coThayDoi && !window.confirm('Ghi chú chưa lưu. Bạn có muốn bỏ phần đang nhập?')) return
    if (!muc) {
      datLai()
    } else {
      const moi = taoNhapGhiChu(muc)
      setDangSua(muc)
      setNhap(moi)
      setLoai(loaiGhiChuBanDau(moi))
      setMoChuDe(Boolean(muc.chuDe))
      setLoiLuu('')
      setThongBao('')
    }
    oGhiChu.current?.focus()
  }

  async function luu(event) {
    event.preventDefault()
    if (dangGui.current || !sanSang || !kichHoat) return
    if (!coNoiDung) {
      setLoiLuu('Nhập ít nhất một nội dung ghi chú.')
      oGhiChu.current?.focus()
      return
    }
    dangGui.current = true
    setDangXuLy(true)
    setLoiLuu('')
    setThongBao('')
    try {
      setDanhSach(await luuGhiChuCuocHop(cuocHopId, dangSua?.ghiChuId, taoDuLieuGhiChu(nhap, dangSua), token))
      const ten = dangSua ? nguoiGhiTiep : nhap.nguoiPhatBieu
      setNguoiGhiTiep(ten)
      datLai(ten)
      setThongBao('Đã lưu. Nhập ghi chú tiếp theo.')
    } catch (loi) {
      // Không xóa bản đang nhập nếu lưu lỗi hoặc phiên bản bị thay đổi.
      setLoiLuu(loi.message)
    } finally {
      dangGui.current = false
      setDangXuLy(false)
    }
  }

  async function xoa(muc) {
    if (dangGui.current || !window.confirm(muc.chuDe ? `Xóa ghi chú “${muc.chuDe}”?` : 'Xóa ghi chú này?')) return
    dangGui.current = true
    setDangXuLy(true)
    setLoiLuu('')
    setThongBao('')
    try {
      setDanhSach(await xoaGhiChuCuocHop(cuocHopId, muc, token))
      if (dangSua?.ghiChuId === muc.ghiChuId) datLai()
      setThongBao('Đã xóa ghi chú.')
    } catch (loi) {
      setLoiLuu(loi.message)
    } finally {
      dangGui.current = false
      setDangXuLy(false)
    }
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <form onSubmit={luu} className="min-w-0 space-y-3 rounded-xl border border-slate-200 p-4 phong-toi:border-phong-vien">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold">{dangSua ? 'Sửa ghi chú' : 'Ghi nhanh'}</h3>
          <span className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">Ctrl / ⌘ + Enter để lưu</span>
        </div>
        <fieldset disabled={dangXuLy || !sanSang} className="min-w-0 space-y-3">
          <label className="block space-y-1 text-sm font-medium">
            Người phát biểu
            <select value={nhap.nguoiPhatBieu} onChange={event => doiNguoi(event.target.value)} className={LOP_TRUONG}>
              <option value="">Không chỉ định</option>
              {tenNgoaiDanhSach && <option value={nhap.nguoiPhatBieu}>{nhap.nguoiPhatBieu} · Tên đã lưu</option>}
              {dsNguoiPhatBieu.map(muc => (
                <option key={muc.nguoiDungId} value={muc.hoTen}>
                  {[muc.hoTen, muc.tenPhongBan, muc.trangThaiThamDu === 'CO_MAT' && !muc.thoiGianRoiCuocHop ? 'Có mặt' : null].filter(Boolean).join(' · ')}
                </option>
              ))}
            </select>
          </label>
          {ganDay.length > 0 && <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500">Gần đây:</span>
            {ganDay.map(ten => <button type="button" key={ten} aria-pressed={nhap.nguoiPhatBieu === ten}
              onClick={() => doiNguoi(ten)} className={`rounded-full border px-2.5 py-1 text-xs font-medium ${nhap.nguoiPhatBieu === ten ? LOP_CHON : 'border-slate-200 phong-toi:border-phong-vien'}`}>{ten}</button>)}
          </div>}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Loại nội dung ghi chú">
            {[[LOAI_Y_KIEN, 'Ý kiến'], [LOAI_CHOT, 'Chủ trì chốt']].map(([muc, ten]) => (
              <button type="button" key={muc} aria-pressed={loai === muc}
                className={`rounded-lg border px-3 py-1.5 text-sm font-semibold ${loai === muc ? LOP_CHON : 'border-slate-200 phong-toi:border-phong-vien'}`}
                onClick={() => chonLoai(muc)}>
                {ten}{nhap[muc].trim() && loai !== muc ? ' · Có nội dung' : ''}
              </button>
            ))}
            <button type="button" aria-expanded={moChuDe} onClick={() => setMoChuDe(mo => !mo)}
              className="ml-auto text-sm font-medium text-brand-action phong-toi:text-phong-xanh">
              {moChuDe ? 'Ẩn chủ đề' : nhap.chuDe ? 'Sửa chủ đề' : '+ Chủ đề'}
            </button>
          </div>
          {moChuDe && <label className="block space-y-1 text-sm font-medium">Chủ đề (tùy chọn)
            <input value={nhap.chuDe} onChange={event => capNhat('chuDe', event.target.value)}
              maxLength={255} className={LOP_TRUONG} placeholder="Ví dụ: Tiến độ, phương án xử lý…" />
          </label>}
          {!moChuDe && nhap.chuDe && <p className="text-xs text-slate-600 phong-toi:text-phong-chu-phu">Chủ đề: {nhap.chuDe}</p>}
          <label className="block space-y-1 text-sm font-medium">
            {chuTriChot ? 'Nội dung chủ trì chốt' : 'Nội dung ghi chú'}
            <textarea ref={oGhiChu} value={nhap[loai]} onChange={event => capNhat(loai, event.target.value)}
              maxLength={4000} rows={6} className={LOP_TRUONG + ' resize-y leading-relaxed'}
              placeholder={chuTriChot ? 'Ghi quyết định thực tế của chủ trì…' : 'Gõ nhanh ý kiến đang phát biểu…'}
              onKeyDown={event => {
                if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.nativeEvent.isComposing && event.keyCode !== 229) {
                  event.preventDefault()
                  event.currentTarget.form?.requestSubmit()
                }
              }} />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button type="submit" disabled={!coNoiDung || dangXuLy}
              className="rounded-lg bg-brand-action phong-toi:bg-phong-nut px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
              {dangXuLy ? 'Đang lưu…' : dangSua ? 'Lưu chỉnh sửa' : 'Lưu và ghi tiếp'}
            </button>
            {dangSua && <button type="button" className={LOP_NUT} onClick={() => chonGhiChu(null)}>Hủy chỉnh sửa</button>}
            {!dangSua && nhap.nguoiPhatBieu && <span className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">Giữ người phát biểu sau khi lưu</span>}
          </div>
        </fieldset>
        {loiLuu && <p role="alert" className="text-sm text-rose-800 phong-toi:text-phong-do">{loiLuu}</p>}
        {thongBao && <p role="status" className="text-sm text-emerald-800 phong-toi:text-phong-luc">{thongBao}</p>}
        <p className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">Ghi chú lưu riêng để tổng hợp vào biên bản sau cuộc họp.</p>
      </form>

      <section className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-semibold">Ghi chú đã lưu <span className="text-sm font-normal text-slate-500">({danhSach?.length ?? '—'})</span></h3>
            <p className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">{danhSach?.filter(muc => muc.noiDungChot?.trim()).length ?? '—'} nội dung chủ trì chốt · Mới nhất trước</p>
          </div>
          <button type="button" disabled={dangXuLy} className={LOP_NUT} onClick={() => setLanTai(lan => lan + 1)}>Tải lại</button>
        </div>
        {loiTai && <p role="alert" className="text-sm text-rose-800 phong-toi:text-phong-do">{loiTai}</p>}
        {!loiTai && !sanSang && <p role="status" className="text-sm">Đang tải ghi chú…</p>}
        {danhSach?.length === 0 && <p className="rounded-lg border border-dashed p-4 text-sm text-slate-600 phong-toi:text-phong-chu-phu">Chưa có ghi chú nào. Nhập ý kiến đầu tiên để bắt đầu.</p>}
        {danhSach?.length > 0 && <details className="rounded-lg border border-slate-200 p-2 phong-toi:border-phong-vien">
          <summary className="cursor-pointer text-sm font-medium">Tìm và lọc ghi chú{(tuKhoa || chiCoNoiDungChot) && ` · ${daLoc.length}/${danhSach.length}`}</summary>
          <div className="mt-2 space-y-2">
            <input type="search" value={tuKhoa} onChange={event => setTuKhoa(event.target.value)}
              aria-label="Tìm ghi chú" placeholder="Chủ đề, người phát biểu, nội dung…" className={LOP_TRUONG} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={chiCoNoiDungChot}
              onChange={event => setChiCoNoiDungChot(event.target.checked)} /> Chỉ hiện nội dung chủ trì chốt</label>
          </div>
        </details>}
        {!!danhSach?.length && daLoc.length === 0 && <p className="text-sm">Không tìm thấy ghi chú phù hợp.</p>}
        <div className="space-y-2 xl:max-h-[490px] xl:overflow-y-auto">
          {daLoc.map(muc => (
            <article key={muc.ghiChuId} className="space-y-1.5 rounded-lg border border-slate-200 p-3 phong-toi:border-phong-vien">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h4 className="min-w-0 flex-1 wrap-anywhere text-sm font-semibold">{muc.nguoiPhatBieu || 'Không chỉ định người phát biểu'}</h4>
                <button type="button" className="text-sm font-medium text-brand-action phong-toi:text-phong-xanh disabled:opacity-60" disabled={dangXuLy} onClick={() => chonGhiChu(muc)}>Sửa</button>
                <button type="button" className="text-xs text-rose-800 phong-toi:text-phong-do disabled:opacity-60" disabled={dangXuLy} onClick={() => xoa(muc)}>Xóa</button>
              </div>
              {muc.chuDe && <p className="wrap-anywhere text-xs text-slate-500 phong-toi:text-phong-chu-phu">{muc.chuDe}</p>}
              {muc.yKienChinh && <NoiDungSoanThao className="text-sm" noiDung={muc.yKienChinh} />}
              {muc.noiDungChot && <div className="rounded-md border border-teal-200 bg-teal-50 p-2 text-sm text-teal-950 phong-toi:bg-phong-mat-noi phong-toi:text-phong-chu"><strong>Chủ trì chốt</strong><NoiDungSoanThao noiDung={muc.noiDungChot} /></div>}
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
