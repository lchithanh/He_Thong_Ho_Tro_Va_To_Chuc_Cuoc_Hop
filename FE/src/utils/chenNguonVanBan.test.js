import test from 'node:test'
import assert from 'node:assert/strict'
import {
  daCoKetQua,
  daCoGhiChu,
  chuanHoaDongNguon,
  chenMucNguonConThieu,
  chenKetQuaConThieu,
} from './chenNguonVanBan.js'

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

test('bổ sung thông tin họp và khách mời, không ghi đè điểm danh đã có', () => {
  const hienTai = 'Điều đã ghi\n\nĐIỂM DANH THÀNH VIÊN NỘI BỘ\nA (đã sửa)'
  const nguon =
    'THÔNG TIN CUỘC HỌP\nHọp A\n\nĐIỂM DANH THÀNH VIÊN NỘI BỘ\nA (gốc)\n\nĐIỂM DANH KHÁCH MỜI\nB'
  const kq = chenMucNguonConThieu(hienTai, nguon)
  assert.equal(kq.daChen, 2)
  assert.equal(kq.daCo, 1)
  assert.ok(kq.noiDung.includes('A (đã sửa)'))
  assert.ok(!kq.noiDung.includes('A (gốc)'))
  assert.equal(chenMucNguonConThieu(kq.noiDung, nguon).noiDung, kq.noiDung)
})
test('chèn hàng loạt chỉ thêm kết quả còn thiếu và không có bất thường', () => {
  const daCo = 'Biểu quyết #7: Kế hoạch\n2/3 người đã bỏ phiếu'
  const moi = 'Bầu chọn #8: Bầu đại diện\n3/3 cử tri đã bỏ phiếu'
  const nguon = [
    { noiDung: daCo },
    { noiDung: moi },
    { noiDung: 'Bầu chọn #9: Sai', batThuong: true },
  ]
  const kq = chenKetQuaConThieu(daCo + '\nGhi chép khác', nguon)
  assert.equal(kq.daChen, 1)
  assert.equal(kq.daCo, 1)
  assert.equal(kq.batThuong, 1)
  assert.ok(kq.noiDung.includes(moi))
  assert.ok(!kq.noiDung.includes('#9'))
  assert.equal(chenKetQuaConThieu(kq.noiDung, nguon).noiDung, kq.noiDung)
})
