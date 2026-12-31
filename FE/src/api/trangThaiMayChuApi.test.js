import test from 'node:test'
import assert from 'node:assert/strict'
import { kiemTraMayChu } from './trangThaiMayChuApi.js'

test('chỉ chấp nhận đúng phản hồi máy chủ eMeeting', async () => {
  const client = {
    async get(url, config) {
      assert.equal(url, '/api/health')
      assert.equal(config.timeout, 10000)
      assert.equal(config.hienThiTai, false)
      assert.equal(config.dongBo, false)
      return { status: 200, data: 'emeeting-ready' }
    },
  }
  assert.equal(await kiemTraMayChu(undefined, 10000, client), true)
})

test('không coi trang chờ HTML hoặc HTTP 503 là sẵn sàng', async () => {
  for (const phanHoi of [
    { status: 200, data: '<html>Starting...</html>' },
    { status: 503, data: 'emeeting-ready' },
  ]) {
    const client = { get: async () => phanHoi }
    assert.equal(await kiemTraMayChu(undefined, 10000, client), false)
  }
})

test('lỗi mạng trả về chưa sẵn sàng', async () => {
  const client = { get: async () => { throw new Error('timeout') } }
  assert.equal(await kiemTraMayChu(undefined, 10000, client), false)
})
