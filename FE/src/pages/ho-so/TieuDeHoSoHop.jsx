import NhanTrangThai from './NhanTrangThaiDeXuat.jsx'
import { layNhanTrangThaiHoSo } from '../thu-ky/hienThiDeXuat.js'

export function TieuDeHoSoHop({ chiTiet, coQuyenBatDau, coLichXacNhan, moBuoc, loiBatDau }) {
  return (
    <div className="em-meeting-title p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-blue-700">
            Hồ sơ cuộc họp
          </p>
          <h1 className="mt-2 break-words text-2xl font-bold tracking-tight md:text-3xl">
            {chiTiet.tieuDe}
          </h1>
          {chiTiet.maCuocHop && (
            <p className="mt-3 inline-block break-all rounded-md border border-blue-100 bg-white px-2.5 py-1 font-mono text-xs text-blue-900">
              {chiTiet.maCuocHop}
            </p>
          )}
          {(chiTiet.tenNguoiChuTri || chiTiet.tenThuKyCuocHop) && (
            <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {chiTiet.tenNguoiChuTri && (
                <div>
                  <dt className="text-xs text-blue-700">Chủ trì</dt>
                  <dd className="font-medium">{chiTiet.tenNguoiChuTri}</dd>
                </div>
              )}
              {chiTiet.tenThuKyCuocHop && (
                <div>
                  <dt className="text-xs text-blue-700">Thư ký cuộc họp</dt>
                  <dd className="font-medium">{chiTiet.tenThuKyCuocHop}</dd>
                </div>
              )}
            </dl>
          )}
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <NhanTrangThai trangThai={layNhanTrangThaiHoSo(chiTiet)} />
          {coQuyenBatDau && !coLichXacNhan && (
            <button
              type="button"
              onClick={() => moBuoc('ke-hoach')}
              className="rounded-lg border border-[#bcccdc] px-3 py-2 text-sm font-semibold"
            >
              {chiTiet.choXuLyDoiLich
                ? 'Mở yêu cầu dời lịch đang chờ xử lý'
                : 'Kiểm tra lịch để bắt đầu'}
            </button>
          )}
          {loiBatDau && (
            <p role="alert" className="max-w-xs text-sm text-rose-800">
              {loiBatDau}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
