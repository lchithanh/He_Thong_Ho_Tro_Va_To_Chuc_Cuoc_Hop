import NutBam from '../../components/giao-dien/NutBam.jsx'
import GoiYLich from '../../components/GoiYLich.jsx'
import { maNgay } from '../../lich-hop/lichHopHienThi.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { LOP_NUT_PHU } from '../../components/giaoDienPhongHop.js'

export default function BieuMauDeXuatLich({
  formLich,
  xuLyTaoLich,
  cuocHopId,
  token,
  gioBatDau,
  ngayChon,
  ngayMacDinh,
  thoiLuongDuKienPhut,
  setGioBatDau,
  setGioKetThuc,
  setPhongHopId,
  thongTinDeXuat,
  dangLuu,
  dungKhungGioDeXuat,
  dienNgayVaoForm,
  LOP_TRUONG,
  gioKetThuc,
  hopTrucTiep,
  phongHopId,
  phongHienTai,
  loiPhongHienTai,
  TRANG_THAI_PHONG,
  phongDangChon,
  loiLuu,
  thongBao,
  coKhoangGio,
  phongHopLe,
}) {
  return (
    <form
      ref={formLich}
      onSubmit={xuLyTaoLich}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-4"
    >
      <GoiYLich
        key={cuocHopId}
        cuocHopId={cuocHopId}
        token={token}
        ngay={
          gioBatDau?.slice(0, 10) || (ngayChon instanceof Date ? maNgay(ngayChon) : ngayMacDinh)
        }
        thoiLuong={thoiLuongDuKienPhut}
        onChon={(m) => {
          setGioBatDau(m.batDau.slice(0, 16))
          setGioKetThuc(m.ketThuc.slice(0, 16))
          setPhongHopId(m.phongHopId ? String(m.phongHopId) : '')
        }}
      />
      {thongTinDeXuat?.khungGioDeXuat?.length > 0 && (
        <div className="space-y-2 rounded-xl border border-blue-100 bg-blue-50 p-3">
          <p className="text-sm font-semibold text-blue-950">Khung giờ người đề xuất gợi ý</p>
          <div className="flex flex-wrap gap-2">
            {thongTinDeXuat.khungGioDeXuat.map((batDau, i) => (
              <button
                key={`${batDau}/${i}`}
                type="button"
                className={LOP_NUT_PHU + ' bg-white'}
                disabled={dangLuu}
                onClick={() => dungKhungGioDeXuat(batDau)}
              >
                Dùng {dinhDangNgayGio(batDau)}
              </button>
            ))}
          </div>
          {thoiLuongDuKienPhut > 0 && (
            <p className="text-xs text-slate-700">Thời lượng dự kiến {thoiLuongDuKienPhut} phút</p>
          )}
        </div>
      )}
      {ngayChon && (
        <NutBam type="button" onClick={dienNgayVaoForm} disabled={dangLuu} kieu="phu">
          Dùng ngày đang chọn trên lịch
        </NutBam>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Bắt đầu
          <input
            name="thoiGianBatDau"
            type="datetime-local"
            value={gioBatDau}
            onChange={(event) => setGioBatDau(event.target.value)}
            required
            className={LOP_TRUONG}
          />
        </label>

        <label className="block text-sm font-medium">
          Kết thúc
          <input
            name="thoiGianKetThuc"
            type="datetime-local"
            value={gioKetThuc}
            onChange={(event) => setGioKetThuc(event.target.value)}
            required
            className={LOP_TRUONG}
          />
        </label>
      </div>

      {hopTrucTiep && (
        <div className="space-y-3">
          <label className="block text-sm font-medium">
            Phòng họp
            <select
              name="phongHopId"
              value={phongHopId}
              required
              className={LOP_TRUONG}
              onChange={(event) => setPhongHopId(event.target.value)}
              disabled={!phongHienTai?.length || dangLuu || Boolean(loiPhongHienTai)}
            >
              <option value="">Chọn phòng họp</option>
              {phongHienTai?.map((phong) => (
                <option
                  key={phong.phongHopId}
                  value={phong.phongHopId}
                  disabled={phong.trangThai !== 'SAN_SANG' || phong.trungLich === true}
                >
                  {phong.tenPhongHop} · {TRANG_THAI_PHONG[phong.trangThai] ?? phong.trangThai}
                  {phong.trungLich === true
                    ? ' · Trùng lịch'
                    : phong.trungLich === false
                      ? ' · Còn trống'
                      : ''}
                </option>
              ))}
            </select>
          </label>
          {loiPhongHienTai ? (
            <p role="alert" className="text-sm text-red-800">
              {loiPhongHienTai}
            </p>
          ) : !phongHienTai ? (
            <p role="status" className="text-sm text-slate-600">
              Đang tải thông tin phòng…
            </p>
          ) : (
            phongHienTai.length === 0 && (
              <p className="text-sm text-slate-600">Chưa có phòng họp.</p>
            )
          )}
          {phongDangChon && (
            <dl className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm sm:grid-cols-2">
              {[
                ['Tên phòng', phongDangChon.tenPhongHop],
                ['Vị trí', phongDangChon.viTri],
                [
                  'Sức chứa',
                  phongDangChon.sucChua == null ? null : `${phongDangChon.sucChua} người`,
                ],
                [
                  'Trạng thái phòng',
                  TRANG_THAI_PHONG[phongDangChon.trangThai] ?? phongDangChon.trangThai,
                ],
                [
                  'Khung giờ đã chọn',
                  phongDangChon.trungLich == null
                    ? 'Chọn giờ bắt đầu và kết thúc để kiểm tra'
                    : phongDangChon.trungLich
                      ? 'Trùng lịch đã xác nhận'
                      : 'Còn trống',
                ],
                ['Mô tả', phongDangChon.moTa],
              ].map(([nhan, giaTri]) => (
                <div key={nhan}>
                  <dt className="font-semibold">{nhan}</dt>
                  <dd className="mt-0.5 break-words text-slate-700">
                    {giaTri || 'Chưa có thông tin'}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}

      {loiLuu && (
        <p role="alert" className="text-sm text-red-800">
          {loiLuu}
        </p>
      )}
      {thongBao && (
        <p role="status" className="text-sm text-emerald-800">
          {thongBao}
        </p>
      )}

      <NutBam
        type="submit"
        disabled={
          dangLuu || !coKhoangGio || (hopTrucTiep && (!phongHopLe || Boolean(loiPhongHienTai)))
        }
        kieu="chinh"
      >
        {dangLuu ? 'Đang lưu…' : 'Lưu lịch đề xuất'}
      </NutBam>
    </form>
  )
}
