import { ChoDuLieu } from '../../components/TrangThaiCho.jsx'
import { uuTienCuocHop } from '../../layouts/dieuHuongTheoViec.js'
import { LocHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { khopTuKhoa } from '../../components/giaoDienPhongHop.js'
import { dinhDangNgayGio, khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'
import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { layBienBanChoToiPhatHanh } from '../../api/bienBanApi.js'
import VanBanCuaHoSo from '../van-ban/VanBanCuaHoSo.jsx'

export default function BienBanChoPhatHanh({ dichThongBao, token }) {
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [tuKhoa, setTuKhoa] = useState('')
  const [khoangNgay, setKhoangNgay] = useState({})
  const daLoc = uuTienCuocHop(danhSach, dichThongBao?.cuocHopId)?.filter(
    (muc) =>
      khopTuKhoa([muc.tieuDe, muc.tieuDeCuocHop].filter(Boolean).join(' '), tuKhoa) &&
      khopKhoangNgay(muc.ngayDuyet, khoangNgay),
  )
  const [dangMo, setDangMo] = useState({})
  const [loi, setLoi] = useState('')
  const [thongBao, setThongBao] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    layBienBanChoToiPhatHanh(token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) setDanhSach(duLieu)
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoi(error.message)
      })
    return () => controller.abort()
  }, [token, phienDongBo])

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-semibold">Biên bản chờ phát hành</h2>
      {loi && (
        <p role="alert" className="text-sm text-red-800">
          {loi}
        </p>
      )}
      {thongBao && (
        <p role="status" className="text-sm text-emerald-800">
          {thongBao}
        </p>
      )}
      {danhSach === null && !loi && <ChoDuLieu>Đang tải danh sách biên bản…</ChoDuLieu>}
      {danhSach?.length === 0 && (
        <p className="text-sm text-slate-600">Chưa có biên bản chờ bạn phát hành.</p>
      )}
      {danhSach?.length > 0 && (
        <LocHoSo
          tuKhoa={tuKhoa}
          onTuKhoa={setTuKhoa}
          nhanTim="Tìm biên bản hoặc tên cuộc họp"
          cacMuc={[]}
          khoangNgay={khoangNgay}
          onKhoangNgay={setKhoangNgay}
          tenKhoangNgay="Ngày duyệt biên bản"
        />
      )}
      {danhSach?.length > 0 && !daLoc.length && <p>Không tìm thấy biên bản phù hợp.</p>}
      {daLoc?.map((muc) => (
        <details
          key={muc.bienBanId}
          className="space-y-3 rounded-lg border border-slate-200 p-4"
          onToggle={(event) => {
            const mo = event.currentTarget.open
            setDangMo((hienTai) => ({ ...hienTai, [muc.bienBanId]: mo }))
          }}
        >
          <summary className="cursor-pointer font-semibold">
            {muc.tieuDeCuocHop || muc.tieuDe}
            <span className="ml-3 text-sm font-normal text-slate-600">
              Đã duyệt · {dinhDangNgayGio(muc.ngayDuyet)}
            </span>
          </summary>
          {dangMo[muc.bienBanId] && (
            <div className="mt-4">
              <VanBanCuaHoSo
                loai="bien-ban"
                cuocHopId={muc.cuocHopId}
                token={token}
                choPhepXuLy
                onPhatHanh={() => {
                  setDanhSach((hienTai) =>
                    hienTai.filter((bienBan) => bienBan.bienBanId !== muc.bienBanId),
                  )
                  setThongBao('Đã phát hành biên bản cuộc họp.')
                }}
              />
            </div>
          )}
        </details>
      ))}
    </section>
  )
}
