import test from 'node:test'
import assert from 'node:assert/strict'
import { nguoiPhatBieuTheoNguon } from './nguoiPhatBieuTongHop.js'

const notes = [
  { ghiChuId: 104, phienBan: 1, nguoiPhatBieu: 'Chủ trì' },
  { ghiChuId: 105, phienBan: 1, nguoiPhatBieu: 'Thư ký' },
  { ghiChuId: 106, phienBan: 1, nguoiPhatBieu: 'Chủ trì' },
  { ghiChuId: 107, phienBan: 2, nguoiPhatBieu: 'Tên đã sửa' },
  { ghiChuId: 108, phienBan: 1, nguoiPhatBieu: '' },
  { ghiChuId: 109, phienBan: 1, nguoiPhatBieu: 'Cán bộ', nguonAi: [{ phienAmId: 10 }] },
]
const sources = notes.map((n) => ({ ghiChuId: n.ghiChuId, phienBan: 1 }))
test('ghi chú gốc cung cấp người phát biểu, không lấy tên từ văn bản AI', () => {
  assert.deepEqual(
    nguoiPhatBieuTheoNguon({ nguon: [104], noiDung: 'Thư ký nói' }, notes, sources).ten,
    ['Chủ trì'],
  )
})
test('nhiều nguồn hiển thị tất cả người ghi nhận, không trùng', () => {
  assert.deepEqual(nguoiPhatBieuTheoNguon({ nguon: [104, 105, 106] }, notes, sources).ten, [
    'Chủ trì',
    'Thư ký',
  ])
})
test('không gán tên từ nguồn đã sửa hoặc bị xóa', () => {
  const result = nguoiPhatBieuTheoNguon({ nguon: [107, 999] }, notes, sources)
  assert.deepEqual(result.ten, [])
  assert.equal(result.thieuNguon, true)
})
test('ghi chú không chỉ định người phát biểu và ghi chú có nguồn AI được đánh dấu', () => {
  const result = nguoiPhatBieuTheoNguon({ nguon: [108, 109] }, notes, sources)
  assert.deepEqual(result.ten, ['Cán bộ'])
  assert.equal(result.khongChiDinh, true)
  assert.equal(result.coNguonAi, true)
})
test('không suy diễn khi hồ sơ lịch sử không có phiên bản nguồn', () => {
  assert.equal(nguoiPhatBieuTheoNguon({ nguon: [104] }, notes, []).thieuNguon, true)
})
