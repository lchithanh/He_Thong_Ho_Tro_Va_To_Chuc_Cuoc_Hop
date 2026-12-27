import PhanTrangCuocHop from '../../components/PhanTrangCuocHop.jsx'
import { LocKhoangNgay } from '../../components/GiaoDienPhongHop.jsx'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import NhanTrangThai from './NhanTrangThaiDeXuat.jsx'
import { layNhanTrangThaiHoSo, TEN_PHAM_VI, TEN_TRANG_THAI } from '../thu-ky/hienThiDeXuat.js'

export default function BangDeXuatDuocGiao({
  danhSach,
  tuKhoa,
  setTuKhoa,
  phamVi,
  setPhamVi,
  trangThai,
  setTrangThai,
  khoangNgay,
  setKhoangNgay,
  loi,
  danhSachHienThi,
  timKiem,
  setCuocHopDangXem,
}) {
  return (
    <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.02] sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Danh sách cuộc họp</h2>
          <p className="mt-1 text-sm text-slate-500">
            Tìm kiếm, lọc trạng thái và mở hồ sơ chi tiết.
          </p>
        </div>
      </div>

      {danhSach?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-3">
          <label>
            <span className="sr-only">Tìm đề xuất theo tên hoặc mã cuộc họp</span>
            <input
              type="search"
              placeholder="Tìm tên hoặc mã cuộc họp…"
              value={tuKhoa}
              onChange={(event) => setTuKhoa(event.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100 sm:w-72"
            />
          </label>
          <label>
            <span className="sr-only">Phạm vi cuộc họp</span>
            <select
              value={phamVi}
              onChange={(event) => setPhamVi(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
            >
              <option value="">Tất cả phạm vi</option>
              {Object.entries(TEN_PHAM_VI).map(([ma, ten]) => (
                <option key={ma} value={ma}>
                  {ten}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Lọc theo trạng thái</span>
            <select
              value={trangThai}
              onChange={(event) => setTrangThai(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
            >
              <option value="">Tất cả trạng thái</option>
              {Object.entries(TEN_TRANG_THAI).map(([ma, ten]) => (
                <option key={ma} value={ma}>
                  {ten}
                </option>
              ))}
            </select>
          </label>
          <LocKhoangNgay
            khoangNgay={khoangNgay}
            onKhoangNgay={setKhoangNgay}
            ten="Ngày tạo đề xuất"
          />
        </div>
      )}

      {loi ? (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
          {loi}
        </p>
      ) : danhSach === null ? (
        <p role="status" className="mt-4 text-sm text-slate-600">
          Đang tải danh sách…
        </p>
      ) : danhSach.length === 0 ? (
        <p className="mt-4 text-sm text-slate-600">Chưa có đề xuất cuộc họp.</p>
      ) : danhSachHienThi.length === 0 ? (
        <p className="mt-4 text-sm text-slate-600">Không tìm thấy đề xuất phù hợp.</p>
      ) : (
        <PhanTrangCuocHop
          key={JSON.stringify([timKiem, phamVi, trangThai, khoangNgay])}
          danhSach={danhSachHienThi}
        >
          {(ds) => (
            <div
              className="mt-4 overflow-x-auto rounded-xl border border-slate-200 focus-visible:outline-2 focus-visible:outline-emerald-700"
              tabIndex={0}
              role="region"
              aria-label="Danh sách đề xuất cuộc họp"
            >
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th scope="col" className="px-3 py-3">
                      Cuộc họp
                    </th>
                    <th scope="col" className="px-3 py-3">
                      Người đề xuất
                    </th>
                    <th scope="col" className="px-3 py-3">
                      Phạm vi
                    </th>
                    <th scope="col" className="px-3 py-3">
                      Trạng thái
                    </th>
                    <th scope="col" className="px-3 py-3">
                      Thao tác
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {ds.map((deXuat) => (
                    <tr key={deXuat.cuocHopId} className="transition hover:bg-slate-50/80">
                      <td className="px-3 py-3">
                        <p className="font-medium">{deXuat.tieuDe}</p>
                        <p className="text-xs text-slate-600">
                          {[
                            deXuat.tenPhongBanChuTri,
                            deXuat.ngayTao && dinhDangNgayGio(deXuat.ngayTao),
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                        {deXuat.thoiGianChuyenCap && (
                          <p className="text-xs text-slate-600">
                            Đã chuyển cấp · {dinhDangNgayGio(deXuat.thoiGianChuyenCap)}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-3">{deXuat.tenNguoiDeXuat || '—'}</td>
                      <td className="px-3 py-3">
                        {TEN_PHAM_VI[deXuat.phamViCuocHop] ?? deXuat.phamViCuocHop ?? '—'}
                      </td>
                      <td className="px-3 py-3">
                        <NhanTrangThai trangThai={layNhanTrangThaiHoSo(deXuat)} />
                      </td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => setCuocHopDangXem(deXuat.cuocHopId)}
                          className="whitespace-nowrap rounded-lg border border-emerald-200 px-3 py-1.5 font-semibold text-emerald-800 transition hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                        >
                          {deXuat.trangThai === 'CHO_TIEP_NHAN' && deXuat.duocLapKeHoach
                            ? 'Mở hồ sơ tiếp nhận'
                            : 'Xem chi tiết'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </PhanTrangCuocHop>
      )}
    </section>
  )
}
