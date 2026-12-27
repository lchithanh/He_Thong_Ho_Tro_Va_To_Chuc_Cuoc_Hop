import NutBam from '../../components/giao-dien/NutBam.jsx'
import { canhBaoPhongLich } from '../../lich-hop/lichHopHienThi.js'
import { LOP_CHU_PHU, LOP_TRUONG } from '../../components/giaoDienPhongHop.js'

export default function BieuMauDoiLich({
  gui,
  KhungGio,
  lich,
  loaiHinh,
  laSuaLich,
  dangGui,
  batDau,
  doiBatDau,
  ketThuc,
  setDaChinhKetThuc,
  setKetThuc,
  coPhong,
  phongId,
  dsPhong,
  setPhongId,
  loiPhong,
  hopLe,
  phongChon,
  loi,
  onDong,
  phongHopLe,
}) {
  return (
    <form onSubmit={gui} className="space-y-4">
      <KhungGio nhan="Lịch hiện tại" lich={lich} loaiHinh={loaiHinh} />
      <p className={LOP_CHU_PHU}>
        {laSuaLich
          ? 'Có thể giữ nguyên giờ và chọn phòng khác. Lưu xong, vào Lịch và kế hoạch để trình lại.'
          : 'Có thể đổi giờ hoặc phòng. Người được mời sẽ nhận đề xuất để phản hồi.'}
      </p>
      <fieldset disabled={dangGui} className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 font-medium">
          <span>Giờ bắt đầu mới</span>
          <input
            type="datetime-local"
            name="thoiGianBatDau"
            value={batDau}
            required
            onChange={(event) => doiBatDau(event.target.value)}
            className={LOP_TRUONG}
          />
        </label>
        <label className="space-y-1 font-medium">
          <span>Giờ kết thúc mới</span>
          <input
            type="datetime-local"
            name="thoiGianKetThuc"
            value={ketThuc}
            required
            className={LOP_TRUONG}
            onChange={(event) => {
              setDaChinhKetThuc(Boolean(event.target.value))
              setKetThuc(event.target.value)
            }}
          />
        </label>
        {coPhong && (
          <div className="space-y-1 sm:col-span-2">
            <label className="block space-y-1 font-medium">
              <span>Phòng họp</span>
              <select
                value={phongId}
                required
                disabled={!dsPhong}
                className={LOP_TRUONG}
                onChange={(event) => setPhongId(event.target.value)}
              >
                <option value="">Chọn phòng</option>
                {!dsPhong && phongId && (
                  <option value={phongId}>{lich.tenPhongHop || 'Phòng đã chọn'}</option>
                )}
                {dsPhong?.map((phong) => (
                  <option
                    key={phong.phongHopId}
                    value={phong.phongHopId}
                    disabled={phong.trangThai !== 'SAN_SANG' || phong.trungLich !== false}
                  >
                    {phong.tenPhongHop}
                    {phong.viTri ? ` · ${phong.viTri}` : ''}
                    {phong.trungLich
                      ? ' · Trùng lịch đã xác nhận'
                      : phong.trangThai === 'SAN_SANG'
                        ? ' · Còn trống'
                        : ' · Không sẵn sàng'}
                  </option>
                ))}
              </select>
            </label>
            {loiPhong ? (
              <p role="alert" className="text-red-800 phong-toi:text-phong-do">
                {loiPhong}
              </p>
            ) : !hopLe ? (
              <p className={LOP_CHU_PHU}>Chọn khoảng giờ còn hiệu lực để kiểm tra phòng.</p>
            ) : !dsPhong ? (
              <p role="status" className={LOP_CHU_PHU}>
                Đang kiểm tra lịch phòng…
              </p>
            ) : phongChon?.trungLich ? (
              <p role="status" className={LOP_CHU_PHU}>
                Phòng đã có lịch xác nhận trong khoảng giờ này.
              </p>
            ) : null}
          </div>
        )}
        {!laSuaLich && (
          <label className="space-y-1 font-medium sm:col-span-2">
            <span>Hạn phản hồi</span>
            <input type="datetime-local" name="hanPhanHoi" className={LOP_TRUONG} />
            <span className="block text-sm font-normal text-slate-600">
              Bỏ trống để hệ thống tự chọn hạn. Nếu giờ cũ đã qua, hạn được tính theo lịch mới.
            </span>
          </label>
        )}
        {!laSuaLich && (
          <fieldset className="em-reschedule-audience sm:col-span-2">
            <legend className="font-semibold text-sm">Phản hồi lịch mới theo loại tham dự</legend>
            <label className="flex cursor-pointer items-start gap-3">
              <input type="radio" name="chiThongBaoThanhVien" value="false" defaultChecked />
              <span>
                <strong>Người chưa phân loại cũng cần phản hồi</strong>
                <small>
                  Chủ trì, khách ngoài và thành viên bắt buộc cần phản hồi. Thư ký tạo đề xuất chỉ
                  theo dõi tiến độ.
                </small>
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3">
              <input type="radio" name="chiThongBaoThanhVien" value="true" />
              <span>
                <strong>Người chưa phân loại chỉ nhận thông báo</strong>
                <small>
                  Chỉ áp dụng với lời mời cũ chưa phân loại; chủ trì, khách ngoài và người bắt buộc
                  vẫn phản hồi. Thư ký tạo đề xuất không cần phản hồi.
                </small>
              </span>
            </label>
          </fieldset>
        )}
        <label className="space-y-1 font-medium sm:col-span-2">
          <span>{laSuaLich ? 'Ghi chú cập nhật' : 'Lý do dời lịch'}</span>
          <textarea
            name="lyDoThayDoi"
            rows={2}
            maxLength={500}
            required={!laSuaLich}
            className={LOP_TRUONG}
            defaultValue={
              canhBaoPhongLich(lich)
                ? `${canhBaoPhongLich(lich)}. Cần bố trí phòng hoặc thời gian thay thế.`
                : ''
            }
          />
        </label>
      </fieldset>
      {loi && (
        <p role="alert" className="text-red-800 phong-toi:text-phong-do">
          {loi}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <NutBam type="button" onClick={onDong} disabled={dangGui} kieu="phu">
          Đóng
        </NutBam>
        <NutBam type="submit" disabled={dangGui || !hopLe || (coPhong && !phongHopLe)} kieu="chinh">
          {dangGui ? 'Đang lưu…' : laSuaLich ? 'Lưu lịch đề xuất' : 'Gửi lấy phản hồi'}
        </NutBam>
      </div>
    </form>
  )
}
