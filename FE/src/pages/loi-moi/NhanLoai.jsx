import { nhanLoaiThamDu } from './hienThiThanhVien.js'

function NhanLoai({ loai }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${loai === 'BAT_BUOC' ? 'bg-amber-50 text-amber-900' : loai === 'NAM_THONG_TIN' ? 'bg-blue-50 text-blue-900' : 'bg-slate-100 text-slate-700'}`}
    >
      {nhanLoaiThamDu(loai)}
    </span>
  )
}

export { NhanLoai }
