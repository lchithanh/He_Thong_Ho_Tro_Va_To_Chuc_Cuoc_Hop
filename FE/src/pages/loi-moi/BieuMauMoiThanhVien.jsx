import BoLocThanhPhan from './BoLocThanhPhan.jsx'
import UserPlus from 'lucide-react/dist/esm/icons/user-plus.mjs'
import TepThuMoiFields from './TruongTepThuMoi.jsx'

export default function BieuMauMoiThanhVien({
  xuLyMoi,
  tuKhoa,
  setTuKhoa,
  dangMoi,
  locLoaiMoi,
  setLocLoaiMoi,
  nguoiCoTheMoi,
  setNguoiChonIds,
  setXacNhanMoi,
  nguoiChon,
  TRUONG_LOC_NOI_BO,
  locNguoiMoi,
  setLocNguoiMoi,
  ketQuaTim,
  nguoiChonIds,
  chonNguoi,
  NhanLoai,
  loaiCuaNguoi,
  setPhanLoaiMoi,
  xacNhanMoi,
  thongTinCuocHop,
  giayMoiCho,
}) {
  return (
    <form onSubmit={xuLyMoi} className="space-y-3">
      <label className="block text-sm font-semibold text-slate-700">
        Tìm thành viên
        <input
          type="search"
          value={tuKhoa}
          onChange={(event) => setTuKhoa(event.target.value)}
          disabled={dangMoi}
          placeholder="Tên, chức vụ hoặc phòng ban"
          className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2"
        />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-xs font-semibold">
          Thành phần đề xuất
          <select
            className="ml-2 rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm"
            value={locLoaiMoi}
            onChange={(e) => setLocLoaiMoi(e.target.value)}
          >
            <option value="">Tất cả</option>
            <option value="BAT_BUOC">Bắt buộc tham dự</option>
            <option value="NAM_THONG_TIN">Nắm thông tin</option>
            <option value="BO_SUNG">Ngoài đề xuất</option>
          </select>
        </label>
        <button
          type="button"
          disabled={dangMoi || !nguoiCoTheMoi?.some((n) => n.loaiThamDuDeXuat)}
          className="rounded-lg border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800 disabled:opacity-50"
          onClick={() => {
            setNguoiChonIds((ds) => [
              ...new Set([
                ...ds,
                ...nguoiCoTheMoi.filter((n) => n.loaiThamDuDeXuat).map((n) => n.nguoiDungId),
              ]),
            ])
            setXacNhanMoi(false)
          }}
        >
          Chọn tất cả người trong đề xuất
        </button>
      </div>
      <fieldset disabled={dangMoi} className="space-y-2">
        <legend className="text-sm font-semibold text-slate-900">
          Chọn người tham dự · Đã chọn {nguoiChon.length}
        </legend>
        {nguoiCoTheMoi?.length > 0 && (
          <BoLocThanhPhan
            danhSach={nguoiCoTheMoi}
            cacTruong={TRUONG_LOC_NOI_BO}
            giaTri={locNguoiMoi}
            onDoi={setLocNguoiMoi}
            soKetQua={ketQuaTim.length}
          />
        )}
        {nguoiCoTheMoi === null ? (
          <p role="status" className="text-sm">
            Đang tải người dùng…
          </p>
        ) : (
          !ketQuaTim.length && <p className="text-sm">Không có người phù hợp.</p>
        )}
        <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
          {[...(ketQuaTim ?? [])]
            .sort(
              (a, b) => Number(Boolean(b.loaiThamDuDeXuat)) - Number(Boolean(a.loaiThamDuDeXuat)),
            )
            .map((nguoi) => (
              <div
                key={nguoi.nguoiDungId}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${
                  nguoiChonIds.includes(nguoi.nguoiDungId)
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-slate-200 bg-white hover:border-emerald-300'
                }`}
              >
                <input
                  type="checkbox"
                  aria-label={`Chọn ${nguoi.hoTen}`}
                  className="mt-1 size-4 accent-emerald-800"
                  checked={nguoiChonIds.includes(nguoi.nguoiDungId)}
                  onChange={(event) => chonNguoi(nguoi.nguoiDungId, event.target.checked)}
                />
                <span className="min-w-36 flex-1">
                  <span className="block font-semibold text-slate-900">{nguoi.hoTen}</span>
                  {nguoi.trungLich && (
                    <span className="font-semibold text-amber-700">
                      Trùng lịch đã xác nhận · vẫn có thể mời
                    </span>
                  )}
                  <span className="mt-1 grid gap-x-3 gap-y-1 text-xs text-slate-600 sm:grid-cols-2">
                    <span>
                      <strong>Phòng ban:</strong> {nguoi.tenPhongBan || 'Chưa phân công'}
                    </span>
                    <span>
                      <strong>Chức vụ:</strong> {nguoi.chucVu || 'Chưa cập nhật'}
                    </span>
                    <span>
                      <strong>Loại tham dự:</strong>{' '}
                      {nguoi.loaiThamDuDeXuat ? (
                        <NhanLoai loai={nguoi.loaiThamDuDeXuat} />
                      ) : (
                        'Ngoài đề xuất'
                      )}
                    </span>
                  </span>
                </span>
                {!nguoi.loaiThamDuDeXuat && nguoiChonIds.includes(nguoi.nguoiDungId) && (
                  <select
                    aria-label={`Loại tham dự của ${nguoi.hoTen}`}
                    className="max-w-full rounded-lg border border-slate-300 bg-white p-2 text-xs"
                    value={loaiCuaNguoi(nguoi)}
                    onChange={(e) => {
                      setPhanLoaiMoi((ds) => ({ ...ds, [nguoi.nguoiDungId]: e.target.value }))
                      setXacNhanMoi(false)
                    }}
                  >
                    <option value="NAM_THONG_TIN">Nắm thông tin</option>
                    <option value="BAT_BUOC">Bắt buộc tham dự</option>
                  </select>
                )}
              </div>
            ))}
        </div>
      </fieldset>
      {xacNhanMoi && (
        <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm">
          <div>
            <p className="font-bold text-emerald-950">
              Kiểm tra trước khi gửi · {nguoiChon.length} người
            </p>
            <p className="mt-1 text-xs text-emerald-900">
              Sau khi xác nhận, lời mời sẽ xuất hiện trong mục Lời mời họp của từng người.
            </p>
          </div>
          <ul className="max-h-52 space-y-2 overflow-y-auto">
            {nguoiChon.map((nguoi) => (
              <li key={nguoi.nguoiDungId} className="rounded-lg bg-white p-3">
                <p className="font-semibold text-slate-900">{nguoi.hoTen}</p>
                {nguoi.trungLich && (
                  <p className="text-sm text-amber-700">Trùng lịch cá nhân (không chặn gửi)</p>
                )}
                <p className="mt-1 text-xs leading-5 text-slate-600">
                  Phòng ban: {nguoi.tenPhongBan || 'Chưa phân công'}
                  {' · '}Chức vụ: {nguoi.chucVu || 'Chưa cập nhật'}
                  {' · '}
                  <NhanLoai loai={loaiCuaNguoi(nguoi)} />
                </p>
              </li>
            ))}
          </ul>
          <button
            type="button"
            disabled={dangMoi}
            className="text-sm font-semibold text-emerald-900 underline underline-offset-2"
            onClick={() => setXacNhanMoi(false)}
          >
            Quay lại chọn
          </button>
        </div>
      )}
      <div hidden={!xacNhanMoi}>
        <TepThuMoiFields
          thongTinCuocHop={thongTinCuocHop}
          disabled={!xacNhanMoi || dangMoi}
          layThongTin={() => giayMoiCho(nguoiChon)}
        />
      </div>
      <button
        type="submit"
        disabled={dangMoi || !nguoiChon.length}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-55"
      >
        <UserPlus size={16} />
        {dangMoi ? 'Đang gửi lời mời…' : xacNhanMoi ? 'Xác nhận mời' : 'Mời thành viên'}
      </button>
    </form>
  )
}
