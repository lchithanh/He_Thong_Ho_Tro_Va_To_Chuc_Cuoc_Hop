import '../../components/giao-dien/BangHoSo.css'
import { useState } from 'react'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import PhanTrangCuocHop from '../../components/PhanTrangCuocHop.jsx'
import { layTrangThaiHienThiCuocHop } from '../../api/dieuHanhApi.js'
import { khopTrangThaiHoSo, layNhanTrangThaiHoSo, TEN_TRANG_THAI } from '../thu-ky/hienThiDeXuat.js'
import NhanTrangThai from '../ho-so/NhanTrangThaiDeXuat.jsx'

function rutGonMaHoSo(ma) {
  if (!ma) return ''
  const giaTri = String(ma)
  if (giaTri.length <= 24) return giaTri
  return `${giaTri.slice(0, 13)}…${giaTri.slice(-8)}`
}

function DongHoSo({ cuocHop, coTheXemMoiHoSo, onXemCuocHop }) {
  const trangThai = layTrangThaiHienThiCuocHop(cuocHop)
  const duocXuLy =
    cuocHop.duocLapKeHoach || cuocHop.duocToChuc || cuocHop.yeuCauChoGuiCapTrenId != null
  return (
    <tr>
      <td>
        <span
          className="em-dashboard-record-id"
          title={cuocHop.maCuocHop || `#${cuocHop.cuocHopId}`}
        >
          {rutGonMaHoSo(cuocHop.maCuocHop || `#${cuocHop.cuocHopId}`)}
        </span>
      </td>
      <td>
        {(coTheXemMoiHoSo || duocXuLy) && onXemCuocHop ? (
          <button
            type="button"
            className="em-dashboard-meeting wrap-anywhere"
            onClick={() => onXemCuocHop(cuocHop.cuocHopId, !duocXuLy)}
          >
            {cuocHop.tieuDe}
          </button>
        ) : (
          <strong>{cuocHop.tieuDe}</strong>
        )}
      </td>
      <td data-nhan="Ngày tạo">{cuocHop.ngayTao ? dinhDangNgayGio(cuocHop.ngayTao) : '—'}</td>
      <td>
        <NhanTrangThai trangThai={layNhanTrangThaiHoSo(cuocHop) || trangThai} />
      </td>
      <td data-nhan="Người xử lý">{cuocHop.tenNguoiDangXuLy || '—'}</td>
    </tr>
  )
}

function locTheoTrangThai(danhSach, trangThai) {
  const ketQua = []
  for (const hop of danhSach ?? []) {
    if (khopTrangThaiHoSo(hop, trangThai)) ketQua.push(hop)
  }
  return ketQua.sort((a, b) => new Date(b.ngayTao || 0) - new Date(a.ngayTao || 0))
}

export default function HoSoGanDay({
  danhSach,
  loi,
  locTrangThai,
  chonTrangThai,
  coTheMoDanhSach,
  onMoDanhSach,
  coTheXemMoiHoSo,
  onXemCuocHop,
}) {
  const [xemTatCa, setXemTatCa] = useState(false)
  const danhSachDaLoc = locTheoTrangThai(danhSach, locTrangThai)
  const ganDay = danhSachDaLoc.slice(0, 5)
  return (
    <section className="em-dashboard-card">
      <div className="em-dashboard-card-head flex min-h-[54px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-[15px] py-[11px]">
        <h2>{xemTatCa ? 'Danh sách cuộc họp' : 'Hồ sơ gần đây'}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-sm text-slate-600">
            <span className="sr-only">Trạng thái hồ sơ</span>
            <select
              value={locTrangThai}
              onChange={(event) => chonTrangThai(event.target.value)}
              className="max-w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
            >
              <option value="">Tất cả trạng thái</option>
              {Object.entries(TEN_TRANG_THAI).map(([ma, ten]) => (
                <option key={ma} value={ma}>
                  {ten}
                </option>
              ))}
            </select>
          </label>
          {danhSachDaLoc.length > 5 && (
            <button
              type="button"
              onClick={() => setXemTatCa((hienTai) => !hienTai)}
              className="em-dashboard-link"
            >
              {xemTatCa ? 'Chỉ xem gần đây' : 'Xem tất cả'}
            </button>
          )}
          {coTheMoDanhSach && (
            <button type="button" onClick={onMoDanhSach} className="em-dashboard-link">
              Đề xuất được giao
            </button>
          )}
        </div>
      </div>
      {danhSach === null ? (
        !loi && (
          <p role="status" className="em-dashboard-empty px-[15px] pt-1.5 pb-[17px] text-[#526581]">
            Đang tải dữ liệu cuộc họp…
          </p>
        )
      ) : ganDay.length === 0 ? (
        <p className="em-dashboard-empty px-[15px] pt-1.5 pb-[17px] text-[#526581]">
          {locTrangThai ? 'Không có cuộc họp ở trạng thái này.' : 'Chưa có cuộc họp nào.'}
        </p>
      ) : (
        <PhanTrangCuocHop
          key={locTrangThai + xemTatCa}
          danhSach={xemTatCa ? danhSachDaLoc : ganDay}
        >
          {(trang) => (
            <div
              className="em-dashboard-table overflow-x-auto"
              role="region"
              aria-label="Danh sách hồ sơ cuộc họp"
              tabIndex={0}
            >
              <table className="bang-ho-so">
                <thead>
                  <tr>
                    <th scope="col">Mã hồ sơ</th>
                    <th scope="col">Tên cuộc họp</th>
                    <th scope="col">Ngày tạo</th>
                    <th scope="col">Trạng thái</th>
                    <th scope="col">Người xử lý</th>
                  </tr>
                </thead>
                <tbody>
                  {trang.map((cuocHop) => (
                    <DongHoSo
                      key={cuocHop.cuocHopId}
                      cuocHop={cuocHop}
                      coTheXemMoiHoSo={coTheXemMoiHoSo}
                      onXemCuocHop={onXemCuocHop}
                    />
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
