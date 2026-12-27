const TEN_TRANG_THAI = {
  DA_XAC_NHAN: 'Đã xác nhận',
  DE_XUAT: 'Đang đề xuất',
  TU_CHOI: 'Đã từ chối',
  DA_HUY: 'Đã hủy',
  THAY_THE: 'Đã thay thế',
}

function dinhDangThoiGian(thoiGian) {
  return thoiGian ? new Date(thoiGian).toLocaleString('vi-VN') : 'Chưa có thông tin'
}

export { TEN_TRANG_THAI, dinhDangThoiGian }
