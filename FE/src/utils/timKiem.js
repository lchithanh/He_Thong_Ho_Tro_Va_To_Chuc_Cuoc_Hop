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
  return chuanHoaTimKiem(ten).includes(chuanHoaTimKiem(tuKhoa))
}
