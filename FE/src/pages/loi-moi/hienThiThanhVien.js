const TEN_TRANG_THAI_MOI = {
  CHO_PHAN_HOI: 'Chờ phản hồi',
  DA_XAC_NHAN: 'Đã xác nhận',
  TU_CHOI: 'Từ chối',
  DA_HUY: 'Đã thu hồi',
}

const TEN_VAI_TRO = {
  THAM_DU: 'Người tham dự',
  THU_KY: 'Thư ký',
  THU_KY_CUOC_HOP: 'Thư ký tổ chức',
  THU_KY_LANH_DAO: 'Thư ký lãnh đạo',
  CHU_TRI: 'Chủ trì',
}

const LOAI_THAM_DU = {
  BAT_BUOC: 'Bắt buộc tham dự',
  NAM_THONG_TIN: 'Tham dự để nắm thông tin',
  CHUA_PHAN_LOAI: 'Chưa phân loại',
}

function nhanLoaiThamDu(loai) {
  return LOAI_THAM_DU[loai] ?? LOAI_THAM_DU.CHUA_PHAN_LOAI
}

function mauTrangThaiMoi(trangThai) {
  if (trangThai === 'DA_XAC_NHAN') return 'bg-emerald-50 text-emerald-800'
  if (trangThai === 'TU_CHOI' || trangThai === 'DA_HUY') return 'bg-rose-50 text-rose-800'
  return 'bg-amber-50 text-amber-900'
}

export { TEN_TRANG_THAI_MOI, TEN_VAI_TRO, LOAI_THAM_DU, nhanLoaiThamDu, mauTrangThaiMoi }
