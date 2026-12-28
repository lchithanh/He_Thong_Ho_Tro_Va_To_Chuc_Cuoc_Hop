/** Chuẩn hóa tìm kiếm tiếng Việt, dùng chung cho menu, lịch và tài liệu. */
export function chuanHoaTimKiem(giaTri) {
  return String(giaTri ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replaceAll('đ', 'd')
    .trim()
}

export function khopTuKhoa(ten, tuKhoa) {
  // Tìm trên nhiều trường, bỏ qua trường trống khi ghép tên, mã hoặc mô tả.
  if (Array.isArray(ten)) {
    const cacPhan = []
    for (const phan of ten) {
      if (phan) cacPhan.push(phan)
    }
    ten = cacPhan.join(' ')
  }
  return chuanHoaTimKiem(ten).includes(chuanHoaTimKiem(tuKhoa))
}
