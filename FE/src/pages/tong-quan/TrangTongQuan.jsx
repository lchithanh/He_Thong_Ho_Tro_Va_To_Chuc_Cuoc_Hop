import LichSapToi from './LichSapToi.jsx'
import useLichSapToi from './useLichSapToi.js'
import BaoCaoCuocHop from './BaoCaoCuocHop.jsx'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { useEffect, useMemo, useState } from 'react'
import PhanTrangCuocHop from '../../components/PhanTrangCuocHop.jsx'
import FileText from 'lucide-react/dist/esm/icons/file-text.mjs'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import CheckCircle2 from 'lucide-react/dist/esm/icons/check-circle-2.mjs'
import CircleDot from 'lucide-react/dist/esm/icons/circle-dot.mjs'
import ViecChoXuLy from './ViecChoXuLy.jsx'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { layDanhSachDeXuat } from '../../api/deXuatApi.js'
import { layTrangThaiHienThiCuocHop } from '../../api/dieuHanhApi.js'
import { khopTrangThaiHoSo, layNhanTrangThaiHoSo, TEN_TRANG_THAI } from '../thu-ky/hienThiDeXuat.js'

const THE_THONG_KE = [
  {
    ten: 'Tổng số hồ sơ',
    ma: '',
    BieuTuong: CalendarDays,
    mau: 'bg-sky-50 phong-toi:bg-phong-nhan-xanh text-sky-700 phong-toi:text-phong-xanh',
  },
  { ten: 'Chờ duyệt', ma: 'CHO_DUYET', BieuTuong: FileText, mau: 'bg-amber-50 text-amber-800' },
  {
    ten: 'Đã duyệt',
    ma: 'DA_DUYET',
    BieuTuong: CheckCircle2,
    mau: 'bg-green-50 phong-toi:bg-phong-nhan-luc text-green-700 phong-toi:text-phong-luc',
  },
  {
    ten: 'Đang diễn ra',
    ma: 'DANG_DIEN_RA',
    BieuTuong: CircleDot,
    mau: 'bg-violet-50 text-violet-700',
  },
]

const THE_NHAN_TRANG_THAI = {
  CHO_TIEP_NHAN:
    'bg-amber-50 phong-toi:bg-phong-nhan-vang text-amber-800 phong-toi:text-phong-vang',
  DANG_CHUAN_BI: 'bg-sky-50 phong-toi:bg-phong-nhan-xanh text-sky-800 phong-toi:text-phong-xanh',
  CHO_DUYET: 'bg-violet-50 phong-toi:bg-phong-nhan-tim text-violet-800 phong-toi:text-phong-tim',
  CHO_GUI_CAP_TREN:
    'bg-violet-50 phong-toi:bg-phong-nhan-tim text-violet-800 phong-toi:text-phong-tim',
  DA_DUYET: 'bg-green-50 phong-toi:bg-phong-nhan-luc text-green-800 phong-toi:text-phong-luc',
  DANG_DIEN_RA: 'bg-rose-50 phong-toi:bg-phong-nhan-do text-rose-800 phong-toi:text-phong-do',
  DA_KET_THUC:
    'bg-slate-100 phong-toi:bg-phong-mat-noi text-slate-700 phong-toi:text-phong-chu-phu',
  TRA_LAI: 'bg-amber-50 phong-toi:bg-phong-nhan-vang text-amber-900 phong-toi:text-phong-vang',
  TU_CHOI: 'bg-red-50 phong-toi:bg-phong-nhan-do text-red-800 phong-toi:text-phong-do',
  DA_HUY: 'bg-red-50 phong-toi:bg-phong-nhan-do text-red-800 phong-toi:text-phong-do',
}

function rutGonMaHoSo(ma) {
  if (!ma) return ''
  const giaTri = String(ma)
  if (giaTri.length <= 24) return giaTri
  return `${giaTri.slice(0, 13)}…${giaTri.slice(-8)}`
}

/** Dashboard tổng hợp lịch, việc chờ xử lý và các cuộc họp của người dùng. */
export default function TrangTongQuan({
  token,
  nguoiDung,
  coTheMoDanhSach,
  onSoanVanBan,
  onMoDanhSach,
  onXemCuocHop,
  coTheXemMoiHoSo,
  onMoDoiLich,
  duLieuViec,
  cacMucXuLy = [],
  onMoMuc,
  cuocHopDangDienRa,
}) {
  const phienDongBo = useDongBoDuLieu()
  const [xemTatCa, setXemTatCa] = useState(false)
  const [locTrangThai, setLocTrangThai] = useState('')
  const [danhSach, setDanhSach] = useState(null)
  const [loi, setLoi] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    layDanhSachDeXuat(token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setDanhSach(duLieu)
          setLoi('')
        }
      })
      .catch((loiTai) => {
        if (!controller.signal.aborted) setLoi(loiTai.message)
      })

    return () => controller.abort()
  }, [token, phienDongBo])

  const thongKe = useMemo(() => {
    const cacCuocHop = danhSach ?? []
    return THE_THONG_KE.map((muc) => ({
      ...muc,
      soLuong: muc.ma
        ? cacCuocHop.filter((hop) => layTrangThaiHienThiCuocHop(hop) === muc.ma).length
        : cacCuocHop.length,
    }))
  }, [danhSach])

  const danhSachDaLoc = useMemo(
    () =>
      (danhSach ?? [])
        .filter((hop) => khopTrangThaiHoSo(hop, locTrangThai))
        .sort((a, b) => new Date(b.ngayTao || 0) - new Date(a.ngayTao || 0)),
    [danhSach, locTrangThai],
  )
  const ganDay = danhSachDaLoc.slice(0, 5)

  function chonTrangThai(trangThai) {
    setLocTrangThai(trangThai)
    setXemTatCa(false)
  }

  const coLichHop = cacMucXuLy.includes('lich-hop')
  const duLieuLich = useLichSapToi(token, phienDongBo, coLichHop)
  return (
    <div className="space-y-4">
      {loi && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {loi}
        </p>
      )}

      <section className="em-dashboard-stats" aria-label="Thống kê trạng thái cuộc họp">
        {thongKe.map(({ ten, ma, soLuong, BieuTuong, mau }) => (
          <button
            key={ma}
            type="button"
            aria-pressed={locTrangThai === ma}
            className="em-dashboard-stat"
            onClick={() => chonTrangThai(ma)}
          >
            <span className="em-dashboard-stat-label">
              <small>{ten}</small>
              <span className={`em-dashboard-icon ${mau}`}>
                <BieuTuong size={17} aria-hidden="true" />
              </span>
            </span>
            <strong>{danhSach === null ? '—' : soLuong}</strong>
          </button>
        ))}
      </section>

      <div
        className={
          cuocHopDangDienRa || coLichHop
            ? 'em-dashboard-grid grid items-start gap-[14px]'
            : undefined
        }
      >
        <div className="min-w-0 space-y-4">
          <ViecChoXuLy
            duLieuViec={duLieuViec}
            cacMucXuLy={cacMucXuLy}
            onMoMuc={onMoMuc}
            onMoDoiLich={onMoDoiLich}
          />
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
                <p
                  role="status"
                  className="em-dashboard-empty px-[15px] pt-1.5 pb-[17px] text-[#526581]"
                >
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
                    <table>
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
                        {trang.map((cuocHop) => {
                          const trangThai = layTrangThaiHienThiCuocHop(cuocHop)
                          const duocXuLy =
                            cuocHop.duocLapKeHoach ||
                            cuocHop.duocToChuc ||
                            cuocHop.yeuCauChoGuiCapTrenId != null
                          return (
                            <tr key={cuocHop.cuocHopId}>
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
                              <td>{cuocHop.ngayTao ? dinhDangNgayGio(cuocHop.ngayTao) : '—'}</td>
                              <td>
                                <span
                                  className={`em-dashboard-status ${THE_NHAN_TRANG_THAI[trangThai] || 'bg-slate-100 text-slate-700'}`}
                                >
                                  {TEN_TRANG_THAI[layNhanTrangThaiHoSo(cuocHop)] || trangThai}
                                </span>
                              </td>
                              <td>{cuocHop.tenNguoiDangXuLy || '—'}</td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </PhanTrangCuocHop>
            )}
          </section>
        </div>
        {(cuocHopDangDienRa || coLichHop) && (
          <div className="min-w-0 space-y-4">
            {cuocHopDangDienRa}
            {coLichHop && <LichSapToi duLieu={duLieuLich} onXemLich={() => onMoMuc('lich-hop')} />}
          </div>
        )}
      </div>

      {danhSach?.some(
        (hop) => hop.trangThai === 'DA_KET_THUC' && hop.duocToChuc && !hop.daHoanTatHoSo,
      ) && (
        <section className="rounded-xl border border-slate-200 phong-toi:border-phong-vien bg-white phong-toi:bg-phong-mat p-5">
          <h2 className="font-bold">Văn bản sau cuộc họp</h2>
          <ul className="mt-3 divide-y divide-slate-100 phong-toi:divide-phong-vien">
            {danhSach
              .filter(
                (hop) => hop.trangThai === 'DA_KET_THUC' && hop.duocToChuc && !hop.daHoanTatHoSo,
              )
              .map((hop) => (
                <li
                  key={hop.cuocHopId}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="font-semibold">{hop.tieuDe}</p>
                    <p className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">
                      Kết thúc · {dinhDangNgayGio(hop.thoiGianKetThucThucTe)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {['bien-ban', 'ket-luan'].map((tab) => (
                      <button
                        type="button"
                        key={tab}
                        className="rounded-lg border border-slate-200 phong-toi:border-phong-vien px-3 py-2 text-sm font-semibold text-blue-900 phong-toi:text-phong-xanh hover:bg-blue-50 phong-toi:hover:bg-phong-mat-noi"
                        onClick={() => onSoanVanBan(hop.cuocHopId, tab)}
                      >
                        {tab === 'bien-ban' ? 'Mở biên bản' : 'Mở kết luận'}
                      </button>
                    ))}
                  </div>
                </li>
              ))}
          </ul>
        </section>
      )}

      {danhSach && !loi && (
        <BaoCaoCuocHop
          danhSach={danhSach}
          nguoiDung={nguoiDung}
          lich={duLieuLich.loi || !coLichHop ? null : duLieuLich.lich}
        />
      )}
    </div>
  )
}
