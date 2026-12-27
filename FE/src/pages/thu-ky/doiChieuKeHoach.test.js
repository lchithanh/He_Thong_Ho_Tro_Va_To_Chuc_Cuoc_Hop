import test from 'node:test'
import assert from 'node:assert/strict'
import { layThayDoiKeHoach, layThayDoiTep } from './doiChieuKeHoach.js'
test('chỉ hiển thị trường kế hoạch đã thay đổi, không coi ghi chú là nội dung', () => {
  const truoc = { tieuDe: 'Họp', noiDungDuKien: 'A', tyLeThamDuToiThieu: 0, ghiChuTrinh: 'Cũ' }
  const sau = { tieuDe: ' Họp ', noiDungDuKien: 'B', tyLeThamDuToiThieu: 50, ghiChuTrinh: 'Mới' }
  assert.deepEqual(
    layThayDoiKeHoach(truoc, sau).map((x) => x.khoa),
    ['noiDungDuKien', 'tyLeThamDuToiThieu'],
  )
})
test('không coi null và chuỗi rỗng là thay đổi', () => {
  assert.deepEqual(layThayDoiKeHoach({ mucTieu: null }, { mucTieu: '' }), [])
})
test('phân biệt tài liệu giữ nguyên, thêm và bỏ theo ID', () => {
  const a = { taiLieuId: 1 },
    b = { taiLieuId: 2 },
    c = { taiLieuId: 3 }
  assert.deepEqual(layThayDoiTep([a, b], [b, c]), { them: [c], bo: [a] })
})
