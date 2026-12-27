import { TEN_TRANG_THAI_MOI, TEN_VAI_TRO } from './hienThiThanhVien.js'
import { NhanLoai } from './NhanLoai.jsx'
import { mauTrangThaiMoi } from './hienThiThanhVien.js'
import { coTheMoiLaiLoiMoi } from '../../utils/trangThaiLichMoi.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import Building2 from 'lucide-react/dist/esm/icons/building-2.mjs'
import UserPlus from 'lucide-react/dist/esm/icons/user-plus.mjs'

export function DanhSachThanhVien({
  thanhVienHienThi,
  phanHoiTheoNguoi,
  choPhepMoi,
  coLichDaXacNhan,
  dangPhanLoai,
  dangGuiLai,
  dangThuHoi,
  phanLoaiCu,
  dangMoi,
  setNguoiGuiLai,
  setLoaiMoiLai,
  thuHoi,
}) {
  return (
    <ul className="max-h-96 space-y-2 overflow-y-auto pr-1">
      {thanhVienHienThi.map((thanhVien) => (
        <li
          key={thanhVien.nguoiDungId}
          className="flex flex-wrap items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 phong-toi:border-phong-vien phong-toi:bg-phong-mat"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-800">
            <Building2 size={15} />
          </span>
          <span className="min-w-36 flex-1">
            <span className="block break-words text-sm font-semibold text-slate-900">
              {thanhVien.hoTen}
            </span>
            {thanhVien.trungLich && (
              <span className="text-xs font-medium text-amber-700">Trùng lịch cá nhân</span>
            )}
            {thanhVien.vaiTroTaiCuocHop === 'THAM_DU' && (
              <div className="mt-1 space-y-1">
                <NhanLoai loai={thanhVien.loaiThamDu} />
                <span className="block text-xs text-slate-600">
                  Đã mời · {dinhDangNgayGio(thanhVien.ngayMoi)}
                </span>
                {thanhVien.thoiGianPhanHoi && (
                  <p className="text-xs text-slate-600">
                    Phản hồi lúc {dinhDangNgayGio(thanhVien.thoiGianPhanHoi)}
                  </p>
                )}
                {thanhVien.lyDoPhanHoi && (
                  <p className="whitespace-pre-wrap wrap-anywhere rounded-lg bg-slate-50 p-2 text-xs phong-toi:bg-phong-mat-noi">
                    Lý do {thanhVien.loaiPhanHoi === 'XIN_VANG' ? 'xin vắng' : 'từ chối'}:{' '}
                    {thanhVien.lyDoPhanHoi}
                  </p>
                )}
              </div>
            )}
            <span className="mt-1 grid gap-x-3 gap-y-1 text-xs text-slate-600 sm:grid-cols-2">
              <span>
                <strong>Phòng ban:</strong> {thanhVien.tenPhongBan || 'Chưa phân công'}
              </span>
              <span>
                <strong>Chức vụ:</strong> {thanhVien.chucVu || 'Chưa cập nhật'}
              </span>
              <span>
                <strong>Vai trò:</strong>{' '}
                {TEN_VAI_TRO[thanhVien.vaiTroTaiCuocHop] ||
                  thanhVien.vaiTroTaiCuocHop ||
                  'Chưa xác định'}
              </span>
            </span>
          </span>
          {(thanhVien.vaiTroTaiCuocHop === 'THAM_DU' ||
            phanHoiTheoNguoi?.has(thanhVien.nguoiDungId)) && (
            <div className="flex shrink-0 flex-col items-end gap-2">
              {thanhVien.vaiTroTaiCuocHop === 'THAM_DU' && (
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${mauTrangThaiMoi(thanhVien.trangThaiMoi)}`}
                >
                  {thanhVien.trangThaiMoi === 'TU_CHOI' && thanhVien.loaiPhanHoi === 'XIN_VANG'
                    ? 'Đã báo xin vắng'
                    : (TEN_TRANG_THAI_MOI[thanhVien.trangThaiMoi] ?? thanhVien.trangThaiMoi)}
                </span>
              )}
              {phanHoiTheoNguoi?.has(thanhVien.nguoiDungId) && (
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-900">
                  {phanHoiTheoNguoi.get(thanhVien.nguoiDungId).batBuoc === false
                    ? 'Chỉ nắm bắt thông tin'
                    : phanHoiTheoNguoi.get(thanhVien.nguoiDungId).dongY === true
                      ? 'Bắt buộc · Đã đồng ý'
                      : phanHoiTheoNguoi.get(thanhVien.nguoiDungId).dongY === false
                        ? 'Bắt buộc · Không đồng ý'
                        : 'Bắt buộc · Chờ phản hồi'}
                </span>
              )}
              {choPhepMoi &&
                coLichDaXacNhan &&
                thanhVien.loaiThamDu === 'CHUA_PHAN_LOAI' &&
                thanhVien.trangThaiThamDu === 'CHUA_DIEM_DANH' &&
                ['CHO_PHAN_HOI', 'DA_XAC_NHAN'].includes(thanhVien.trangThaiMoi) && (
                  <select
                    aria-label={`Bổ sung loại tham dự cho ${thanhVien.hoTen}`}
                    value=""
                    disabled={dangPhanLoai != null || dangGuiLai != null || dangThuHoi != null}
                    className="rounded-lg border border-slate-200 bg-white p-2 text-xs"
                    onChange={(e) => phanLoaiCu(thanhVien, e.target.value)}
                  >
                    <option value="">Bổ sung loại tham dự</option>
                    <option value="BAT_BUOC">Bắt buộc tham dự</option>
                    <option value="NAM_THONG_TIN">Nắm thông tin</option>
                  </select>
                )}
              {choPhepMoi &&
                coLichDaXacNhan &&
                coTheMoiLaiLoiMoi(thanhVien) &&
                !phanHoiTheoNguoi?.has(thanhVien.nguoiDungId) && (
                  <button
                    type="button"
                    disabled={dangGuiLai !== null || dangMoi || dangThuHoi !== null}
                    className="rounded-lg border border-emerald-300 px-3 py-2 text-xs font-semibold text-emerald-800 disabled:opacity-50"
                    onClick={() => {
                      setNguoiGuiLai(thanhVien)
                      setLoaiMoiLai(
                        ['BAT_BUOC', 'NAM_THONG_TIN'].includes(thanhVien.loaiThamDu)
                          ? thanhVien.loaiThamDu
                          : 'NAM_THONG_TIN',
                      )
                    }}
                  >
                    <UserPlus size={13} className="mr-1 inline" /> Mời lại
                  </button>
                )}
              {choPhepMoi &&
                coLichDaXacNhan &&
                thanhVien.vaiTroTaiCuocHop === 'THAM_DU' &&
                ['CHO_PHAN_HOI', 'DA_XAC_NHAN'].includes(thanhVien.trangThaiMoi) &&
                thanhVien.trangThaiThamDu === 'CHUA_DIEM_DANH' &&
                !phanHoiTheoNguoi?.has(thanhVien.nguoiDungId) && (
                  <button
                    type="button"
                    disabled={dangThuHoi != null || dangGuiLai != null || dangMoi}
                    aria-label={`Thu hồi lời mời của ${thanhVien.hoTen}`}
                    className="text-xs font-semibold text-rose-800 underline disabled:opacity-50"
                    onClick={() => thuHoi(thanhVien)}
                  >
                    {dangThuHoi === thanhVien.nguoiDungId ? 'Đang thu hồi…' : 'Thu hồi lời mời'}
                  </button>
                )}
              {thanhVien.vaiTroTaiCuocHop === 'THAM_DU' &&
                !phanHoiTheoNguoi?.has(thanhVien.nguoiDungId) &&
                choPhepMoi &&
                coLichDaXacNhan &&
                thanhVien.trangThaiMoi === 'CHO_PHAN_HOI' && (
                  <button
                    type="button"
                    disabled={dangGuiLai !== null}
                    aria-label={`Gửi lại email cho ${thanhVien.hoTen}`}
                    className="text-xs font-semibold text-blue-800 underline disabled:opacity-50"
                    onClick={() => setNguoiGuiLai(thanhVien)}
                  >
                    {dangGuiLai === thanhVien.nguoiDungId ? 'Đang yêu cầu…' : 'Gửi lại email'}
                  </button>
                )}
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
