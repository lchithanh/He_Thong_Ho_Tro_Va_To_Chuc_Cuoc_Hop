import BangKiemTraKetThuc from './BangKiemTraKetThuc.jsx'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import MapPin from 'lucide-react/dist/esm/icons/map-pin.mjs'
import Square from 'lucide-react/dist/esm/icons/square.mjs'
import Users from 'lucide-react/dist/esm/icons/users.mjs'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'

export default function DieuHanhPhongHop({
  cheDoSoTay,
  hienDieuHanh,
  xacNhanKetThuc,
  loiLuu,
  LOP_KHUNG,
  mucHienTai,
  hop,
  TEN_HINH_THUC,
  chiXemHoSo,
  dangHop,
  daRoi,
  coMat,
  daTuDiemDanh,
  choThamGia,
  LOP_NUT,
  thaoTac,
  xuLy,
  setTrinhChieu,
  laNguoiDieuHanh,
  setBaoCaoKetThuc,
  setLoiTaiPhien,
  setXacNhanKetThuc,
  baoCaoKetThuc,
  loiTaiPhien,
  laThuKy,
  ghiChuChuaLuu,
  laChuTri,
  moPhien,
  chonMuc,
  setLanKiemTra,
}) {
  return (
    <section
      hidden={cheDoSoTay && !hienDieuHanh && !xacNhanKetThuc && !loiLuu}
      className={
        cheDoSoTay
          ? 'space-y-3 border-t border-slate-200 phong-toi:border-phong-vien p-3'
          : LOP_KHUNG + ' space-y-4 p-4 sm:p-5'
      }
      aria-label="Thông tin phiên họp"
    >
      {mucHienTai.id === 'noi-dung' && (
        <dl className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ['Chủ trì', hop.tenChuTri, Users],
            ['Bắt đầu', hop.thoiGianBatDau && dinhDangNgayGio(hop.thoiGianBatDau), CalendarDays],
            ['Hình thức', TEN_HINH_THUC[hop.loaiHinh], Users],
            ['Địa điểm', hop.tenPhongHop, MapPin],
          ]
            .filter(([, noiDung]) => noiDung)
            .map(([ten, noiDung, Icon]) => (
              <div
                key={ten}
                className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-100 phong-toi:border-phong-vien bg-slate-50 phong-toi:bg-phong-mat-noi p-3"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-100 phong-toi:bg-phong-nhan-xanh text-blue-900 phong-toi:text-phong-xanh">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-xs font-medium text-slate-600 phong-toi:text-phong-chu-phu">
                    {ten}
                  </dt>
                  <dd className="mt-0.5 break-words text-sm font-semibold">{noiDung}</dd>
                </div>
              </div>
            ))}
        </dl>
      )}
      <div
        className={`em-live-attendance-actions flex flex-wrap items-center justify-between gap-3 ${mucHienTai.id === 'noi-dung' ? 'border-t border-slate-100 phong-toi:border-phong-vien pt-3' : ''}`}
      >
        <div aria-live="polite" className="space-y-1 text-sm">
          {chiXemHoSo && !dangHop ? (
            <p className="font-medium text-slate-700 phong-toi:text-phong-chu-phu">
              Cuộc họp đã kết thúc
            </p>
          ) : daRoi ? (
            <p className="font-medium text-amber-900 phong-toi:text-phong-vang">
              Đã rời họp lúc {dinhDangNgayGio(hop.thoiGianRoiCuocHop)}
            </p>
          ) : hop.trangThaiThamDu === 'VANG_MAT' ? (
            <p className="font-medium text-rose-800 phong-toi:text-phong-do">
              {daTuDiemDanh ? 'Đang chờ thư ký đối chiếu. Bạn vẫn được ghi vắng mặt.' : 'Thư ký đã ghi nhận bạn vắng mặt.'}
            </p>
          ) : coMat ? (
            <p className="font-medium text-teal-800 phong-toi:text-phong-luc">Bạn đang có mặt</p>
          ) : daTuDiemDanh ? (
            <p className="font-medium text-blue-900 phong-toi:text-phong-xanh">
              Đã tự điểm danh lúc {dinhDangNgayGio(hop.thoiGianTuDiemDanh)}
            </p>
          ) : (
            <p className="font-medium text-slate-700 phong-toi:text-phong-chu-phu">
              Bạn chưa điểm danh. Tự điểm danh trong cuộc họp sẽ ghi nhận có mặt nếu chưa bị đánh vắng.
            </p>
          )}
          {choThamGia && hop.trangThaiMoi === 'CHO_PHAN_HOI' && (
            <p className="text-slate-600 phong-toi:text-phong-chu-phu">
              Tham gia sẽ đồng thời xác nhận lời mời.
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {choThamGia && (
            <button
              type="button"
              className={LOP_NUT}
              disabled={thaoTac !== null}
              onClick={() => xuLy('tham-gia')}
            >
              {thaoTac === 'tham-gia' ? 'Đang điểm danh…' : 'Tham gia'}
            </button>
          )}
          {dangHop && !chiXemHoSo && (
            <button type="button" className={LOP_NUT} onClick={() => setTrinhChieu(true)}>
              Trình chiếu nội dung
            </button>
          )}
          {dangHop && !chiXemHoSo && laNguoiDieuHanh && !xacNhanKetThuc && (
            <button
              type="button"
              onClick={() => {
                setBaoCaoKetThuc(null)
                setLoiTaiPhien('')
                setXacNhanKetThuc(true)
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-200 phong-toi:border-phong-vien-do px-4 py-2.5 text-sm font-semibold text-rose-800 phong-toi:text-phong-do hover:bg-rose-50 phong-toi:hover:bg-phong-nhan-do"
            >
              <Square size={15} aria-hidden="true" /> Kết thúc cuộc họp
            </button>
          )}
        </div>
      </div>
      {loiLuu && (
        <p role="alert" className="text-sm text-rose-800 phong-toi:text-phong-do">
          {loiLuu}
        </p>
      )}
      {dangHop && !chiXemHoSo && laNguoiDieuHanh && xacNhanKetThuc && (
        <BangKiemTraKetThuc
          baoCao={baoCaoKetThuc}
          loi={loiTaiPhien}
          dangXuLy={thaoTac !== null}
          ghiChuChuaLuu={laThuKy && ghiChuChuaLuu}
          laChuTri={laChuTri}
          onMoPhien={moPhien}
          onMoSoThuKy={
            laThuKy
              ? () => {
                  setXacNhanKetThuc(false)
                  chonMuc('ghi-chu')
                }
              : undefined
          }
          onTaiLai={() => setLanKiemTra((n) => n + 1)}
          onDong={() => setXacNhanKetThuc(false)}
          onXacNhan={() => xuLy('ket-thuc')}
        />
      )}
    </section>
  )
}
