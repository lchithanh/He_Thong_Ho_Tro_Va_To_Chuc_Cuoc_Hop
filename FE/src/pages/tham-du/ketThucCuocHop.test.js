import test from 'node:test'
import assert from 'node:assert/strict'
import { coTheXacNhanKetThuc, thongKePhienKetThuc } from './ketThucCuocHop.js'

const s = { baoCao: { duocKetThuc: true, phienCanDong: [] }, daDoiChieu: true }
test('không bắt buộc ghi chú, AI hoặc nghị quyết đã thông qua', () =>
  assert.equal(coTheXacNhanKetThuc(s), true))
test('chặn nếu còn lượt hoặc báo cáo chưa tải', () => {
  assert.equal(coTheXacNhanKetThuc({ ...s, baoCao: null }), false)
  assert.equal(
    coTheXacNhanKetThuc({ ...s, baoCao: { duocKetThuc: true, phienCanDong: [{ loai: 'de-cu' }] } }),
    false,
  )
})
test('chặn khi chưa đối chiếu, còn ghi chú chưa lưu hoặc đang gửi', () => {
  for (const v of [
    { daDoiChieu: false },
    { ghiChuChuaLuu: true },
    { dangXuLy: true },
    { loi: 'lỗi' },
  ])
    assert.equal(coTheXacNhanKetThuc({ ...s, ...v }), false)
})
test('phân biệt biểu quyết, đề cử và vòng bầu', () =>
  assert.deepEqual(
    thongKePhienKetThuc([
      { loai: 'bieu-quyet' },
      { loai: 'de-cu' },
      { loai: 'bau-chon' },
      { loai: 'bau-chon' },
    ]),
    { bieuQuyet: 1, deCu: 1, bauChon: 2 },
  ))
