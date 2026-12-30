import test from 'node:test'
import assert from 'node:assert/strict'
import apiClient from './apiClient.js'
import { capNhatPhanPhoi } from './phanPhoiHoSoApi.js'

test('Gửi ZIP không cần liên kết, chỉ gửi liên kết khi chọn', async (t) => {
  const adapter = apiClient.defaults.adapter
  t.after(() => { apiClient.defaults.adapter = adapter })
  const yeuCau = []
  apiClient.defaults.adapter = async (config) => {
    yeuCau.push(JSON.parse(config.data))
    assert.equal(config.url, '/api/cuoc-hop/7/ho-so-phong-hop/phan-phoi')
    assert.equal(config.headers.get('Authorization'), 'Bearer jwt-test')
    return { data: { soThongBao: 0, soEmail: 1, guiLoi: [] }, status: 200, headers: {}, config }
  }
  const mau = { banBienBan: 1, banKetLuan: 0 }
  const lenh = { nguoiNhan: ['kh-2'], email: true, vanBan: ['bien-ban'], tep: ['bien-ban'] }
  await capNhatPhanPhoi(7, 'jwt-test', mau, lenh)
  assert.equal(yeuCau[0].kemLienKet, false)
  assert.deepEqual(yeuCau[0].tep, ['bien-ban'])
  await capNhatPhanPhoi(7, 'jwt-test', mau, { ...lenh, kemLienKet: true })
  assert.equal(yeuCau[1].kemLienKet, true)
  await capNhatPhanPhoi(7, 'jwt-test', mau, { ...lenh, kemLienKet: null })
  assert.equal(yeuCau[2].kemLienKet, false)
})
