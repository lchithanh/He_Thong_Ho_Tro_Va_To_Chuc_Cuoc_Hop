import '../../components/giao-dien/BangHoSo.css'
import PhanTrangCuocHop from '../../components/PhanTrangCuocHop.jsx'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import NhanTrangThai from './NhanTrangThaiDeXuat.jsx'
import { layNhanTrangThaiHoSo, TEN_PHAM_VI } from '../thu-ky/hienThiDeXuat.js'

export default function BangDeXuatDuocGiao({ danhSach, loi, danhSachHienThi, setCuocHopDangXem, phanTrang, onDoiTrang }) {
  if (loi)
    return (
      <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
        {loi}
      </p>
    )
  if (danhSach === null) return <p role="status">Đang tải danh sách…</p>
  if (!(phanTrang?.tongToanBo ?? danhSach.length)) return <p>Chưa có đề xuất cuộc họp.</p>
  if (!danhSachHienThi.length)
    return <p className="mt-4 text-sm">Không tìm thấy đề xuất phù hợp.</p>

  return (
    <PhanTrangCuocHop danhSach={danhSachHienThi} tongSo={phanTrang?.tongSo}
      trangMayChu={phanTrang?.trang} coTrang={phanTrang?.coTrang} onDoiTrang={onDoiTrang}>
      {(ds) => (
        <div
          className="mt-4 overflow-x-auto rounded-xl border border-slate-200 focus-visible:outline-2 focus-visible:outline-emerald-700"
          tabIndex={0}
          role="region"
          aria-label="Danh sách đề xuất cuộc họp"
        >
          <table className="bang-ho-so w-full min-w-[680px] text-left text-sm">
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
                      {[deXuat.tenPhongBanChuTri, deXuat.ngayTao && dinhDangNgayGio(deXuat.ngayTao)]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    {deXuat.thoiGianChuyenCap && (
                      <p className="text-xs text-slate-600">
                        Đã chuyển cấp · {dinhDangNgayGio(deXuat.thoiGianChuyenCap)}
                      </p>
                    )}
                  </td>
                  <td data-nhan="Người đề xuất" className="px-3 py-3">
                    {deXuat.tenNguoiDeXuat || '—'}
                  </td>
                  <td data-nhan="Phạm vi" className="px-3 py-3">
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
  )
}
