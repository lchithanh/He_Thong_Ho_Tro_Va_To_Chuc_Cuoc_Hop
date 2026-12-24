import { choChot, conDungDeXuat } from './uuTienDoiLich.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { xepDoiLich, loaiThayDoi } from './uuTienDoiLich.js'

test('Chủ trì chưa trả lời được ưu tiên theo hạn, bỏ qua lịch chỉ thông báo và đã phản hồi', () => {
  const chung = { conHan: true, laChuTri: true, hanPhanHoi: '2026-12-22T08:00' }
  const ds = [
    { batBuoc: false },
    { dongY: false },
    { dongY: true },
    { conHan: false },
    { laChuTri: false },
    { hanPhanHoi: '2026-12-23T10:00' },
    {},
  ].map((m, id) => ({ ...chung, ...m, id }))
  assert.deepEqual(
    ds
      .sort(xepDoiLich)
      .slice(0, 3)
      .map((m) => m.id),
    [6, 5, 4],
  )
})
test('Phân biệt đổi phòng do bảo trì với thay đổi thời gian', () => {
  const m = { tenPhongCu: 'A', tenPhongMoi: 'B', batDauCu: '08:00', batDauMoi: '08:00' }
  assert.equal(loaiThayDoi(m), 'Đổi phòng · Giữ nguyên giờ')
  assert.equal(loaiThayDoi({ ...m, ketThucMoi: '10:00' }), 'Đổi giờ và phòng')
  assert.equal(loaiThayDoi({ ...m, tenPhongMoi: 'A', batDauMoi: '09:00' }), 'Đổi thời gian')
})

const lich = { duocChot: true, tong: 3, dongY: 3, tuChoi: 0, batDauMoi: '2026-12-21T10:10:00' }
const luc = Date.parse('2026-12-21T09:50:00+07:00')
test('Có quyền và đủ đồng ý thì chốt được trước hạn, kể cả khi không có ai bắt buộc', () => {
  assert.ok(choChot(lich, luc))
  assert.ok(choChot({ ...lich, tong: 0, dongY: 0 }, luc))
})
test('Không mở chốt nếu thiếu quyền, thiếu phiếu, có từ chối hoặc quá giờ', () => {
  for (const khac of [
    { duocChot: false },
    { duocChot: undefined },
    { dongY: 2 },
    { dongY: 2, tuChoi: 1 },
    { batDauMoi: null },
  ]) {
    assert.equal(choChot({ ...lich, ...khac }, luc), false)
  }
  assert.equal(choChot(lich, Date.parse('2026-12-21T03:10:00Z')), false)
})
test('Vô hiệu hóa xác nhận nếu lịch đã biến mất hoặc đề xuất thay đổi sau đồng bộ', () => {
  const chon = { ...lich, lichHopId: 8, tenPhongMoi: 'A2' }
  for (const list of [
    [],
    [{ ...chon, lichHopId: 9 }],
    [{ ...chon, tenPhongMoi: 'B1' }],
    [{ ...chon, duocChot: false }],
  ]) {
    assert.equal(
      list.filter((m) => choChot(m, luc)).some((m) => conDungDeXuat(chon, m)),
      false,
    )
  }
  assert.ok(conDungDeXuat(chon, { ...chon }))
})
