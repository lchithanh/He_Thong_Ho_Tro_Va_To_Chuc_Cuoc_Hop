import Search from 'lucide-react/dist/esm/icons/search.mjs'
import { LOP_TRUONG } from './quyChuanGiaoDien.js'
import LocKhoangNgay from './LocKhoangNgay.jsx'

export default function LocHoSo({
  tuKhoa,
  onTuKhoa,
  nhanTim,
  boLoc,
  onBoLoc,
  cacMuc,
  khoangNgay,
  onKhoangNgay,
  tenKhoangNgay,
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {cacMuc.length > 0 && (
        <div role="group" aria-label="Lọc theo trạng thái" className="flex flex-wrap gap-2">
          {cacMuc.map(([ma, ten, soLuong]) => (
            <button
              type="button"
              key={ma}
              aria-pressed={boLoc === ma}
              onClick={() => onBoLoc(ma)}
              className={
                'rounded-full px-3 py-1.5 text-xs font-semibold ' +
                (boLoc === ma
                  ? 'bg-blue-800 text-white phong-toi:bg-phong-nut'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 phong-toi:bg-phong-mat-noi phong-toi:text-phong-chu-phu phong-toi:hover:bg-phong-nhan-xanh')
              }
            >
              {ten}
              {soLuong != null && (
                <span className="ms-1.5 rounded-full bg-white/90 px-1.5 tabular-nums text-slate-800">
                  {soLuong}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
      {khoangNgay && (
        <LocKhoangNgay khoangNgay={khoangNgay} onKhoangNgay={onKhoangNgay} ten={tenKhoangNgay} />
      )}
      <div className="relative w-full sm:max-w-64">
        <Search
          size={15}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-500 phong-toi:text-phong-chu-phu"
        />
        <input
          type="search"
          aria-label={nhanTim}
          placeholder={nhanTim}
          className={LOP_TRUONG + ' pl-9'}
          value={tuKhoa}
          onChange={(event) => onTuKhoa(event.target.value)}
        />
      </div>
    </div>
  )
}
