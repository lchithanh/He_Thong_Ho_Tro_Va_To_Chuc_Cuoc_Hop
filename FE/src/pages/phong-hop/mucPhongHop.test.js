import test from 'node:test'
import assert from 'node:assert/strict'
import { taoDieuHuong } from './mucPhongHop.js'
const quyen = { daTai: true, dangHop: true }
test('Chỉ xem hồ sơ không mở được tab biểu quyết hoặc sổ thư ký', () => {
  const ketQua = taoDieuHuong('bieu-quyet', {
    ...quyen,
    chiXemHoSo: true,
    laThuKy: true,
    coMat: true,
  })
  assert.equal(ketQua.mucHienTai.id, 'tai-lieu')
  assert.equal(ketQua.cacNhom.length, 1)
  assert.equal(ketQua.mucQuyetDinh.length, 0)
})
test('Thư ký chưa có mặt được điều hành bầu chọn nhưng không có mục bỏ phiếu biểu quyết', () => {
  const ketQua = taoDieuHuong('bieu-quyet', { ...quyen, laThuKy: true })
  assert.equal(ketQua.mucHienTai.id, 'diem-danh')
  assert.deepEqual(
    ketQua.mucQuyetDinh.map((m) => m.id),
    ['bau-chon', 'nghi-quyet'],
  )
})
test('Thành viên có mặt có một nhóm quyết định, không thấy tab điều hành', () => {
  const ketQua = taoDieuHuong('bau-chon', { ...quyen, coMat: true })
  assert.equal(ketQua.nhomHienTai, 'quyet-dinh')
  assert.deepEqual(
    ketQua.cacNhom.map((m) => m.id),
    ['noi-dung', 'quyet-dinh', 'tai-lieu'],
  )
  assert.equal(taoDieuHuong('bau-chon', quyen).mucHienTai.id, 'noi-dung')
})
