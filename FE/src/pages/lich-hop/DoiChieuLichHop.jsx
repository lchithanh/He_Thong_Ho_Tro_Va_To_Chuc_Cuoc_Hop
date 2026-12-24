import NutBam from '../../components/giao-dien/NutBam.jsx'
import { useEffect, useState } from 'react'
import { layDanhSachLichHop, layLichBanPhong } from '../../api/cuocHopApi.js'
import { NhanHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_CHU_PHU, LOP_NOI, LOP_TRUONG } from '../../components/giaoDienPhongHop.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'

export default function DoiChieuLichHop({
  cuocHopId,
  token,
  coPhong,
  phongId,
  batDau,
  ketThuc,
  phongDangChon,
}) {
  const [ngayRieng, setNgayRieng] = useState('')
  const [chiPhongChon, setChiPhongChon] = useState(false)
  const [lanTai, setLanTai] = useState(0)
  const [ketQua, setKetQua] = useState(null)
  const ngay = ngayRieng || batDau.slice(0, 10)
  const khoa = coPhong ? ngay : 'ca-nhan'
  useEffect(() => {
    if (coPhong && !ngay) return
    const controller = new AbortController()
    const tai = coPhong
      ? layLichBanPhong(cuocHopId, token, ngay, controller.signal)
      : layDanhSachLichHop(token, controller.signal)
    tai
      .then((ds) => {
        if (!controller.signal.aborted) setKetQua({ khoa, ds })
      })
      .catch((loi) => {
        if (!controller.signal.aborted) setKetQua({ khoa, loi: loi.message })
      })
    return () => controller.abort()
  }, [coPhong, cuocHopId, token, khoa, ngay, lanTai])

  const duLieu = ketQua?.khoa === khoa ? ketQua : null
  const danhSach = coPhong
    ? duLieu?.ds
    : duLieu?.ds
        .filter(
          (muc) =>
            muc.trangThai === 'DA_XAC_NHAN' &&
            muc.thoiGianKetThuc > ngay + 'T00:00' &&
            muc.thoiGianBatDau.slice(0, 10) <= ngay,
        )
        .map((muc) => ({
          batDau: muc.thoiGianBatDau,
          ketThuc: muc.thoiGianKetThuc,
          tenPhongHop: muc.tenPhongHop,
          tieuDe: muc.tieuDeCuocHop,
          lichCuaHoSo: muc.cuocHopId === cuocHopId,
        }))
  const hienThi = danhSach?.filter(
    (lich) => !coPhong || !chiPhongChon || !phongId || String(lich.phongHopId) === phongId,
  )
  return (
    <aside className={LOP_NOI + ' min-w-0 self-start space-y-3'} aria-label="Đối chiếu lịch họp">
      <h3 className="font-bold">{coPhong ? 'Lịch sử dụng phòng' : 'Lịch họp của tôi'}</h3>
      <label className="block text-sm font-medium">
        Ngày xem lịch
        <input
          aria-label="Ngày xem lịch"
          type="date"
          className={LOP_TRUONG + ' mt-1'}
          value={ngay}
          onChange={(event) => setNgayRieng(event.target.value)}
        />
      </label>
      {coPhong && phongId && (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={chiPhongChon}
            onChange={(event) => setChiPhongChon(event.target.checked)}
          />
          Chỉ xem {phongDangChon?.tenPhongHop || 'phòng đang chọn'}
        </label>
      )}
      {duLieu?.loi && (
        <div role="alert" className="space-y-2 text-sm text-rose-800 phong-toi:text-phong-do">
          <p>{duLieu.loi}</p>
          <NutBam type="button" kieu="phu" onClick={() => setLanTai((lan) => lan + 1)}>
            Tải lại
          </NutBam>
        </div>
      )}
      {!duLieu && (
        <p role="status" className={LOP_CHU_PHU}>
          Đang tải lịch…
        </p>
      )}
      {hienThi?.length === 0 && (
        <p className={LOP_CHU_PHU}>Chưa có lịch đã xác nhận trong ngày này.</p>
      )}
      {hienThi?.length > 0 && (
        <ul className="max-h-[24rem] space-y-2 overflow-y-auto">
          {hienThi.map((lich, index) => {
            const trung =
              !lich.lichCuaHoSo &&
              (!coPhong || String(lich.phongHopId) === phongId) &&
              Date.parse(lich.batDau) < Date.parse(ketThuc) &&
              Date.parse(lich.ketThuc) > Date.parse(batDau)
            return (
              <li
                key={`${lich.phongHopId}-${lich.batDau}-${index}`}
                className={`rounded-lg border p-2.5 text-sm ${trung ? 'border-rose-300 bg-rose-50 phong-toi:border-phong-vien-do phong-toi:bg-phong-nhan-do' : 'border-slate-200 phong-toi:border-phong-vien'}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <strong>{lich.tieuDe || lich.tenPhongHop || 'Cuộc họp trực tuyến'}</strong>
                  {lich.lichCuaHoSo && <NhanHoSo mau="xanh">Lịch của hồ sơ</NhanHoSo>}
                  {trung && <NhanHoSo mau="do">Trùng giờ</NhanHoSo>}
                </div>
                <p className="mt-1 tabular-nums">
                  {dinhDangNgayGio(lich.batDau)} – {dinhDangNgayGio(lich.ketThuc)}
                </p>
              </li>
            )
          })}
        </ul>
      )}
      {ngayRieng && ngayRieng !== batDau.slice(0, 10) && (
        <NutBam type="button" kieu="phu" onClick={() => setNgayRieng('')}>
          Về ngày đang nhập
        </NutBam>
      )}
    </aside>
  )
}
