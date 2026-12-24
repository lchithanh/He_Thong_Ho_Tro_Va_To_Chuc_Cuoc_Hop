import { test } from 'node:test'
import assert from 'node:assert/strict'
import { menuCanBo, dichXuLy, uuTienCuocHop } from './dieuHuongTheoViec.js'

const menu = [
  'lich-hop',
  'de-xuat',
  'cuoc-hop-duoc-giao',
  'ho-so-chuyen-cap',
  'ho-so-cho-duyet',
  'van-ban-cho-phat-hanh',
  'tao-bieu-quyet',
  'van-ban-da-phat-hanh',
].map((id) => ({ id }))
const ids = (hoSo, so = {}, chon) => menuCanBo(menu, hoSo, so, 5, chon).map((m) => m.id)

test('Cán bộ tham dự giữ lịch và văn bản đã phát hành', () => {
  assert.deepEqual(ids([{ nguoiChuTriId: 6, trangThai: 'DANG_DIEN_RA' }]), [
    'lich-hop',
    'van-ban-da-phat-hanh',
  ])
})
test('Chủ trì tạo biểu quyết khi cuộc họp đã duyệt hoặc đang diễn ra', () => {
  for (const trangThai of ['DA_DUYET', 'DANG_DIEN_RA', 'DA_KET_THUC'])
    assert.equal(
      ids([{ nguoiChuTriId: 5, trangThai }]).includes('tao-bieu-quyet'),
      trangThai !== 'DA_KET_THUC',
    )
})
test('Hiện hồ sơ bàn giao và hàng đợi có việc, giữ trang vừa xử lý', () => {
  assert.deepEqual(
    ids([{ yeuCauBanGiaoId: 12 }], { 'ho-so-cho-duyet': 1 }, 'van-ban-cho-phat-hanh'),
    [
      'lich-hop',
      'cuoc-hop-duoc-giao',
      'ho-so-cho-duyet',
      'van-ban-cho-phat-hanh',
      'van-ban-da-phat-hanh',
    ],
  )
})
test('Điều hướng theo người nhận và bước duyệt', () => {
  assert.deepEqual(dichXuLy('BIEN_BAN_CHO_DUYET'), ['ho-so-cho-duyet', 'bien-ban-duyet'])
  assert.deepEqual(dichXuLy('KET_LUAN_CHO_DUYET'), ['ho-so-cho-duyet', 'ket-luan'])
  assert.deepEqual(dichXuLy('BIEN_BAN_DA_DUYET'), ['van-ban-cho-phat-hanh', 'bien-ban-phat-hanh'])
  assert.equal(dichXuLy('KET_LUAN_DA_DUYET'), null)
})
test('Chỉ ưu tiên hồ sơ được API trả về, không sửa danh sách gốc', () => {
  const ds = [{ cuocHopId: 7 }, { cuocHopId: 8 }]
  assert.deepEqual(uuTienCuocHop(ds, '8'), [ds[1], ds[0]])
  assert.deepEqual(uuTienCuocHop(ds, 9), ds)
})
