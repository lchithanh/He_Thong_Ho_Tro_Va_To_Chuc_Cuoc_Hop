import test from 'node:test'
import assert from 'node:assert/strict'
import { aiApi } from './aiApi.js'
import { layBienBanTheoCuocHop } from './bienBanApi.js'

test('AI preserves HTTP 429 and provider error code', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    message: 'Đã vượt hạn mức sử dụng Gemini API.',
    code: 'AI_RATE_LIMIT', providerStatus: 429
  }, { status: 429 }))
  await assert.rejects(aiApi.createMinutesDraft(176, 'test'), error => {
    assert.equal(error.status, 429)
    assert.equal(error.code, 'AI_RATE_LIMIT')
    assert.match(error.message, /Gemini HTTP 429/)
    return true
  })
})
test('network failure has a distinct safe error', async t => {
  t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('internal details') })
  await assert.rejects(aiApi.createMinutesDraft(176, 'test'), /EM_CONNECTION/)
})
test('system draft sends no consent to external AI', async t => {
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    assert.deepEqual(JSON.parse(options.body), { dongYGuiAI: false, cheDo: 'HE_THONG', taoLai: false })
    return Response.json({ cheDo: 'HE_THONG', model: 'Tổng hợp hệ thống' })
  })
  assert.equal((await aiApi.createMinutesDraft(176, 'test', 'HE_THONG')).cheDo, 'HE_THONG')
})
test('no saved minutes returns null on 204', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response(null, {status: 204}))
  assert.equal(await layBienBanTheoCuocHop(176, 'test'), null)
})
test('missing meeting is an error instead of a new draft', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({message:'Không tìm thấy cuộc họp'}, {status:404}))
  await assert.rejects(layBienBanTheoCuocHop(176, 'test'), /Không tìm thấy cuộc họp/)
})
test('legacy no-minutes response remains compatible', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({message:'Cuộc họp chưa có biên bản'}, {status:404}))
  assert.equal(await layBienBanTheoCuocHop(176, 'test'), null)
})
