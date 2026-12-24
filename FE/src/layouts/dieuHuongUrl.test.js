import test from 'node:test'
import assert from 'node:assert/strict'
import { docUrl, taoUrl, MUC_PHONG_HOP, TAB_HO_SO } from './dieuHuongUrl.js'

test('liên kết phòng họp cũ vẫn đọc được, tài liệu cũ là lưu trữ', () => {
  assert.equal(docUrl('#cuoc-hop/173').id, 173)
  assert.equal(docUrl('#cuoc-hop/173/bieu-quyet').tab, 'bieu-quyet')
  assert.equal(docUrl('#cuoc-hop/173/tai-lieu').tab, 'luu-tru')
  assert.equal(docUrl('#/cuoc-hop/173/tai-lieu').tab, 'tai-lieu')
})
test('mọi tab phòng họp khôi phục đúng URL và điểm quay lại', () => {
  for (const tab of MUC_PHONG_HOP) {
    const r = { loai: 'phong', id: 173, tab, tu: 'lich-hop', hoSoTab: 'ke-hoach', chiXem: true }
    assert.deepEqual(docUrl(taoUrl(r)), r)
  }
})
test('mọi tab hồ sơ hỗ trợ link trực tiếp', () => {
  for (const tab of TAB_HO_SO) {
    const r = { loai: 'ho-so', id: 173, tab, tu: 'de-xuat', chiXem: false }
    assert.deepEqual(docUrl(taoUrl(r)), r)
  }
})
test('menu, loại văn bản, đích thông báo và lập lịch được khôi phục', () => {
  const r = docUrl(
    taoUrl({
      loai: 'lam-viec',
      muc: 'ho-so-cho-duyet',
      tab: 'bien-ban-duyet',
      dich: 173,
      thongBao: 27,
      viec: true,
    }),
  )
  assert.equal(r.muc, 'ho-so-cho-duyet')
  assert.equal(r.tab, 'bien-ban-duyet')
  assert.equal(r.dich, 173)
  assert.equal(r.thongBao, 27)
  assert.equal(r.viec, true)
  const lich = docUrl(taoUrl({ loai: 'lam-viec', muc: 'lich-hop', lapLich: 173, tu: 'de-xuat' }))
  assert.equal(lich.lapLich, 173)
  assert.equal(lich.tu, 'de-xuat')
  assert.deepEqual(docUrl(taoUrl({ loai: 'quan-tri', muc: 'tai-khoan' })), {
    loai: 'quan-tri',
    muc: 'tai-khoan',
  })
})
test('từ chối id, tab và dạng URL không hợp lệ', () => {
  for (const hash of [
    '#/cuoc-hop/0',
    '#/cuoc-hop/-1',
    '#/cuoc-hop/2147483648',
    '#/cuoc-hop/173/sai',
    '#/ho-so/173/sai',
    '#/quan-tri/tai-khoan/thua',
    '#/lam-viec/%3Cscript%3E',
    '#/cuoc-hop/173/bieu-quyet/thua',
  ]) {
    assert.equal(docUrl(hash).loai, 'loi', hash)
  }
})
