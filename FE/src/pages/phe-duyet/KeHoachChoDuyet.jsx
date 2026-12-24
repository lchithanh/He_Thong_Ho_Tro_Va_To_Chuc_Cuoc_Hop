import NutBam from '../../components/giao-dien/NutBam.jsx'
import { ChoDuLieu } from '../../components/TrangThaiCho.jsx'
import { useEffect, useState } from 'react'
import ChevronRight from 'lucide-react/dist/esm/icons/chevron-right.mjs'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import Clock from 'lucide-react/dist/esm/icons/clock.mjs'
import FileClock from 'lucide-react/dist/esm/icons/file-clock.mjs'
import { LocHoSo, NhanHoSo, TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { khopTuKhoa, LOP_NUT_CHINH, LOP_THE } from '../../components/giaoDienPhongHop.js'
import { dinhDangNgayGio, khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { layKeHoachChoToiDuyet } from '../../api/cuocHopApi.js'
import ChiTietKeHoachChoDuyet from './ChiTietKeHoachChoDuyet.jsx'

const TEN_CAP = { TRUONG_PHONG: 'Trưởng phòng', TRUONG_NHOM: 'Tổ trưởng', LANH_DAO: 'Lãnh đạo' }
const CAC_CAP = [['tat-ca', 'Tất cả'], ...Object.entries(TEN_CAP)]

export default function KeHoachChoDuyet({ token, cuocHopCanDuyet }) {
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [loi, setLoi] = useState('')
  const [lanTai, setLanTai] = useState(0)
  const [tuKhoa, setTuKhoa] = useState('')
  const [boLoc, setBoLoc] = useState('tat-ca')
  const [khoangNgay, setKhoangNgay] = useState({})
  const [thuTu, setThuTu] = useState('mac-dinh')
  const [yeuCauDaChon, setYeuCauDaChon] = useState(undefined)
  const [thongBao, setThongBao] = useState('')
  const yeuCauMoTuHoSo =
    cuocHopCanDuyet == null
      ? null
      : danhSach?.find((muc) => String(muc.cuocHopId) === String(cuocHopCanDuyet))
  const yeuCauDangXem = yeuCauDaChon === undefined ? yeuCauMoTuHoSo : yeuCauDaChon
  const daLoc = danhSach?.filter(
    (muc) =>
      (boLoc === 'tat-ca' || muc.capPheDuyet === boLoc) &&
      khopTuKhoa(muc.tieuDe, tuKhoa) &&
      khopKhoangNgay(muc.thoiGianTrinh, khoangNgay),
  )
  const coBoLoc = Boolean(tuKhoa || boLoc !== 'tat-ca' || khoangNgay.tuNgay || khoangNgay.denNgay)
  const cacCapCoSoLuong = CAC_CAP.map(([ma, ten]) => [
    ma,
    ten,
    danhSach?.filter((muc) => ma === 'tat-ca' || muc.capPheDuyet === ma).length,
  ])
  const danhSachHienThi =
    thuTu === 'mac-dinh'
      ? daLoc
      : daLoc?.slice().sort((a, b) => {
          const dau = Date.parse(a.thoiGianTrinh),
            sau = Date.parse(b.thoiGianTrinh)
          if (!Number.isFinite(dau)) return Number.isFinite(sau) ? 1 : 0
          if (!Number.isFinite(sau)) return -1
          return thuTu === 'cu-nhat' ? dau - sau : sau - dau
        })

  useEffect(() => {
    const controller = new AbortController()
    layKeHoachChoToiDuyet(token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setDanhSach(duLieu)
        setLoi('')
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoi(error.message)
      })
    return () => controller.abort()
  }, [token, phienDongBo, lanTai])

  function moChiTiet(keHoach) {
    setYeuCauDaChon(keHoach)
    setThongBao('')
  }

  if (yeuCauDangXem) {
    return (
      <ChiTietKeHoachChoDuyet
        key={yeuCauDangXem.yeuCauPheDuyetId}
        keHoach={yeuCauDangXem}
        token={token}
        onDong={() => setYeuCauDaChon(null)}
        onDaXuLy={(id, noiDung) => {
          setDanhSach((ds) => ds?.filter((muc) => muc.yeuCauPheDuyetId !== id))
          setYeuCauDaChon(null)
          setThongBao(noiDung)
        }}
      />
    )
  }

  return (
    <section className={LOP_THE + ' em-approval-workspace space-y-4'}>
      <TieuDeHoSo
        Icon={FileClock}
        cap="h2"
        phu={danhSach && `${danhSach.length} hồ sơ được giao cho bạn`}
      >
        Kế hoạch và lịch chờ duyệt
      </TieuDeHoSo>
      {thongBao && (
        <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
          {thongBao}
        </p>
      )}
      {!loi &&
        danhSach &&
        cuocHopCanDuyet != null &&
        yeuCauDaChon === undefined &&
        !yeuCauMoTuHoSo && (
          <p role="status" className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
            Cuộc họp này hiện không có yêu cầu chờ bạn duyệt.
          </p>
        )}
      {loi && (
        <div className="space-y-2 rounded-lg bg-rose-50 p-3">
          <p role="alert" className="text-sm text-rose-900">
            {loi}
          </p>
          <NutBam type="button" kieu="phu" onClick={() => setLanTai((lan) => lan + 1)}>
            Tải lại hồ sơ
          </NutBam>
        </div>
      )}
      {!loi && danhSach == null && <ChoDuLieu>Đang tải kế hoạch…</ChoDuLieu>}
      {Boolean(danhSach?.length) && (
        <div className="em-approval-filters">
          <LocHoSo
            tuKhoa={tuKhoa}
            onTuKhoa={setTuKhoa}
            nhanTim="Tìm theo tên cuộc họp"
            boLoc={boLoc}
            onBoLoc={setBoLoc}
            cacMuc={cacCapCoSoLuong}
            khoangNgay={khoangNgay}
            onKhoangNgay={setKhoangNgay}
            tenKhoangNgay="Ngày trình duyệt"
          />
          <div className="em-approval-results">
            <span role="status">
              Hiển thị <strong>{daLoc?.length ?? 0}</strong> / {danhSach.length} hồ sơ
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {coBoLoc && (
                <NutBam
                  type="button"
                  kieu="phu"
                  onClick={() => {
                    setTuKhoa('')
                    setBoLoc('tat-ca')
                    setKhoangNgay({})
                  }}
                >
                  Xóa bộ lọc
                </NutBam>
              )}
              <label className="flex flex-wrap items-center gap-2 text-sm">
                Sắp xếp
                <select
                  className="rounded-lg border border-slate-300 px-3 py-2 phong-toi:truong-phong-hop"
                  value={thuTu}
                  onChange={(event) => setThuTu(event.target.value)}
                >
                  <option value="mac-dinh">Mặc định</option>
                  <option value="cu-nhat">Trình lâu nhất</option>
                  <option value="moi-nhat">Trình gần nhất</option>
                </select>
              </label>
            </div>
          </div>
        </div>
      )}
      {!loi && daLoc?.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-600">
          {danhSach.length
            ? 'Không tìm thấy hồ sơ phù hợp.'
            : 'Hiện chưa có kế hoạch được giao cho bạn duyệt.'}
        </p>
      )}
      {Boolean(daLoc?.length) && (
        <ul className="em-approval-list">
          {danhSachHienThi.map((keHoach) => (
            <li
              key={keHoach.yeuCauPheDuyetId}
              className="em-record-row em-approval-record flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <span className="em-approval-record-icon" aria-hidden="true">
                <FileClock size={21} />
              </span>
              <div className="min-w-0 flex-1 basis-64 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <NhanHoSo mau="vang">Chờ bạn duyệt</NhanHoSo>
                  {TEN_CAP[keHoach.capPheDuyet] && (
                    <NhanHoSo>{TEN_CAP[keHoach.capPheDuyet]}</NhanHoSo>
                  )}
                </div>
                <h3 className="wrap-anywhere font-semibold text-base">{keHoach.tieuDe}</h3>
                {keHoach.thoiGianBatDau && (
                  <p className="flex items-start gap-2 text-sm text-slate-700 phong-toi:text-phong-chu-phu">
                    <CalendarDays size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      Lịch gửi duyệt · {dinhDangNgayGio(keHoach.thoiGianBatDau)}
                      {keHoach.thoiGianKetThuc && ` – ${dinhDangNgayGio(keHoach.thoiGianKetThuc)}`}
                    </span>
                  </p>
                )}
                {keHoach.thoiGianTrinh && (
                  <p className="flex items-center gap-2 text-xs text-slate-600 phong-toi:text-phong-chu-phu">
                    <Clock size={15} aria-hidden="true" /> Trình lúc{' '}
                    {dinhDangNgayGio(keHoach.thoiGianTrinh)}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => moChiTiet(keHoach)}
                className={LOP_NUT_CHINH + ' em-approval-open'}
              >
                Xem hồ sơ <ChevronRight size={17} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
