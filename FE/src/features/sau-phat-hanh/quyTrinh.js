export const ten = { DINH_CHINH: 'Đính chính', THAY_THE: 'Thay thế', THU_HOI: 'Thu hồi' }
export const nhan = {
  CHO_TIEP_NHAN: 'Chờ thư ký tiếp nhận',
  DANG_XU_LY: 'Thư ký đang xử lý',
  CHO_DUYET: 'Chờ chủ trì duyệt',
  CAN_SUA: 'Cần chỉnh sửa',
  DA_DUYET: 'Đã duyệt',
  TU_CHOI: 'Đã từ chối',
  HUY: 'Đã hủy',
}
export function buocTiepTheo(state, chuTri) {
  if (!state || ['DA_DUYET', 'TU_CHOI', 'HUY'].includes(state)) return chuTri ? 'GIAO' : 'TRINH'
  if (state === 'CHO_DUYET') return chuTri ? 'XEM' : 'CHO'
  if (chuTri) return 'HUY'
  if (state === 'CHO_TIEP_NHAN') return 'NHAN'
  return ['CAN_SUA', 'DANG_XU_LY'].includes(state) ? 'SUA' : 'CHO'
}
