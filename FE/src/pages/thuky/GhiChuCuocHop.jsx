import SoanThaoVanBan, { NoiDungSoanThao } from '../../components/SoanThaoVanBan.jsx'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { useEffect, useRef, useState } from 'react'
import { chuanHoaTimKiem } from '../../lichhop/lichHopHienThi.js'
import '../../style/VanBanWorkspace.css'
import { layGhiChuCuocHop, luuGhiChuCuocHop, xoaGhiChuCuocHop } from '../../api/ghiChuCuocHopApi.js'

const LOP_TRUONG = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 phong-toi:truong-phong-hop'
const LOP_NUT = 'rounded-lg border border-slate-300 phong-toi:border-phong-vien px-3 py-2 text-sm font-semibold disabled:opacity-60'

export default function GhiChuCuocHop({ cuocHopId, token, kichHoat, thanhVien }) {
  const phienDongBo = useDongBoDuLieu()
  const [tuKhoa, setTuKhoa] = useState('')
  const [chiChot, setChiChot] = useState(false)
  const [boCuc, setBoCuc] = useState('song-song')
  const [danhSach, setDanhSach] = useState(null)
  const [dangSua, setDangSua] = useState(null)
  const [dangXuLy, setDangXuLy] = useState(false)
  const [loiTai, setLoiTai] = useState('')
  const [loiLuu, setLoiLuu] = useState('')
  const [thongBao, setThongBao] = useState('')
  const [lanTai, setLanTai] = useState(0)
  const [lanDatLai, setLanDatLai] = useState(0)
  const oGhiChu = useRef(null)
  const dsNguoiPhatBieu = (thanhVien ?? []).filter((muc) => muc.hoTen && !['TU_CHOI', 'DA_HUY'].includes(muc.trangThaiMoi))
    .sort((a, b) => Number(b.trangThaiThamDu === 'CO_MAT' && !b.thoiGianRoiCuocHop)
      - Number(a.trangThaiThamDu === 'CO_MAT' && !a.thoiGianRoiCuocHop) || a.hoTen.localeCompare(b.hoTen, 'vi'))
  const nguoiCu = dangSua?.nguoiPhatBieu
  const tenCuNgoaiDanhSach = nguoiCu && !dsNguoiPhatBieu.some((muc) => muc.hoTen === nguoiCu)

  useEffect(() => {
    if (kichHoat && lanDatLai > 0 && !dangXuLy) oGhiChu.current?.focus()
  }, [kichHoat, lanDatLai, dangXuLy])

  useEffect(() => {
    if (!kichHoat || dangXuLy) return undefined
    const controller = new AbortController()
    layGhiChuCuocHop(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setDanhSach(duLieu)
        setLoiTai('')
      })
      .catch((loi) => {
        if (!controller.signal.aborted) setLoiTai(loi.message)
      })
    return () => controller.abort()
  }, [cuocHopId, token, kichHoat, lanTai, dangXuLy, phienDongBo])

  function chonGhiChu(muc) {
    setDangSua(muc)
    if (muc) setBoCuc(b => b === 'danh-sach' ? 'song-song' : b)
    setLanDatLai((lan) => lan + 1)
    setLoiLuu('')
    setThongBao('')
  }

  async function luu(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const duLieu = Object.fromEntries(form)
    if (!duLieu.yKienChinh.trim() && !duLieu.noiDungChot.trim()) {
      setLoiLuu('Nhập nội dung ghi chú hoặc nội dung chủ trì chốt.')
      return
    }
    setDangXuLy(true)
    setLoiLuu('')
    setThongBao('')
    try {
      setDanhSach(await luuGhiChuCuocHop(cuocHopId, dangSua?.ghiChuId,
        { ...duLieu, phienBan: dangSua?.phienBan }, token))
      chonGhiChu(null)
      setThongBao('Đã lưu ghi chú.')
    } catch (loi) {
      setLoiLuu(loi.message)
    } finally {
      setDangXuLy(false)
    }
  }

  async function xoa(muc) {
    if (!window.confirm(muc.chuDe ? `Xóa ghi chú “${muc.chuDe}”?` : 'Xóa ghi chú này?')) return
    setDangXuLy(true)
    setLoiLuu('')
    setThongBao('')
    try {
      setDanhSach(await xoaGhiChuCuocHop(cuocHopId, muc, token))
      if (dangSua?.ghiChuId === muc.ghiChuId) chonGhiChu(null)
      setThongBao('Đã xóa ghi chú.')
    } catch (loi) {
      setLoiLuu(loi.message)
    } finally {
      setDangXuLy(false)
    }
  }

  const dsLoc = danhSach?.filter(m => (!chiChot || m.noiDungChot?.trim()) && chuanHoaTimKiem([m.chuDe,m.nguoiPhatBieu,m.yKienChinh,m.noiDungChot].join(" ")).includes(chuanHoaTimKiem(tuKhoa)))
  return (
    <div className="em-notebook">
      <div className="em-workspace-toolbar">
        <div><strong>Sổ ghi chép cuộc họp</strong><p>Ghi ý kiến, nội dung chủ trì chốt và lưu nhanh.</p></div>
        <div className="em-view-switch" role="group" aria-label="Bố cục ghi chú">
          {[['song-song','Hai cột'], ['danh-sach','Mở rộng ghi chú'], ['soan','Tập trung soạn']].map(([id,ten]) =>
            <button key={id} type="button" aria-pressed={boCuc===id} onClick={()=>setBoCuc(id)}>{ten}</button>)}
        </div>
      </div>
      <div className={'em-notebook-grid em-workspace-' + boCuc}>
      <section className="em-note-list" hidden={boCuc === 'soan'}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">Ghi chú đã lưu <span className="em-work-count">{danhSach?.length ?? 0}</span></h3>
          <button type="button" disabled={dangXuLy} className={LOP_NUT}
            onClick={() => setLanTai((lan) => lan + 1)}>Tải lại</button>
        </div>
        {loiTai && <p role="alert" className="text-sm text-rose-800 phong-toi:text-phong-do">{loiTai}</p>}
        {!loiTai && danhSach === null && <p role="status" className="text-sm">Đang tải ghi chú…</p>}
        {danhSach?.length === 0 && <p className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">Chưa có ghi chú nào.</p>}
        <div className="flex flex-wrap gap-2 items-center">
          <input type="search" aria-label="Tìm ghi chú" placeholder="Tìm chủ đề, người phát biểu, ý kiến" value={tuKhoa} onChange={e => setTuKhoa(e.target.value)} className="em-field min-w-0 flex-1" />
          <label className="text-xs"><input type="checkbox" checked={chiChot} onChange={e => setChiChot(e.target.checked)} /> Chỉ ý đã chốt</label>
        </div>
        <p className="text-xs">{dsLoc?.length ?? 0} / {danhSach?.length ?? 0} ghi chú · {danhSach?.filter(m => m.noiDungChot?.trim()).length ?? 0} ý đã chốt</p>
        {danhSach?.length > 0 && dsLoc?.length === 0 && <p className="p-3 text-sm text-slate-500">Không có ghi chú phù hợp bộ lọc.</p>}
        <div className="em-note-scroll">
        {dsLoc?.map((muc) => (
          <article key={muc.ghiChuId} className={"em-note-entry " + (dangSua?.ghiChuId === muc.ghiChuId ? "em-note-active" : "")}>
            <div className="flex flex-wrap items-center justify-between gap-1"><span className="text-xs text-slate-500">#{muc.ghiChuId} · Phiên bản {muc.phienBan}</span>{muc.noiDungChot?.trim() && <span className="em-work-count">Đã chốt</span>}</div>
            {muc.chuDe && <h4 className="wrap-anywhere font-semibold">{muc.chuDe}</h4>}
            {muc.nguoiPhatBieu && <p className="wrap-anywhere text-sm">Người phát biểu · {muc.nguoiPhatBieu}</p>}
            {muc.yKienChinh && <NoiDungSoanThao className="text-sm" noiDung={muc.yKienChinh} />}
            {muc.noiDungChot && <div className="em-note-decision text-sm"><strong>Chủ trì chốt</strong><NoiDungSoanThao noiDung={muc.noiDungChot} /></div>}
            <div className="flex gap-2">
              <button type="button" className={LOP_NUT} disabled={dangXuLy} onClick={() => chonGhiChu(muc)}>Sửa</button>
              <button type="button" className={LOP_NUT + ' text-rose-800 phong-toi:text-phong-do'} disabled={dangXuLy}
                onClick={() => xoa(muc)}>Xóa</button>
            </div>
          </article>
        ))}
        </div>
      </section>

      <form key={lanDatLai} onSubmit={luu} className="em-note-compose" hidden={boCuc === 'danh-sach'}>
        <h3 className="font-semibold">{dangSua ? 'Sửa ghi chú' : 'Thêm ghi chú'}</h3>
        <fieldset disabled={dangXuLy || danhSach === null} className="min-w-0 space-y-3">
          <label className="block text-sm font-medium">
            Người phát biểu
            <select name="nguoiPhatBieu" defaultValue={nguoiCu ?? ''} className={LOP_TRUONG}>
              <option value="">Không chỉ định</option>
              {tenCuNgoaiDanhSach && <option value={nguoiCu}>{nguoiCu} · Tên đã lưu</option>}
              {dsNguoiPhatBieu.map((muc) => (
                <option key={muc.nguoiDungId} value={muc.hoTen}>
                  {[muc.hoTen, muc.tenPhongBan, muc.trangThaiThamDu === 'CO_MAT' && !muc.thoiGianRoiCuocHop ? 'Có mặt' : null]
                    .filter(Boolean).join(' · ')}
                </option>
              ))}
            </select>
          </label>
          <SoanThaoVanBan oNhap={oGhiChu} nhan="Nội dung ghi chú" name="yKienChinh"
              defaultValue={dangSua?.yKienChinh ?? ''} maxLength={4000} rows={9}
              placeholder="Ghi ý kiến, nội dung thảo luận…"
              onKeyDown={(event) => {
                if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.nativeEvent.isComposing) {
                  event.preventDefault()
                  event.currentTarget.form?.requestSubmit()
                }
              }} />
          <details open={Boolean(dangSua?.chuDe || dangSua?.noiDungChot)} className="space-y-2">
            <summary className="cursor-pointer text-sm font-semibold">Thêm chủ đề hoặc nội dung chủ trì chốt</summary>
            <label className="block text-sm font-medium">Chủ đề
              <input name="chuDe" defaultValue={dangSua?.chuDe ?? ''} maxLength={255} className={LOP_TRUONG} />
            </label>
            <SoanThaoVanBan nhan="Nội dung chủ trì chốt" name="noiDungChot"
              defaultValue={dangSua?.noiDungChot ?? ''} maxLength={4000} rows={3} />
          </details>
          <div className="em-workspace-actions">
            <button type="submit" className="rounded-lg bg-blue-800 phong-toi:bg-phong-nut px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
              {dangXuLy ? 'Đang xử lý…' : 'Lưu ghi chú'}
            </button>
            {dangSua && <button type="button" className={LOP_NUT} onClick={() => chonGhiChu(null)}>Hủy chỉnh sửa</button>}
            <span className="text-xs text-slate-500">Ctrl + Enter để lưu nhanh</span>
          </div>
        </fieldset>
        {loiLuu && <p role="alert" className="text-sm text-rose-800 phong-toi:text-phong-do">{loiLuu}</p>}
        {thongBao && <p role="status" className="text-sm text-emerald-800 phong-toi:text-phong-luc">{thongBao}</p>}
      </form>
      </div>
    </div>
  )
}
