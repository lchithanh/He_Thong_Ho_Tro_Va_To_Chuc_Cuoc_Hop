import { giaLapAxios } from './giaLapAxios.test-helper.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { trinhDuyetKetLuan, capNhatKetLuanNhap } from './ketLuanCuocHopApi.js'

test('Trình kết luận kiểm tra đúng nội dung của bản vừa lưu', async (t) => {
  giaLapAxios(t, async (options) => {
    assert.equal(options.url, '/api/cuoc-hop/7/ket-luan/trinh-duyet')
    assert.equal(options.headers.get('Authorization'), 'Bearer test')
    assert.deepEqual(JSON.parse(options.data), {
      ghiChuTrinh: 'Ghi chú',
      kiemTraBanGoc: true,
      tieuDeGoc: 'Bản 1',
      noiDungGoc: 'Kết quả',
    })
    return Response.json({ trangThai: 'CHO_DUYET' })
  })
  assert.equal(
    (await trinhDuyetKetLuan(7, 'Ghi chú', 'test', { tieuDe: 'Bản 1', noiDung: 'Kết quả' }))
      .trangThai,
    'CHO_DUYET',
  )
})

test('Lưu bản nháp chuyển nguyên trạng kiểm tra bản gốc và trả lỗi 409 cho UI', async (t) => {
  const duLieu = {
    tieuDe: 'Bản 2',
    noiDung: 'Mới',
    kiemTraBanGoc: true,
    tieuDeGoc: 'Bản 1',
    noiDungGoc: null,
  }
  giaLapAxios(t, async (options) => {
    assert.equal(options.url, '/api/cuoc-hop/7/ket-luan')
    assert.deepEqual(JSON.parse(options.data), duLieu)
    return Response.json({ detail: 'Kết luận đã thay đổi' }, { status: 409 })
  })
  await assert.rejects(capNhatKetLuanNhap(7, duLieu, 'test'), (e) => e.status === 409)
})
