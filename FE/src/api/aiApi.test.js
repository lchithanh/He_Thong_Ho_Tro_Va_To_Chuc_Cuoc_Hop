import { giaLapAxios } from './giaLapAxios.test-helper.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { aiApi } from './aiApi.js'
import { layBienBanTheoCuocHop } from './bienBanApi.js'

test('AI preserves HTTP 429 and provider error code', async (t) => {
  giaLapAxios(t, async () =>
    Response.json(
      {
        message: 'Đã vượt hạn mức sử dụng Gemini API.',
        code: 'AI_RATE_LIMIT',
        providerStatus: 429,
      },
      { status: 429 },
    ),
  )
  await assert.rejects(aiApi.createMinutesDraft(176, 'test'), (error) => {
    assert.equal(error.status, 429)
    assert.equal(error.code, 'AI_RATE_LIMIT')
    assert.match(error.message, /Gemini HTTP 429/)
    return true
  })
})
test('network failure has a distinct safe error', async (t) => {
  giaLapAxios(t, async () => {
    throw new TypeError('internal details')
  })
  await assert.rejects(aiApi.createMinutesDraft(176, 'test'), /EM_CONNECTION/)
})
test('system draft sends no consent to external AI', async (t) => {
  giaLapAxios(t, async (options) => {
    assert.deepEqual(JSON.parse(options.data), {
      dongYGuiAI: false,
      cheDo: 'HE_THONG',
      taoLai: false,
    })
    return Response.json({ cheDo: 'HE_THONG', model: 'Tổng hợp hệ thống' })
  })
  assert.equal((await aiApi.createMinutesDraft(176, 'test', 'HE_THONG')).cheDo, 'HE_THONG')
})
test('no saved minutes returns null on 204', async (t) => {
  giaLapAxios(t, async () => new Response(null, { status: 204 }))
  assert.equal(await layBienBanTheoCuocHop(176, 'test'), null)
})
test('missing meeting is an error instead of a new draft', async (t) => {
  giaLapAxios(t, async () => Response.json({ message: 'Không tìm thấy cuộc họp' }, { status: 404 }))
  await assert.rejects(layBienBanTheoCuocHop(176, 'test'), /Không tìm thấy cuộc họp/)
})
test('legacy no-minutes response remains compatible', async (t) => {
  giaLapAxios(t, async () =>
    Response.json({ message: 'Cuộc họp chưa có biên bản' }, { status: 404 }),
  )
  assert.equal(await layBienBanTheoCuocHop(176, 'test'), null)
})

test('background minutes submits 202 and polls latest job', async (t) => {
  const requests = []
  giaLapAxios(t, async (options) => {
    requests.push([options.url, options.method.toUpperCase()])
    if (options.method === 'post') {
      assert.deepEqual(JSON.parse(options.data), {
        dongYGuiAI: true,
        cheDo: 'NHANH',
        taoLai: false,
      })
      return Response.json({ id: 'test', trangThai: 'CHO_XU_LY' }, { status: 202 })
    }
    return Response.json({ id: 'test', trangThai: 'HOAN_THANH', ketQua: { ketQuaAiId: 30 } })
  })
  assert.equal((await aiApi.startMinutes(176, 'test')).trangThai, 'CHO_XU_LY')
  assert.equal((await aiApi.minutesJob(176, 'test')).ketQua.ketQuaAiId, 30)
  assert.deepEqual(requests, [
    ['/api/ai/cuoc-hop/176/bien-ban/tac-vu', 'POST'],
    ['/api/ai/cuoc-hop/176/bien-ban/tac-vu', 'GET'],
  ])
})
test('background summary can be restored with no task', async (t) => {
  giaLapAxios(t, async () => new Response(null, { status: 204 }))
  assert.equal(await aiApi.summaryJob(176, 'test'), null)
})
test('background errors retain original provider diagnostics', async () => {
  const { loiTacVu, dangXuLyTacVu } = await import('../services/tacVuAI.js')
  assert.match(
    loiTacVu({ message: 'Vượt hạn mức', code: 'AI_RATE_LIMIT', providerStatus: 429 }),
    /Gemini HTTP 429/,
  )
  assert.equal(dangXuLyTacVu({ trangThai: 'CHO_XU_LY' }), true)
  assert.equal(dangXuLyTacVu({ trangThai: 'LOI' }), false)
})
