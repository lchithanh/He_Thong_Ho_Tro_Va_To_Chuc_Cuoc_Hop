import { test } from 'node:test'
import assert from 'node:assert/strict'
import { giaLapAxios } from './giaLapAxios.test-helper.js'
import * as cuocHop from './cuocHopApi.js'
import { batDauCuocHop } from './dieuHanhApi.js'
import { trinhLaiLichSauHuy } from './lichHopApi.js'

test('Đường dẫn import cũ sử dụng cùng hàm điều hành và lịch họp', () => {
  assert.equal(cuocHop.batDauCuocHop, batDauCuocHop)
  assert.equal(cuocHop.trinhLaiLichSauHuy, trinhLaiLichSauHuy)
})

test('Bắt đầu cuộc họp chuyển đúng lý do ngoại lệ và token', async (t) => {
  giaLapAxios(t, async (config) => {
    assert.equal(config.method, 'post')
    assert.equal(config.url, '/api/cuoc-hop/42/bat-dau')
    assert.equal(config.headers.get('Authorization'), 'Bearer mock')
    assert.deepEqual(JSON.parse(config.data), { lyDoNgoaiLe: 'Đã xác nhận' })
    return Response.json({ trangThai: 'DANG_DIEN_RA' })
  })
  assert.deepEqual(await batDauCuocHop(42, 'mock', 'Đã xác nhận'), { trangThai: 'DANG_DIEN_RA' })
})

test('Trình lại lịch sau hủy giữ đúng mã lịch và ghi chú', async (t) => {
  giaLapAxios(t, async (config) => {
    assert.equal(config.method, 'post')
    assert.equal(config.url, '/api/quy-trinh-ke-hoach/42/trinh-lai-lich')
    assert.deepEqual(JSON.parse(config.data), { lichHopId: 8, ghiChuTrinh: 'Đổi phòng' })
    return Response.json({ lichHopId: 8 })
  })
  assert.equal((await trinhLaiLichSauHuy(42, 8, 'mock', 'Đổi phòng')).lichHopId, 8)
})
