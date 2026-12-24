import test from 'node:test'
import assert from 'node:assert/strict'
import { soSanhVanBan } from './soSanhVanBan.js'
test('thêm/xóa dòng có chung đầu cuối', () => {
  assert.deepEqual(soSanhVanBan('A\nB\nC', 'A\nD\nC'), [
    { loai: 'giong', noiDung: 'A' },
    { loai: 'xoa', noiDung: 'B' },
    { loai: 'them', noiDung: 'D' },
    { loai: 'giong', noiDung: 'C' },
  ])
})
test('dòng giống nhau với CRLF, văn bản rỗng', () => {
  assert.equal(
    soSanhVanBan('A\r\nB', 'A\nB').every((r) => r.loai === 'giong'),
    true,
  )
  assert.deepEqual(soSanhVanBan('', 'A'), [{ loai: 'them', noiDung: 'A' }])
})
test('văn bản rất dài vẫn tái dựng chính xác hai nguồn', () => {
  const a = 'A\n'.repeat(1100) + 'C',
    b = 'B\n'.repeat(1100) + 'C'
  const ds = soSanhVanBan(a, b)
  assert.equal(
    ds
      .filter((r) => r.loai !== 'them')
      .map((r) => r.noiDung)
      .join('\n'),
    a,
  )
  assert.equal(
    ds
      .filter((r) => r.loai !== 'xoa')
      .map((r) => r.noiDung)
      .join('\n'),
    b,
  )
})
