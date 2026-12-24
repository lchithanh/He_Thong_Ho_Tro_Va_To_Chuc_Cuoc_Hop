import test from 'node:test'
import assert from 'node:assert/strict'
import { danhSachTep } from './khoTaiLieu.js'

test('Chỉ hiển thị PDF, Word, Excel và cho xem trực tiếp định dạng hỗ trợ', () => {
  const keHoach = ['A.PDF', 'B.doc', 'C.docx', 'D.xls', 'E.xlsx', 'F.png'].map((ten) => ({ ten }))
  assert.deepEqual(
    danhSachTep({ keHoach }, '', {}).map((t) => t.choXem),
    [true, false, true, false, true],
  )
})

test('Chỉ lấy đúng PDF hiện hành, loại văn bản thu hồi, nháp hoặc thiếu quyền', () => {
  const vb = {
    coTheXem: true,
    trangThai: 'DA_PHAT_HANH',
    hieuLuc: { trangThai: 'HIEN_HANH', phienBan: 3 },
  }
  const pdf = {
    'bien-ban': {
      phienBan: 3,
      tep: [1, 3].map((phienBan) => ({ phienBan, tenTep: phienBan + '.pdf' })),
    },
  }
  const lay = (bienBan) => danhSachTep({ bienBan }, '/api/cuoc-hop/7', pdf).map((t) => t.ten)
  assert.deepEqual(lay(vb), ['3.pdf'])
  assert.deepEqual(lay({ ...vb, coTheXem: false }), [])
  assert.deepEqual(lay({ ...vb, trangThai: 'NHAP' }), [])
  assert.deepEqual(lay({ ...vb, hieuLuc: { trangThai: 'DA_THU_HOI', phienBan: 3 } }), [])
})
