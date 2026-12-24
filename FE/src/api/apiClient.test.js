import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { setTimeout as delay } from 'node:timers/promises'
import apiClient from './apiClient.js'
import { giaLapAxios } from './giaLapAxios.test-helper.js'
import { aiApi } from './aiApi.js'
import { docPhienDongBo, theoDoiDongBo } from '../services/dongBoDuLieu.js'

test('Axios dùng HTTP thật: JSON, JWT, guest, upload PDF/Word/ghi âm, tải file và lỗi HTTP', async (t) => {
  const yeuCau = []
  const tep = Uint8Array.from([0, 255, 1, 127, 80, 68, 70])
  const server = createServer(async (req, res) => {
    const chunks = []
    for await (const chunk of req) chunks.push(chunk)
    const body = Buffer.concat(chunks)
    yeuCau.push({ url: req.url, method: req.method, headers: req.headers, body })
    if (req.url === '/cham') {
      await delay(600)
      if (!res.destroyed) res.end('cham')
      return
    }
    if (req.url === '/tep') {
      res.writeHead(200, {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="test.pdf"',
      })
      res.end(tep)
      return
    }
    if (req.url === '/rong') {
      res.writeHead(204).end()
      return
    }
    const status = Number(req.url.slice(1)) || 200
    res
      .writeHead(status, { 'Content-Type': 'application/json' })
      .end(JSON.stringify({ detail: 'Kết quả ' + status }))
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => {
    server.closeAllConnections()
    server.close()
  })
  const goc = 'http://127.0.0.1:' + server.address().port
  const data = { tieuDe: 'Cuộc họp', dongY: false }
  const json = await apiClient.post(goc + '/json', data, { token: 'jwt-test' })
  assert.deepEqual(json.data, { detail: 'Kết quả 200' })
  assert.equal(yeuCau[0].headers.authorization, 'Bearer jwt-test')
  assert.match(yeuCau[0].headers['content-type'], /^application\/json/)
  assert.deepEqual(JSON.parse(yeuCau[0].body), data)

  await apiClient.get(goc + '/khach', {
    headers: { 'X-Ma-Loi-Moi': 'phien-khach' },
    cache: 'no-store',
  })
  assert.equal(yeuCau[1].headers.authorization, undefined)
  assert.equal(yeuCau[1].headers['x-ma-loi-moi'], 'phien-khach')
  assert.match(yeuCau[1].headers['cache-control'], /no-store/)

  for (const [ten, loai] of [
    ['bien-ban.pdf', 'application/pdf'],
    ['ket-luan.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    ['ghi-am.webm', 'audio/webm'],
  ]) {
    const body = new FormData()
    body.append('file', new Blob([tep], { type: loai }), ten)
    body.append('ghiChu', 'Chú thích')
    await apiClient.post(goc + '/upload', body, { token: 'jwt-test' })
    const r = yeuCau.at(-1)
    assert.match(r.headers['content-type'], /^multipart\/form-data; boundary=.+/)
    assert.ok(r.body.includes(Buffer.from(tep)))
    assert.ok(r.body.includes(Buffer.from('filename="' + ten + '"')))
    assert.ok(r.body.includes(Buffer.from('Chú thích')))
  }

  const file = await apiClient.get(goc + '/tep', { responseType: 'blob' })
  assert.equal(file.headers.get('content-disposition'), 'attachment; filename="test.pdf"')
  const blob = file.data
  assert.equal(blob.type, 'application/pdf')
  assert.deepEqual(new Uint8Array(await blob.arrayBuffer()), tep)

  const rong = await apiClient.post(goc + '/rong')
  assert.equal(rong.status, 204)
  assert.equal(rong.data, null)
  assert.equal(yeuCau.at(-1).headers['content-type'], undefined)

  for (const status of [401, 403, 404, 409, 500]) {
    await assert.rejects(apiClient.get(goc + '/' + status), {
      status,
      message: 'Kết quả ' + status,
    })
  }

  const controller = new AbortController()
  const cham = apiClient.get(goc + '/cham', { signal: controller.signal })
  setTimeout(() => controller.abort(), 20)
  await assert.rejects(cham, { name: 'AbortError' })
})

test('Loading và đồng bộ chỉ áp dụng khi phù hợp: AI không kích hoạt tải lại chung', async (t) => {
  const attrs = new Set()
  let signals = 0
  const root = { setAttribute: (k) => attrs.add(k), removeAttribute: (k) => attrs.delete(k) }
  const cu = { document: globalThis.document, window: globalThis.window }
  globalThis.document = {
    documentElement: root,
    visibilityState: 'visible',
    addEventListener() {},
    removeEventListener() {},
  }
  globalThis.window = {
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    addEventListener() {},
    removeEventListener() {},
  }
  t.after(() => {
    if (cu.document === undefined) delete globalThis.document
    else globalThis.document = cu.document
    if (cu.window === undefined) delete globalThis.window
    else globalThis.window = cu.window
  })
  const dungTheoDoi = theoDoiDongBo(() => {
    signals++
  })
  try {
    const phien = docPhienDongBo()
    giaLapAxios(t, async (config) => {
      if (config.url.includes('/ai/')) assert.equal(attrs.has('data-em-loading'), false)
      else assert.equal(attrs.has('data-em-loading'), true)
      return Response.json({}, { status: config.url === '/loi' ? 409 : 200 })
    })
    await aiApi.startSummary(1, 'token', [])
    await assert.rejects(apiClient.post('/loi', undefined, { token: 'token' }), { status: 409 })
    await apiClient.post('/khach')
    await delay(160)
    assert.equal(docPhienDongBo(), phien)
    assert.equal(signals, 0)
    await apiClient.put('/thanh-cong', undefined, { token: 'token' })
    await delay(160)
    assert.equal(signals, 1)
    assert.equal(attrs.has('data-em-loading'), false)
  } finally {
    dungTheoDoi()
  }
})

test('Axios thuần: cấu hình động truyền đúng method và JSON cho các phân hệ', async (t) => {
  const { goiBauChon, goiNghiQuyet } = await import('./nghiepVuCuocHopApi.js')
  const { goiApiQuanTri } = await import('./quanTriApi.js')
  const mock = giaLapAxios(t, async (config) =>
    Response.json({ method: config.method, data: JSON.parse(config.data) }),
  )
  const data = { dongY: false, noiDung: 'Kiểm thử' }
  for (const [goi, method] of [
    [() => goiBauChon(1, 'jwt', '/phieu', { method: 'POST', data }), 'post'],
    [() => goiNghiQuyet(1, 'jwt', '/2', { method: 'PUT', data }), 'put'],
    [() => goiApiQuanTri('users/2', 'jwt', { method: 'PATCH', data }), 'patch'],
  ]) {
    assert.deepEqual(await goi(), { method, data })
  }
  assert.equal(mock.mock.callCount(), 3)
})
