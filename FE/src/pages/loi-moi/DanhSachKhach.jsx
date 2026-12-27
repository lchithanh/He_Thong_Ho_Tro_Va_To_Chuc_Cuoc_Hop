import { TRANG_THAI, MAU_TRANG_THAI } from './hienThiKhach.js'
import Contact from 'lucide-react/dist/esm/icons/contact.mjs'
import { NhanHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'

export function DanhSachKhach({
  khachHienThi,
  cheDoDiemDanh,
  laThuKy,
  dangGui,
  diemDanh,
  choPhepMoi,
  moiLai,
  thuHoi,
}) {
  return (
    <ul className="max-h-96 space-y-2 overflow-y-auto pr-1">
      {khachHienThi.map((khach) => (
        <li
          key={khach.khachMoiCuocHopId}
          className="flex flex-wrap items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 phong-toi:border-phong-vien phong-toi:bg-phong-mat"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-purple-50 text-purple-800">
            <Contact size={15} aria-hidden="true" />
          </span>
          <div className="min-w-36 flex-1">
            <p className="wrap-anywhere text-sm font-semibold text-slate-900">{khach.hoTen}</p>
            <p className="text-xs text-slate-600">
              {khach.loaiKhach === 'BAT_BUOC'
                ? 'Bắt buộc'
                : khach.loaiKhach === 'DU_THINH'
                  ? 'Dự thính'
                  : 'Thông thường'}{' '}
              · {dinhDangNgayGio(khach.ngayMoi)}
            </p>
            <dl className="mt-1 grid gap-x-3 gap-y-1 text-xs text-slate-600 sm:grid-cols-2">
              <div className="wrap-anywhere">
                <dt className="inline font-semibold">Đơn vị công tác: </dt>
                <dd className="inline">{khach.donViCongTac || 'Chưa cập nhật'}</dd>
              </div>
              <div className="wrap-anywhere">
                <dt className="inline font-semibold">Chức vụ: </dt>
                <dd className="inline">{khach.chucVu || 'Chưa cập nhật'}</dd>
              </div>
              <div className="wrap-anywhere">
                <dt className="inline font-semibold">Email: </dt>
                <dd className="inline">{khach.email || 'Chưa cập nhật'}</dd>
              </div>
            </dl>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2">
            <NhanHoSo mau={MAU_TRANG_THAI[khach.trangThaiMoi]}>
              {TRANG_THAI[khach.trangThaiMoi] ?? khach.trangThaiMoi ?? 'Chưa có trạng thái'}
            </NhanHoSo>
            {cheDoDiemDanh && (
              <>
                <span className="text-xs">
                  {{ CO_MAT: 'Có mặt', VANG_MAT: 'Vắng mặt' }[khach.trangThaiThamDu] ||
                    'Chưa điểm danh'}
                </span>
                {laThuKy && khach.trangThaiMoi !== 'DA_HUY' && (
                  <button
                    type="button"
                    disabled={dangGui}
                    className="rounded border border-slate-300 px-2 py-1 text-xs font-semibold"
                    onClick={() => diemDanh(khach)}
                  >
                    {khach.trangThaiThamDu === 'CO_MAT' ? 'Ghi vắng mặt' : 'Xác nhận có mặt'}
                  </button>
                )}
              </>
            )}
            {choPhepMoi && khach.trangThaiMoi === 'DA_HUY' && (
              <button
                type="button"
                className="text-sm font-semibold text-emerald-800"
                disabled={dangGui}
                onClick={() => moiLai(khach)}
              >
                Mời lại
              </button>
            )}
            {choPhepMoi && khach.trangThaiMoi !== 'DA_HUY' && (
              <button
                type="button"
                disabled={dangGui}
                className="text-xs font-semibold text-rose-800 underline"
                aria-label={`Thu hồi lời mời của ${khach.hoTen}`}
                onClick={() => thuHoi(khach)}
              >
                Thu hồi lời mời
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
