import { test } from 'node:test'
import assert from 'node:assert/strict'
import { taoNhomDieuHuong } from './nhomDieuHuong.js'

const muc = (id) => ({ id, ten: id })

test('Chỉ nhóm các mục được không gian cấp quyền điều hướng', () => {
  const lich = muc('lich-hop')
  const loiMoi = muc('loi-moi')
  const ds = [loiMoi, lich]
  assert.deepEqual(
    taoNhomDieuHuong(ds).map((n) => [n.id, n.muc]),
    [
      ['dieu-hanh', [lich]],
      ['tham-du', [loiMoi]],
    ],
  )
  assert.deepEqual(ds, [loiMoi, lich])
})

test('Đối soát kho tệp thuộc nhóm quản trị, không xuất hiện ở nhóm Khác', () => {
  const kho = muc('doi-soat-kho-tep')
  const taiKhoan = muc('tai-khoan')
  const nhom = taoNhomDieuHuong([kho, taiKhoan])
  assert.deepEqual(
    nhom.map((n) => [n.id, n.muc]),
    [['quan-tri', [taiKhoan, kho]]],
  )
})

test('Giữ lại mục chưa phân nhóm và không tạo nhóm rỗng', () => {
  assert.deepEqual(taoNhomDieuHuong([]), [])
  const moi = muc('muc-moi')
  assert.deepEqual(taoNhomDieuHuong([moi]), [{ id: 'khac', ten: 'Khác', muc: [moi] }])
})
