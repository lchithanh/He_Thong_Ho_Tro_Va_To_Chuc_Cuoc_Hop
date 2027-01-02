import test from 'node:test'
import assert from 'node:assert/strict'
import { bienBan, ketLuan, noiDungMau } from './mauHanhChinh.js'
import { tachDong } from '../utils/dinhDangVanBan.js'

test('Mẫu biên bản có đủ bốn mục và không nhân đôi phần ký', () => {
  const noiDung = noiDungMau(bienBan)
  assert.equal(noiDung.match(/^\*\*[IVX]+\./gm).length, 4)
  assert.match(noiDung, /Vắng mặt/)
  assert.doesNotMatch(noiDung, /Ký, ghi rõ/)
})

test('Mẫu kết luận có phân công, tách nơi nhận khỏi phần nội dung', () => {
  assert.match(noiDungMau(ketLuan), /phân công thực hiện/)
  assert.doesNotMatch(noiDungMau(ketLuan), /Nơi nhận:/)
  assert.equal(tachDong('[left] **Đánh giá**').can, 'left')
})
