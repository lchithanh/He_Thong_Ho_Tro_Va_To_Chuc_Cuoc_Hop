import { LOP_TRUONG } from '../../components/giaoDienPhongHop.js'

export default function BoLocThanhPhan({ danhSach, cacTruong, giaTri, onDoi, soKetQua }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi">
      <div className="grid gap-2 sm:grid-cols-[repeat(auto-fit,minmax(8rem,1fr))]">
        {cacTruong.map(([khoa, nhan, cacTen]) => {
          const danhMuc = [...new Set(danhSach.map((nguoi) => nguoi[khoa]).filter(Boolean))].sort(
            (a, b) => (cacTen?.[a] ?? a).localeCompare(cacTen?.[b] ?? b, 'vi'),
          )
          return (
            <label key={khoa} className="grid min-w-0 gap-1 text-xs font-semibold">
              {nhan}
              <select
                className={LOP_TRUONG + ' bg-white'}
                value={giaTri[khoa] ?? ''}
                onChange={(event) => {
                  onDoi({ ...giaTri, [khoa]: event.target.value })
                }}
              >
                <option value="">Tất cả</option>
                {giaTri[khoa] && !danhMuc.includes(giaTri[khoa]) && (
                  <option value={giaTri[khoa]}>{cacTen?.[giaTri[khoa]] ?? giaTri[khoa]}</option>
                )}
                {danhMuc.map((muc) => (
                  <option key={muc} value={muc}>
                    {cacTen?.[muc] ?? muc}
                  </option>
                ))}
              </select>
            </label>
          )
        })}
      </div>
      <p className="mt-2 text-xs text-slate-600 phong-toi:text-phong-chu-phu" aria-live="polite">
        Hiển thị {soKetQua}/{danhSach.length}
      </p>
    </div>
  )
}
