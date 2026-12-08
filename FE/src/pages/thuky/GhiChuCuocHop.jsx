import SoanThaoVanBan, { NoiDungSoanThao } from '../../components/SoanThaoVanBan.jsx'
import { useDongBoDuLieu } from '../../hooks/useDongBoDuLieu.js'
import { useEffect, useRef, useState } from 'react'
import { layGhiChuCuocHop, luuGhiChuCuocHop, xoaGhiChuCuocHop } from '../../services/van-ban/ghiChuService.js'

const LOP_TRUONG = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 phong-toi:truong-phong-hop'
const LOP_NUT = 'rounded-lg border border-slate-300 phong-toi:border-phong-vien px-3 py-2 text-sm font-semibold disabled:opacity-60'

export default function GhiChuCuocHop({ cuocHopId, token, kichHoat, thanhVien }) {
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [dangSua, setDangSua] = useState(null)
  const [tuKhoa, setTuKhoa] = useState('')
  const [chiCoNoiDungChot, setChiCoNoiDungChot] = useState(false)
  const daLoc = (danhSach ?? []).filter(muc =>
    (!chiCoNoiDungChot || muc.noiDungChot?.trim()) &&
    [muc.chuDe, muc.nguoiPhatBieu, muc.yKienChinh, muc.noiDungChot].filter(Boolean).join(' ').toLocaleLowerCase('vi').includes(tuKhoa.trim().toLocaleLowerCase('vi')))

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

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200 p-3 phong-toi:border-phong-vien">
          <p className="text-xs text-slate-500">Ghi chú đã lưu</p><p className="text-xl font-bold">{danhSach?.length ?? '—'}</p>
        </div>
        <div className="rounded-xl border border-slate-200 p-3 phong-toi:border-phong-vien">
          <p className="text-xs text-slate-500">Có nội dung chủ trì chốt</p><p className="text-xl font-bold">{danhSach?.filter(muc => muc.noiDungChot?.trim()).length ?? '—'}</p>
        </div>
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">Ghi chú đã lưu</h3>
          <button type="button" disabled={dangXuLy} className={LOP_NUT}
            onClick={() => setLanTai((lan) => lan + 1)}>Tải lại</button>
        </div>
        {loiTai && <p role="alert" className="text-sm text-rose-800 phong-toi:text-phong-do">{loiTai}</p>}
        {!loiTai && danhSach === null && <p role="status" className="text-sm">Đang tải ghi chú…</p>}
        {danhSach?.length === 0 && <p className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">Chưa có ghi chú nào.</p>}
        {danhSach?.length > 0 && <div className="space-y-2">
          <input type="search" value={tuKhoa} onChange={event => setTuKhoa(event.target.value)}
            aria-label="Tìm ghi chú" placeholder="Tìm chủ đề, người phát biểu, nội dung…" className={LOP_TRUONG} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={chiCoNoiDungChot}
            onChange={event => setChiCoNoiDungChot(event.target.checked)} /> Chỉ hiện nội dung chủ trì chốt</label>
          <p className="text-xs text-slate-500">{daLoc.length}/{danhSach.length} ghi chú</p>
        </div>}
        {!!danhSach?.length && daLoc.length === 0 && <p className="text-sm">Không tìm thấy ghi chú phù hợp.</p>}
        {daLoc.map((muc) => (
          <article key={muc.ghiChuId} className="space-y-2 rounded-xl border border-slate-200 phong-toi:border-phong-vien p-4">
            {muc.chuDe && <h4 className="wrap-anywhere font-semibold">{muc.chuDe}</h4>}
            {muc.nguoiPhatBieu && <p className="wrap-anywhere text-sm">Người phát biểu · {muc.nguoiPhatBieu}</p>}
            {muc.yKienChinh && <div className="text-sm"><strong>Ý kiến thảo luận</strong><NoiDungSoanThao noiDung={muc.yKienChinh} /></div>}
            {muc.noiDungChot && <div className="rounded-lg border border-teal-200 bg-teal-50 p-3 text-sm text-teal-950 phong-toi:bg-phong-mat-noi phong-toi:text-phong-chu"><strong>Chủ trì chốt</strong><NoiDungSoanThao noiDung={muc.noiDungChot} /></div>}
            <div className="flex gap-2">
              <button type="button" className={LOP_NUT} disabled={dangXuLy} onClick={() => chonGhiChu(muc)}>Sửa</button>
              <button type="button" className={LOP_NUT + ' text-rose-800 phong-toi:text-phong-do'} disabled={dangXuLy}
                onClick={() => xoa(muc)}>Xóa</button>
            </div>
          </article>
        ))}
      </section>

      <form key={lanDatLai} onSubmit={luu} className="space-y-3">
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
          <label className="block text-sm font-medium">Chủ đề (không bắt buộc)
            <input name="chuDe" defaultValue={dangSua?.chuDe ?? ''} maxLength={255} className={LOP_TRUONG}
              placeholder="Ví dụ: Tiến độ, phương án xử lý, kiến nghị…" />
          </label>
          <SoanThaoVanBan oNhap={oGhiChu} nhan="Ý kiến thảo luận" name="yKienChinh"
              defaultValue={dangSua?.yKienChinh ?? ''} maxLength={4000} rows={5}
              placeholder="Ý chính của người phát biểu, đề xuất và giải trình. Không ghi là quyết định nếu chưa được chốt."
              onKeyDown={(event) => {
                if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.nativeEvent.isComposing) {
                  event.preventDefault()
                  event.currentTarget.form?.requestSubmit()
                }
              }} />
          <SoanThaoVanBan nhan="Nội dung chủ trì chốt (nếu có)" name="noiDungChot"
            defaultValue={dangSua?.noiDungChot ?? ''} maxLength={4000} rows={3}
            placeholder="Quyết định, công việc, người/đơn vị phụ trách, thời hạn (nếu thực tế được giao)." />
          <p className="text-xs text-slate-500">Ghi chú được lưu riêng để đối chiếu khi lập biên bản; không tự động phát hành thành kết luận.</p>
          <div className="flex gap-2">
            <button type="submit" className="rounded-lg bg-blue-800 phong-toi:bg-phong-nut px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
              {dangXuLy ? 'Đang xử lý…' : 'Lưu ghi chú'}
            </button>
            {dangSua && <button type="button" className={LOP_NUT} onClick={() => chonGhiChu(null)}>Hủy chỉnh sửa</button>}
          </div>
        </fieldset>
        {loiLuu && <p role="alert" className="text-sm text-rose-800 phong-toi:text-phong-do">{loiLuu}</p>}
        {thongBao && <p role="status" className="text-sm text-emerald-800 phong-toi:text-phong-luc">{thongBao}</p>}
      </form>
      </div>
    </div>
  )
}
