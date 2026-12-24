import NutBam from '../../components/giao-dien/NutBam.jsx'
import PhanTrangCuocHop from '../../components/PhanTrangCuocHop.jsx'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import Mail from 'lucide-react/dist/esm/icons/mail.mjs'
import MapPin from 'lucide-react/dist/esm/icons/map-pin.mjs'
import Users from 'lucide-react/dist/esm/icons/users.mjs'
import { LocKhoangNgay, TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_CHU_PHU, LOP_NUT_PHU, LOP_THE } from '../../components/giaoDienPhongHop.js'
import {
  trangThaiHienThi,
  khopLocLoiMoi,
  coTheDoiPhanHoiLoiMoi,
} from '../../utils/trangThaiLichMoi.js'

export default function DanhSachLoiMoi({
  setLanTai,
  CAC_LOC,
  boLoc,
  setBoLoc,
  TRANG_THAI,
  danhSach,
  tuKhoa,
  setTuKhoa,
  locLoai,
  setLocLoai,
  khoangNgay,
  setKhoangNgay,
  loi,
  LOP_LOI,
  loiDoi,
  daLoc,
  dichThongBao,
  NhanLoiMoi,
  NhanLoaiThamDu,
  LichSuPhanHoi,
  CanhBaoHuyLich,
  moTaLich,
  HINH_THUC,
  dangDoi,
  xacNhanLai,
  moTrang,
}) {
  return (
    <section className={LOP_THE + ' space-y-4'}>
      <TieuDeHoSo
        Icon={Mail}
        cap="h2"
        thaoTac={
          <NutBam type="button" kieu="phu" onClick={() => setLanTai((lan) => lan + 1)}>
            Tải lại
          </NutBam>
        }
      >
        Lời mời họp của tôi
      </TieuDeHoSo>
      <div
        role="group"
        aria-label="Lọc lời mời theo trạng thái"
        className="em-filter-bar flex flex-wrap gap-1.5 border-b border-[var(--em-border)] pb-2.5"
      >
        {CAC_LOC.map((ma) => (
          <button
            type="button"
            key={ma}
            aria-pressed={boLoc === ma}
            onClick={() => setBoLoc(ma)}
            className="em-filter-option inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
          >
            {ma === 'DA_HUY'
              ? 'Đã hủy / thu hồi'
              : ma === 'TU_CHOI'
                ? 'Từ chối / xin vắng'
                : (TRANG_THAI[ma]?.ten ?? 'Tất cả')}
            {danhSach && (
              <span aria-hidden="true" className="tabular-nums">
                {ma === 'tat-ca'
                  ? danhSach.length
                  : danhSach.filter((muc) => khopLocLoiMoi(muc, ma)).length}
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-xs font-medium">
          Tìm theo tên cuộc họp
          <input
            type="search"
            className={LOP_NUT_PHU}
            value={tuKhoa}
            placeholder="Tên cuộc họp"
            onChange={(event) => setTuKhoa(event.target.value)}
          />
        </label>
        <label className="grid gap-1 text-xs font-medium">
          Loại tham dự
          <select
            className={LOP_NUT_PHU}
            value={locLoai}
            onChange={(e) => setLocLoai(e.target.value)}
          >
            <option value="">Tất cả</option>
            <option value="BAT_BUOC">Bắt buộc tham dự</option>
            <option value="NAM_THONG_TIN">Nắm thông tin</option>
            <option value="CHUA_PHAN_LOAI">Chưa phân loại</option>
          </select>
        </label>
        <LocKhoangNgay khoangNgay={khoangNgay} onKhoangNgay={setKhoangNgay} ten="Ngày họp" />
      </div>
      {loi && (
        <p role="alert" className={LOP_LOI}>
          {loi}
        </p>
      )}
      {loiDoi && (
        <p role="alert" className={LOP_LOI}>
          {loiDoi}
        </p>
      )}
      {!loi && !danhSach && (
        <p role="status" className={LOP_CHU_PHU}>
          Đang tải lời mời…
        </p>
      )}
      {!loi && daLoc?.length === 0 && (
        <p className={LOP_CHU_PHU}>
          {boLoc === 'CHO_PHAN_HOI'
            ? 'Bạn chưa có lời mời chờ phản hồi.'
            : 'Chưa có lời mời trong mục này.'}
        </p>
      )}
      <PhanTrangCuocHop key={JSON.stringify([boLoc, tuKhoa, khoangNgay, locLoai])} danhSach={daLoc}>
        {(ds) => (
          <ul className="space-y-3">
            {ds.map((muc) => (
              <li
                key={muc.cuocHopId}
                className={
                  'em-flow-card em-invitation space-y-3' +
                  (String(muc.cuocHopId) === String(dichThongBao?.cuocHopId)
                    ? ' em-invitation-target'
                    : '')
                }
              >
                <TieuDeHoSo
                  Icon={CalendarDays}
                  phu={'Họp theo lời mời'}
                  thaoTac={
                    <NhanLoiMoi trangThai={trangThaiHienThi(muc)} loaiPhanHoi={muc.loaiPhanHoi} />
                  }
                >
                  {muc.tieuDe}
                </TieuDeHoSo>
                <NhanLoaiThamDu loai={muc.loaiThamDu} />
                <LichSuPhanHoi loiMoi={muc} />
                <CanhBaoHuyLich loiMoi={muc} />
                {trangThaiHienThi(muc) === 'TAM_DUNG' && (
                  <p className="em-reschedule-info">
                    Chưa thể phản hồi lời mời. Hãy theo dõi lịch đang được cập nhật.
                  </p>
                )}
                <ul className="em-flow-facts flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700">
                  <li className="flex items-center gap-2">
                    <CalendarDays size={16} aria-hidden="true" />
                    {muc.trangThaiLich === 'DA_HUY' || muc.trangThaiCuocHop === 'DA_HUY'
                      ? 'Không còn lịch có hiệu lực'
                      : moTaLich(muc)}
                  </li>
                  {(muc.tenPhongHop || HINH_THUC[muc.loaiHinh]) && (
                    <li className="flex items-center gap-2">
                      <MapPin size={16} aria-hidden="true" />
                      {muc.tenPhongHop || HINH_THUC[muc.loaiHinh]}
                    </li>
                  )}
                  {muc.tenNguoiChuTri && (
                    <li className="flex items-center gap-2">
                      <Users size={16} aria-hidden="true" />
                      {muc.tenNguoiChuTri}
                    </li>
                  )}
                </ul>
                {muc.trangThaiMoi === 'TU_CHOI' && coTheDoiPhanHoiLoiMoi(muc) && (
                  <NutBam
                    type="button"
                    kieu="chinh"
                    disabled={dangDoi != null}
                    onClick={() => xacNhanLai(muc)}
                  >
                    {dangDoi === muc.cuocHopId ? 'Đang gửi…' : 'Xác nhận tham dự lại'}
                  </NutBam>
                )}
                {muc.coTheXemChiTiet && (
                  <NutBam
                    type="button"
                    kieu="chinh"
                    onClick={() => moTrang({ loai: 'loi-moi', muc })}
                  >
                    {muc.trangThaiMoi === 'CHO_PHAN_HOI' && muc.coThePhanHoi !== false
                      ? 'Mở và phản hồi'
                      : 'Xem lời mời'}
                  </NutBam>
                )}
              </li>
            ))}
          </ul>
        )}
      </PhanTrangCuocHop>
    </section>
  )
}
