const TRANG_THAI = {
  CHUA_DIEM_DANH: [
    'Chưa tham gia',
    'bg-slate-100 text-slate-700 phong-toi:bg-phong-mat-noi phong-toi:text-phong-chu-phu',
  ],
  CO_MAT: [
    'Có mặt',
    'bg-emerald-50 text-emerald-800 phong-toi:bg-phong-nhan-xanh phong-toi:text-phong-xanh',
  ],
  VANG_MAT: [
    'Vắng mặt',
    'bg-rose-50 text-rose-800 phong-toi:bg-phong-nhan-do phong-toi:text-phong-do',
  ],
  DA_ROI: [
    'Đã rời họp',
    'bg-amber-50 text-amber-800 phong-toi:bg-phong-nhan-vang phong-toi:text-phong-vang',
  ],
}

const LOAI = {
  THONG_THUONG: 'Khách thông thường',
  DU_THINH: 'Dự thính',
  BAT_BUOC: 'Bắt buộc tham dự',
  NAM_THONG_TIN: 'Nắm thông tin',
  CHUA_PHAN_LOAI: 'Chưa phân loại',
}

const NUT =
  'rounded-lg border px-3 py-2 text-xs font-semibold disabled:opacity-45 phong-toi:hover:bg-phong-mat-noi'

const VIEN = 'border-slate-200 phong-toi:border-phong-vien'

const PHU = 'text-xs leading-relaxed text-slate-500 phong-toi:text-phong-chu-phu'

function dinhDangGio(thoiGian) {
  if (!thoiGian) return '—'
  const ngay = new Date(thoiGian)
  return Number.isNaN(ngay.getTime())
    ? '—'
    : ngay.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
}

export { TRANG_THAI, LOAI, NUT, VIEN, PHU, dinhDangGio }
