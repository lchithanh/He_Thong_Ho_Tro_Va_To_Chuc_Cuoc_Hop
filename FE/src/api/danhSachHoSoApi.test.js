import test from 'node:test'
import assert from 'node:assert/strict'
import { taoThamSoTrang } from './danhSachHoSoApi.js'

test('Gửi trang và toàn bộ bộ lọc về máy chủ', () => {
  const params = new URLSearchParams(taoThamSoTrang({
    trang: 2, tuKhoa: 'họp tháng 12', loc: 'chua-cap',
    khoangNgay: { tuNgay: '2026-12-01', denNgay: '2026-12-31' },
  }))
  assert.equal(params.get('trang'), '2')
  assert.equal(params.get('coTrang'), '10')
  assert.equal(params.get('tuKhoa'), 'họp tháng 12')
  assert.equal(params.get('loc'), 'chua-cap')
  assert.equal(params.get('tuNgay'), '2026-12-01')
  assert.equal(params.get('denNgay'), '2026-12-31')
})
