import test from 'node:test'
import assert from 'node:assert/strict'
import apiClient from '../../api/apiClient.js'
import { taiHoSo } from './xuatHoSo.js'
import { tachDong } from '../../utils/dinhDangVanBan.js'

test('ZIP và Excel gọi cùng API hồ sơ, giữ token và kiểu xuất', async (t) => {
  const adapter = apiClient.defaults.adapter
  t.after(() => { apiClient.defaults.adapter = adapter })
  let url
  apiClient.defaults.adapter = async (config) => {
    url = config.url
    assert.equal(config.method, 'get')
    assert.equal(config.headers.get('Authorization'), 'Bearer jwt-test')
    assert.match(config.headers.get('Cache-Control'), /no-store/)
    return { config, data: new TextEncoder().encode('PK'), status: 200, headers: {} }
  }
  for (const kieu of ['van-ban', 'zip', 'xlsx']) {
    assert.equal(await (await taiHoSo(12, kieu, 'jwt-test')).text(), 'PK')
    assert.equal(url, '/api/cuoc-hop/12/xuat-ho-so/' + kieu)
  }
  apiClient.defaults.adapter = async (config) => ({
    config, data: new TextEncoder().encode('not a file'), status: 200, headers: {},
  })
  await assert.rejects(taiHoSo(12, 'zip', 'jwt-test'), /không hợp lệ/)
})

test('Không làm mất dấu gạch dưới trong mã cuộc họp', () => {
  const ds = tachDong('MA_HOP_2027 _ý kiến_').doan
  assert.deepEqual(ds, [{ text: 'MA_HOP_2027 ', kieu: '' }, { text: 'ý kiến', kieu: 'i' }])
})
