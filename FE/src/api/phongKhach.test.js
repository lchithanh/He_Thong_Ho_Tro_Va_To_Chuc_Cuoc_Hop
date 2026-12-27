import { giaLapAxios } from './giaLapAxios.test-helper.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { phongKhach, thoiLuong, dangCho } from './phongKhach.js'
import { taoKenhKhach } from '../pages/tham-du/useDongBoKhach.js'

test('WebSocket dùng phiên riêng trong CONNECT, không để phiên trong URL', () => {
  const c = taoKenhKhach(
    'session',
    'https://demo.test/khach?invite=foo',
    () => {},
    () => {},
  )
  assert.equal(c.brokerURL, 'wss://demo.test/ws')
  assert.deepEqual(c.connectHeaders, { 'X-Ma-Loi-Moi': 'session' })
  assert.equal(
    taoKenhKhach('session', 'http://localhost:5173/khach').brokerURL,
    'ws://localhost:5173/ws',
  )
})
test('Khách gửi yêu cầu qua phiên lời mời, không mang quyền nội bộ', async (t) => {
  const mock = giaLapAxios(t, async () => Response.json({}))
  await phongKhach({ ma: 'session:5', token: 'internal', duLieu: { ma: 'DIEM_DANH' } })
  const [o] = mock.mock.calls[0].arguments
  const url = o.url
  assert.equal(url, '/api/loi-moi-khach/phong')
  assert.equal(o.headers.get('X-Ma-Loi-Moi'), 'session:5')
  assert.equal(o.headers.has('Authorization'), false)
  assert.equal(o.method, 'post')
  assert.equal(JSON.parse(o.data).ma, 'DIEM_DANH')
})
test('Chia sẻ đúng phiên bản và đúng khách bằng tài khoản nội bộ', async (t) => {
  const mock = giaLapAxios(t, async () => new Response(null, { status: 403 }))
  await assert.rejects(
    phongKhach({
      hop: 11,
      id: 8,
      token: 'internal',
      duLieu: { ma: 'CHIA_SE', loai: 'bien-ban', ban: 2 },
    }),
    { status: 403 },
  )
  const [o] = mock.mock.calls[0].arguments
  const url = o.url
  assert.equal(url, '/api/cuoc-hop/11/phong-khach/8')
  assert.equal(o.headers.get('Authorization'), 'Bearer internal')
  assert.equal(JSON.parse(o.data).ban, 2)
})
test('Kết thúc dừng đồng hồ, phân biệt yêu cầu chờ với yêu cầu đã xử lý', () => {
  const bat = '2026-12-21T10:00:00'
  const now = Date.parse('2026-12-21T12:00:00+07:00')
  assert.equal(thoiLuong(bat, null, now), '02:00:00')
  assert.equal(thoiLuong(bat, '2026-12-21T11:05:02', now), '01:05:02')
  assert.ok(dangCho(bat))
  for (const x of [null, 'TU_CHOI', 'DE_SAU', 'XONG', 'MOI_NOI']) assert.equal(dangCho(x), false)
})
