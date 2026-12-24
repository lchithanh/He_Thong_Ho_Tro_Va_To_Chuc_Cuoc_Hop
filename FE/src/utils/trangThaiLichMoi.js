// Các quy tắc hiển thị và bộ đếm dùng chung. Quyền ghi phản hồi vẫn do Backend kiểm tra.
export function canPhanHoiDoiLich(muc) {
  return muc.batBuoc !== false && muc.conHan === true && muc.dongY == null
}

export function khopPhanHoi(muc, loc) {
  if (!loc) return true
  if (loc === 'nam-thong-tin') return muc.batBuoc === false
  if (muc.batBuoc === false) return false
  if (loc === 'het-han') return !muc.conHan && muc.dongY == null
  if (loc === 'cho') return canPhanHoiDoiLich(muc)
  if (loc === 'dong-y') return muc.dongY === true
  if (loc === 'tu-choi') return muc.dongY === false
  return false
}

export function trangThaiHienThi(muc) {
  if (['CHO_PHAN_HOI', 'DA_XAC_NHAN'].includes(muc.trangThaiMoi)) {
    if (muc.trangThaiCuocHop === 'DA_HUY') return 'CUOC_HOP_DA_HUY'
    if (muc.trangThaiLich === 'DA_HUY') return 'LICH_DA_HUY'
    if (muc.trangThaiMoi === 'CHO_PHAN_HOI' && muc.coThePhanHoi === false) return 'TAM_DUNG'
  }
  return muc.trangThaiMoi
}

export function khopLocLoiMoi(muc, loc) {
  const trangThai = trangThaiHienThi(muc)
  return (
    loc === 'tat-ca' ||
    (loc === 'DA_HUY'
      ? ['DA_HUY', 'LICH_DA_HUY', 'CUOC_HOP_DA_HUY'].includes(trangThai)
      : loc === trangThai)
  )
}

/** Lời mời thông thường: phân loại tham dự khác với yêu cầu phản hồi dời lịch. */
export function tenLoaiThamDu(loai) {
  return (
    { BAT_BUOC: 'Bắt buộc tham dự', NAM_THONG_TIN: 'Tham dự để nắm thông tin' }[loai] ??
    'Chưa phân loại tham dự'
  )
}

export function coTheDoiPhanHoiLoiMoi(muc) {
  return (
    muc?.coThePhanHoi === true &&
    ['CHO_PHAN_HOI', 'DA_XAC_NHAN', 'TU_CHOI'].includes(muc.trangThaiMoi) &&
    muc.trangThaiCuocHop !== 'DA_HUY' &&
    muc.trangThaiLich !== 'DA_HUY'
  )
}

export function coTheMoiLaiLoiMoi(muc) {
  return (
    muc?.coTheMoiLai === true &&
    muc.vaiTroTaiCuocHop === 'THAM_DU' &&
    ['DA_HUY', 'TU_CHOI'].includes(muc.trangThaiMoi)
  )
}
