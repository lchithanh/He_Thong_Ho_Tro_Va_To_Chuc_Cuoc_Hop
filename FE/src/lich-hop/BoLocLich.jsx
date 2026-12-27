import { LocKhoangNgay } from '../components/GiaoDienPhongHop.jsx'
import Search from 'lucide-react/dist/esm/icons/search.mjs'
import { trangThaiLich } from './lichHopHienThi.js'

export function BoLocLich({
  tuKhoa,
  setTuKhoa,
  setLichDangXemId,
  phongLoc,
  setPhongLoc,
  cacPhong,
  trangThaiLoc,
  setTrangThaiLoc,
  cacTrangThai,
  coBoLoc,
  xoaBoLoc,
  khoangNgay,
  onKhoangNgay,
  doiKhoangNgay,
}) {
  return (
    <div className="em-calendar-filters em-calendar-unified-filters flex flex-wrap items-end gap-3 mb-3">
      <label className="text-xs font-semibold flex-[1.5] min-w-44">
        Tìm cuộc họp
        <span className="em-field mt-1 flex items-center gap-2">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            aria-label="Tìm cuộc họp hoặc phòng"
            placeholder="Tên họp, phòng, người đề xuất"
            value={tuKhoa}
            onChange={(e) => {
              setTuKhoa(e.target.value)
              setLichDangXemId(null)
            }}
            className="min-w-0 w-full outline-none"
          />
        </span>
      </label>
      <label className="text-xs font-semibold flex-1 min-w-36">
        Phòng họp
        <select
          className="em-field w-full block mt-1"
          value={phongLoc}
          onChange={(e) => {
            setPhongLoc(e.target.value)
            setLichDangXemId(null)
          }}
        >
          <option value="">Tất cả phòng</option>
          {cacPhong.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </label>
      <label className="text-xs font-semibold flex-1 min-w-36">
        Trạng thái
        <select
          className="em-field block w-full mt-1"
          value={trangThaiLoc}
          onChange={(e) => {
            setTrangThaiLoc(e.target.value)
            setLichDangXemId(null)
          }}
        >
          <option value="">Tất cả trạng thái</option>
          {cacTrangThai.map((t) => (
            <option key={t} value={t}>
              {trangThaiLich({ trangThai: t }).ten}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className="em-action em-calendar-reset"
        disabled={!coBoLoc}
        onClick={xoaBoLoc}
      >
        Xóa bộ lọc
      </button>
      {khoangNgay && onKhoangNgay && (
        <div className="em-calendar-date-filter">
          <LocKhoangNgay
            khoangNgay={khoangNgay}
            onKhoangNgay={doiKhoangNgay}
            ten="Ngày bắt đầu lịch họp"
          />
        </div>
      )}
    </div>
  )
}
