import { giaLapAxios } from './giaLapAxios.test-helper.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { xemLoiMoiKhach, phanHoiLoiMoiKhach } from './nghiepVuCuocHopApi.js'

test('Thông tin phiên khách không xuất hiện trên URL hoặc JWT nội bộ', async (t) => {
  const mock = giaLapAxios(t, async () => Response.json({}))
  await xemLoiMoiKhach('session:8')
  const [options] = mock.mock.calls[0].arguments
  const url = options.url
  assert.equal(url, '/api/loi-moi-khach')
  assert.equal(options.headers.get('X-Ma-Loi-Moi'), 'session:8')
  assert.equal(options.headers.has('Authorization'), false)
  assert.equal(options.headers.get('Cache-Control'), 'no-cache, no-store')
})
test('Đổi phản hồi kèm đăng ký nhận lịch mới và trạng thái gốc', async (t) => {
  const mock = giaLapAxios(t, async () => Response.json({}))
  await phanHoiLoiMoiKhach('session:8', false, null, true, 'DONG_Y')
  assert.deepEqual(JSON.parse(mock.mock.calls[0].arguments[0].data), {
    thamDu: false,
    lichHopId: null,
    nhanDoiLich: true,
    trangThaiCu: 'DONG_Y',
  })
})

test('Phản hồi nhanh lịch mới luôn gửi giá trị boolean kể cả khi thiếu tùy chọn nhận lịch', async (t) => {
  const mock = giaLapAxios(t, async () => Response.json({}))
  for (const y of [true, false]) {
    await phanHoiLoiMoiKhach('session:8', y, 42)
    await phanHoiLoiMoiKhach('session:8', y, 42, null)
    for (const call of mock.mock.calls.slice(-2)) {
      assert.equal(call.arguments[0].url, '/api/loi-moi-khach/phan-hoi')
      assert.deepEqual(JSON.parse(call.arguments[0].data), {
        thamDu: y,
        lichHopId: 42,
        nhanDoiLich: false,
      })
    }
  }
})
