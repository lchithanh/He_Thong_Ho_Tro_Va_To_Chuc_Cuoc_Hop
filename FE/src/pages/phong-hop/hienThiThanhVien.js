const LOP_KHUNG =
  'min-w-0 overflow-hidden rounded-2xl border border-slate-200 phong-toi:border-phong-vien bg-white phong-toi:bg-phong-mat shadow-sm'

const LOP_FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 phong-toi:focus-visible:outline-phong-focus'

const LOP_NHAN =
  'inline-flex w-fit items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold'

const MAU_DIEM_DANH = {
  tot: 'bg-green-100 text-green-800',
  loi: 'bg-rose-100 text-rose-800',
  'chu-y': 'bg-amber-100 text-amber-900',
  thuong: 'bg-slate-100 text-slate-700',
}

const TRANG_THAI_DIEM_DANH = {
  CO_MAT: { ten: 'Có mặt', mau: 'tot' },
  VANG_MAT: { ten: 'Vắng mặt', mau: 'loi' },
  DA_ROI: { ten: 'Đã rời họp', mau: 'chu-y' },
}

const VAI_TRO_TAI_HOP = { CHU_TRI: 'Chủ trì', THU_KY: 'Thư ký', THAM_DU: 'Thành viên' }

export { LOP_KHUNG, LOP_NHAN, LOP_FOCUS, MAU_DIEM_DANH, TRANG_THAI_DIEM_DANH, VAI_TRO_TAI_HOP }
