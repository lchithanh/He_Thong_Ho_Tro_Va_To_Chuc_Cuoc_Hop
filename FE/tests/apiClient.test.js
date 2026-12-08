import test from 'node:test'
import assert from 'node:assert/strict'
import { goiApi, goiApiJson } from '../src/services/core/apiClient.js'
import { taoDeXuatCuocHop } from '../src/services/cuoc-hop/deXuatService.js'
import { layChiTietKeHoachHienTai } from '../src/services/cuoc-hop/keHoachService.js'
import { danhDauDaDoc } from '../src/services/thong-bao/hopThuService.js'
import { xemLoiMoiKhach } from '../src/services/tham-du/loiMoiKhachService.js'
import * as legacy from '../src/api/cuocHopApi.js'

test('JWT, JSON, AbortSignal and response contract', async (t) => {
  const signal = new AbortController().signal
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/api/example')
    assert.equal(options.headers.get('Authorization'), 'Bearer abc')
    assert.equal(options.headers.get('Content-Type'), 'application/json')
    assert.equal(options.body, '{"x":1}')
    assert.equal(options.signal, signal)
    return Response.json({ ok: true })
  })
  assert.deepEqual(await goiApiJson('/api/example', { token: 'abc', method: 'POST', duLieu: { x: 1 }, signal }), {ok:true})
})
test('multipart does not override boundary; legacy export remains identical', async (t) => {
  assert.equal(legacy.taoDeXuatCuocHop, taoDeXuatCuocHop)
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/api/cuoc-hop/de-xuat')
    assert.equal(options.method, 'POST')
    assert.equal(options.headers.has('Content-Type'), false)
    assert.ok(options.body instanceof FormData)
    assert.equal(await options.body.get('duLieu').text(), '{"x":1}')
    assert.equal(options.body.getAll('tep').length, 1)
    return Response.json({id:1})
  })
  assert.deepEqual(await taoDeXuatCuocHop({x:1}, 'abc', [new Blob(['test'])]), {id:1})
})
test('HTTP error detail and status; optional 404', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ detail:'denied' }, {status:403}))
  await assert.rejects(goiApiJson('/api/example', {}, 'fallback'), {message:'denied', status:403})
  globalThis.fetch.mock.mockImplementation(async () => new Response(null, {status:404}))
  assert.equal(await layChiTietKeHoachHienTai(5,'abc'), null)
})
test('guest header and inbox endpoints', async (t) => {
  const calls=[]
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push([url, options])
    return Response.json({})
  })
  await xemLoiMoiKhach('guest-code')
  await danhDauDaDoc(null, 7, 'abc')
  assert.equal(calls[0][0], '/api/loi-moi-khach')
  assert.equal(calls[0][1].headers.get('X-Ma-Loi-Moi'), 'guest-code')
  assert.equal(calls[0][1].headers.has('Authorization'), false)
  assert.equal(calls[1][0], '/api/hop-thu/da-doc?nhomId=7')
  assert.equal(calls[1][1].method, 'PUT')
})
