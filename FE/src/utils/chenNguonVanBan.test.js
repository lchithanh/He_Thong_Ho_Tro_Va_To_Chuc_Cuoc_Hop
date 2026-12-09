import test from 'node:test'
import assert from 'node:assert/strict'
import { daCoKetQua, daCoGhiChu, chuanHoaDongNguon } from './chenNguonVanBan.js'

test('không chèn trùng kết quả cũ hoặc kết quả từ trợ lý', () => {
  const kq = 'Biểu quyết #771: Kế hoạch\n7/7 người đã bỏ phiếu'
  assert.equal(daCoKetQua('[BQ-771] ' + kq, kq), true)
  assert.equal(daCoKetQua(kq, '[BQ-771] ' + kq), true)
  assert.equal(daCoKetQua('Biểu quyết #77: Khác', kq), false)
  assert.equal(daCoKetQua('Bầu chọn #771: Khác', kq), false)
  assert.equal(daCoKetQua('[BQ-77] ' + kq, kq), false)
})
test('nhận diện mục ghi chú hoặc điểm danh đã có', () => {
  assert.equal(daCoGhiChu('NỘI DUNG CÓ CĂN CỨ\nGHI CHÚ CUỘC HỌP\n[GC-33]'), true)
  assert.equal(daCoGhiChu('Mở đầu\r\nĐIỂM DANH THÀNH VIÊN NỘI BỘ\r\nA'), true)
  assert.equal(daCoGhiChu('Nội dung khác'), false)
})
test('không loại mã tham chiếu không khớp ID', () => {
  assert.equal(chuanHoaDongNguon('[BC-9] Bầu chọn #8: Kế hoạch'), '[BC-9] Bầu chọn #8: Kế hoạch')
})
