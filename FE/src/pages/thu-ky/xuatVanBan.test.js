import test from 'node:test'
import assert from 'node:assert/strict'
import apiClient from '../../api/apiClient.js'
import { taoBanSao } from './xuatVanBan.js'

test('Word và PDF gọi API xuất bản sao có token', async (t) => {
  const adapter = apiClient.defaults.adapter
  t.after(() => { apiClient.defaults.adapter = adapter })
  apiClient.defaults.adapter = async (config) => {
    assert.equal(config.method, 'post')
    assert.equal(config.headers.get('Authorization'), 'Bearer jwt-test')
    assert.equal(config.dongBo, false)
    const mau = JSON.parse(config.data)
    assert.equal(mau.noiDung, '[GC-12] **Kết luận**')
    assert.deepEqual(mau.thongTin, [['Phiên bản', '2']])
    const kieu = config.url.endsWith('pdf') ? 'pdf' : 'docx'
    assert.equal(config.url, '/api/xuat-van-ban/' + kieu)
    const data = new TextEncoder().encode(kieu === 'pdf' ? '%PDF-' : 'PK')
    return { config, data, status: 200, headers: {} }
  }
  const mau = { noiDung: '[GC-12] **Kết luận**', thongTin: [['Phiên bản', 2]] }
  assert.equal(await (await taoBanSao(mau, 'docx', 'jwt-test')).text(), 'PK')
  assert.equal(await (await taoBanSao(mau, 'pdf', 'jwt-test')).text(), '%PDF-')
  await assert.rejects(taoBanSao(mau, 'abc', 'jwt-test'), /Định dạng/)
})
