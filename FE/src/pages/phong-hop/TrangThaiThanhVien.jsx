import { LOP_KHUNG, LOP_FOCUS } from './hienThiThanhVien.js'
import { LOP_NHAN, MAU_DIEM_DANH } from './hienThiThanhVien.js'
import { TRANG_THAI_DIEM_DANH, VAI_TRO_TAI_HOP } from './hienThiThanhVien.js'
import Users from 'lucide-react/dist/esm/icons/users.mjs'

function TrangThaiThanhVien({ thongKe, moDanhSach }) {
  return (
    <aside
      className={LOP_KHUNG + ' min-[1050px]:sticky min-[1050px]:top-30'}
      aria-labelledby="trang-thai-thanh-vien"
    >
      <div className="flex items-start gap-3 border-b border-slate-200 phong-toi:border-phong-vien p-4">
        <Users
          size={21}
          className="mt-0.5 shrink-0 text-blue-800 phong-toi:text-phong-xanh"
          aria-hidden="true"
        />
        <div className="grow">
          <h3 id="trang-thai-thanh-vien" className="font-bold">
            Thành viên nội bộ
          </h3>
          <p className="mt-1 text-xs text-slate-600 phong-toi:text-phong-chu-phu">
            {thongKe.coMat}/{thongKe.tong} đang có mặt
          </p>
        </div>
        <button
          type="button"
          onClick={moDanhSach}
          className={`shrink-0 whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold text-blue-800 phong-toi:text-phong-xanh hover:underline ${LOP_FOCUS}`}
        >
          Điểm danh
        </button>
      </div>
      {thongKe.danhSach.length === 0 && (
        <p className="p-4 text-sm text-slate-600 phong-toi:text-phong-chu-phu">
          Chưa có thành viên tham dự.
        </p>
      )}
      <ul
        className="max-h-[29rem] divide-y overflow-y-auto [scrollbar-gutter:stable] divide-slate-200 phong-toi:divide-phong-vien"
        tabIndex={thongKe.danhSach.length > 7 ? 0 : undefined}
        aria-label="Danh sách điểm danh"
      >
        {thongKe.danhSach.map((thanhVien) => {
          const trangThai = TRANG_THAI_DIEM_DANH[thanhVien.trangThaiHienDien] ?? {
            ten: 'Chưa điểm danh',
            mau: 'thuong',
          }
          return (
            <li
              key={thanhVien.nguoiDungId}
              className="flex items-center justify-between gap-3 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="wrap-anywhere text-sm font-semibold">{thanhVien.hoTen}</p>
                <p className="mt-0.5 wrap-anywhere text-xs text-slate-600 phong-toi:text-phong-chu-phu">
                  {[
                    thanhVien.vaiTroHienHanh || VAI_TRO_TAI_HOP[thanhVien.vaiTroTaiCuocHop],
                    thanhVien.tenPhongBan,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              <span className={`${LOP_NHAN} shrink-0 ${MAU_DIEM_DANH[trangThai.mau]}`}>
                {trangThai.ten}
              </span>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}

export { TrangThaiThanhVien }
