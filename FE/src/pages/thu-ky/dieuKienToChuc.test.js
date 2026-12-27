import test from 'node:test'
import assert from 'node:assert/strict'
import { coTheBatDau, tongHopTyLe } from './dieuKienToChuc.js'

const du = {
  duocBatDau: true,
  duocNgoaiLe: false,
  datTyLe: true,
  canXuLy: [],
  dieuKien: [{ ma: 'CHU_TRI', dat: true }],
}
test('không hiển thị đủ điều kiện khi còn lý do khóa kể cả ngưỡng bằng không', () => {
  assert.equal(coTheBatDau({ ...du, canXuLy: ['Chủ trì chưa có mặt'] }), false)
  assert.equal(coTheBatDau({ ...du, dieuKien: [{ ma: 'BAT_BUOC', dat: false }] }), false)
  assert.equal(coTheBatDau({ ...du, dieuKien: [{ ma: 'DE_NGHI_HUY', dat: false }] }), false)
})
test('chỉ bật nút khi API đủ điều kiện', () => {
  assert.equal(coTheBatDau(null), false)
  assert.equal(coTheBatDau(du), true)
  assert.equal(coTheBatDau({ ...du, duocBatDau: false }), false)
})
test('ngoại lệ chỉ cho ngưỡng tỷ lệ và phải nhập lý do', () => {
  const bc = {
    ...du,
    duocBatDau: false,
    duocNgoaiLe: true,
    datTyLe: false,
    dieuKien: [{ ma: 'TY_LE', dat: false }],
  }
  assert.equal(coTheBatDau(bc, '  '), false)
  assert.equal(coTheBatDau(bc, 'Khẩn cấp'), true)
  assert.equal(coTheBatDau(bc, 'x'.repeat(1001)), false)
  assert.equal(
    coTheBatDau({ ...bc, dieuKien: [{ ma: 'PHONG', dat: false }, ...bc.dieuKien] }, 'Khẩn cấp'),
    false,
  )
})
test('dùng đúng mẫu số sau khi loại người nắm thông tin', () => {
  assert.deepEqual(tongHopTyLe({ coMat: 3, tongMoi: 10, coMatTinhTyLe: 3, tongTinhTyLe: 4 }), {
    coMat: 3,
    tong: 4,
    hienThi: '75.0',
  })
  assert.deepEqual(tongHopTyLe({ coMat: 3, tongMoi: 10, coMatTinhTyLe: 0, tongTinhTyLe: 0 }), {
    coMat: 0,
    tong: 0,
    hienThi: '0.0',
  })
})

test('có thể xác nhận cảnh báo bắt buộc tham dự kể cả đã đạt tỷ lệ', () => {
  const bc = {
    ...du,
    duocBatDau: false,
    duocNgoaiLe: true,
    dieuKien: [{ ma: 'BAT_BUOC', dat: false, batBuoc: false }],
    canXacNhan: ['Thiếu người'],
  }
  assert.equal(coTheBatDau(bc), false)
  assert.equal(coTheBatDau(bc, 'Chủ trì xác nhận'), true)
  assert.equal(coTheBatDau({ ...bc, duocNgoaiLe: false }, 'Không có quyền'), false)
})
test('demo bắt đầu trước cửa sổ điểm danh với lý do nhưng không bỏ qua khóa cứng', () => {
  const bc = {
    ...du,
    cheDoDemo: true,
    gioiHanLyDo: 993,
    duocBatDau: false,
    duocNgoaiLe: true,
    dieuKien: [{ ma: 'GIO_HOP', dat: false, batBuoc: false }],
    canXacNhan: ['Sớm'],
  }
  assert.equal(coTheBatDau(bc, 'Kiểm thử'), true)
  assert.equal(coTheBatDau(bc, 'x'.repeat(994)), false)
  assert.equal(coTheBatDau({ ...bc, canXuLy: ['Đang hủy'] }, 'Kiểm thử'), false)
  assert.equal(
    coTheBatDau({ ...bc, dieuKien: [{ ma: 'GIO_HOP', dat: false, batBuoc: true }] }, 'Kiểm thử'),
    false,
  )
})
