import { test } from 'node:test'
import assert from 'node:assert/strict'
import { taoBanSao } from './xuatVanBan.js'

for (const [kieu, dau] of [['docx', 'PK'], ['pdf', '%PDF-']]) {
  test('Xuất bản sao tiếng Việt dạng ' + kieu, async () => {
    const tep = await taoBanSao({
      tenLoai: 'Kết luận', tieuDe: 'Kết luận cuộc họp', trangThai: 'Bản nháp',
      noiDung: '[BQ-776] Phương án dẫn đầu: A\n[BC-54] Kết quả cuối đã chốt',
    }, kieu)
    assert.equal(await tep.slice(0, dau.length).text(), dau)
    assert.ok(tep.size > 1000)
  })
}
