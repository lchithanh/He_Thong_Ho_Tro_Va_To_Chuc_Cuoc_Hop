import test from 'node:test'
import assert from 'node:assert/strict'
import { chonNhom, loiChon, tepChung } from './phanPhoi.js'

const chuTri = { ma: 'tv-1', coEmail: true, tep: ['bien-ban', 'ket-luan', 'diem-danh'] }
const tv = { ma: 'tv-2', coEmail: false, tep: ['bien-ban', 'ket-luan'] }
const khach = { ma: 'kh-1', khach: true, coEmail: true, tep: ['bien-ban'] }

test('Chọn nhóm, chọn lại và bỏ một người không làm mất các nhóm khác', () => {
  const ds = chonNhom(['kh-1', 'tv-1'], [chuTri, tv], true)
  assert.deepEqual(ds, ['kh-1', 'tv-1', 'tv-2'])
  assert.deepEqual(chonNhom(ds, [tv], false), ['kh-1', 'tv-1'])
})

test('Chỉ đính kèm được tệp chung của tất cả người nhận', () => {
  assert.deepEqual(tepChung([]), [])
  assert.deepEqual(tepChung([chuTri, tv]), ['bien-ban', 'ket-luan'])
  assert.deepEqual(tepChung([chuTri, khach]), ['bien-ban'])
})

test('Cấp riêng từng văn bản, không bắt buộc gửi email', () => {
  assert.equal(loiChon([tv], ['ket-luan'], false, false), '')
  assert.ok(loiChon([tv], ['ket-luan'], true, false))
  assert.equal(loiChon([khach], ['bien-ban'], false, false), '')
  assert.ok(loiChon([khach, tv], ['ket-luan'], false, false))
  assert.equal(loiChon([khach], ['bien-ban'], true, true), '')
  assert.ok(loiChon([khach], [], false, false))
  assert.ok(loiChon([], ['bien-ban'], false, false))
  assert.ok(loiChon([{ ...chuTri, tep: [] }], ['bien-ban'], true, true))
})
