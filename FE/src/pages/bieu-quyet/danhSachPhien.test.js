import test from 'node:test'
import assert from 'node:assert/strict'
import { danhSachPhien } from './danhSachPhien.js'
const phien = {
  cuocHopId: 182,
  nghiQuyetId: 1,
  bieuQuyetId: 786,
  daBoPhieu: false,
  tieuDe: 'Đầu tư',
  thoiGianBatDau: '2026-12-28T08:00:00',
}
const duLieu = {
  DANG_MO: {
    ds: [
      phien,
      phien,
      { ...phien, bieuQuyetId: 787 },
      { ...phien, cuocHopId: 183, bieuQuyetId: 788 },
      { ...phien, nghiQuyetId: 2, bieuQuyetId: 789 },
    ],
  },
  DA_DONG: { ds: [{ ...phien, bieuQuyetId: 787, daBoPhieu: true }] },
}
const loc = { cuocHopId: 182, nghiQuyetId: 1 }
test('Gộp trùng theo mã phiên trong đúng cuộc họp và nghị quyết, ưu tiên trạng thái đã đóng', () => {
  const kq = danhSachPhien(duLieu, loc)
  assert.equal(kq.soMo, 1)
  assert.equal(kq.soDong, 1)
  assert.equal(kq.soCanBoPhieu, 1)
  assert.deepEqual(
    kq.daLoc.map((p) => p.trangThai),
    ['DANG_MO', 'DA_DONG'],
  )
  assert.equal(phien.trangThai, undefined)
})
test('Đếm theo tìm kiếm trước khi chọn bộ lọc, xử lý chế độ chỉ tải phiên mở', () => {
  const kq = danhSachPhien(duLieu, { ...loc, tuKhoa: 'dau tu', boLoc: 'CAN_BO_PHIEU' })
  assert.equal(kq.daLoc.length, 1)
  assert.equal(kq.cacMuc[0][2], 2)
  assert.equal(danhSachPhien(duLieu, { ...loc, chiPhienDangMo: true }).soMo, 2)
})
