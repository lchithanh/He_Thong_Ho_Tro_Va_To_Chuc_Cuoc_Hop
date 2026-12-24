import { NhanHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_CHU_PHU } from '../../components/giaoDienPhongHop.js'

export default function KetQuaVongBau({ trangThai, ungVien, MAU_KET_QUA, KET_QUA, soPhieu }) {
  return (
    <section aria-label="Kết quả vòng bầu" className="min-w-0 space-y-3">
      <h5 className="font-bold">
        {trangThai === 'DA_HUY'
          ? 'Thống kê phiếu đã nhận (không công bố người thắng)'
          : 'Kết quả vòng bầu'}
      </h5>
      <ul className="space-y-2">
        {ungVien.map((u) => (
          <li
            className="rounded-lg border border-slate-200 p-2.5 phong-toi:border-phong-vien"
            key={u.ungVienId}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="wrap-anywhere">{u.hoTen}</strong>
              <span className="flex flex-wrap items-center gap-2">
                <span className={LOP_CHU_PHU + ' tabular-nums'}>{u.soLuotChon} lượt chọn</span>
                {u.ketQua && <NhanHoSo mau={MAU_KET_QUA[u.ketQua]}>{KET_QUA[u.ketQua]}</NhanHoSo>}
              </span>
            </div>
            {soPhieu > 0 && (
              <progress
                aria-label={`Lượt chọn của ${u.hoTen}`}
                value={u.soLuotChon}
                max={soPhieu}
                className={`mt-2 block h-2 w-full ${u.ketQua === 'DUOC_CHON' ? 'accent-emerald-700' : 'accent-blue-700'}`}
              />
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
