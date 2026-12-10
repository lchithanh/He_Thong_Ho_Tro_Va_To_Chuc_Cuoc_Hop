// Nhận diện tiêu đề nguồn cũ và nguồn có mã tham chiếu của trợ lý.
// Không tự xóa nội dung người dùng đã soạn khi phát hiện nguồn bị trùng.
export function chuanHoaDongNguon(text) {
  return String(text ?? '').replace(/\r\n?/g, '\n')
    .replace(/^\[BQ-(\d+)\] (Biểu quyết #\1:)/gm, '$2')
    .replace(/^\[BC-(\d+)\] (Bầu chọn #\1:)/gm, '$2')
}
export function daCoKetQua(vanBan, noiDung) {
  const dau = chuanHoaDongNguon(noiDung).split('\n')[0]
  const ma = /^(Biểu quyết|Bầu chọn) #\d+:/.exec(dau)?.[0]
  const dong = chuanHoaDongNguon(vanBan).split('\n').map(d => d.trim())
  return ma ? dong.some(d => d.startsWith(ma)) : dong.includes(dau.trim())
}
export function daCoGhiChu(vanBan) {
  return /^(GHI CHÚ CUỘC HỌP|ĐIỂM DANH THÀNH VIÊN NỘI BỘ)\s*$/m.test(chuanHoaDongNguon(vanBan))
}
