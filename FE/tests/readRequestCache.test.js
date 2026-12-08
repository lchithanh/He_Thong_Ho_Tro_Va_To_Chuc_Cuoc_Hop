import test from 'node:test'
import assert from 'node:assert/strict'
import { goiApiJson } from '../src/services/core/apiClient.js'
import { clearReadCache } from '../src/services/core/readRequestCache.js'
import { capNhatKhiMayChuBaoThayDoi } from '../src/services/dongBoDuLieu.js'
const PATH = '/api/cuoc-hop/de-xuat'

test('list reads share one fetch but each consumer has independent JSON and cancellation', async t => {
  clearReadCache()
  let resolve, calls = 0
  t.mock.method(globalThis, 'fetch', () => { calls++; return new Promise(r => { resolve = r }) })
  const controller = new AbortController()
  const canceled = goiApiJson(PATH,{token:'a',signal:controller.signal})
  const kept = goiApiJson(PATH,{token:'a'})
  const kept2 = goiApiJson(PATH,{token:'a',method:'GET'})
  controller.abort()
  await assert.rejects(canceled,{name:'AbortError'})
  resolve(Response.json([{id:1}]))
  const [left,right] = await Promise.all([kept,kept2])
  assert.equal(calls,1)
  left[0].id = 99
  assert.equal(right[0].id,1)
  assert.deepEqual(await goiApiJson(PATH,{token:'a'}),[{id:1}])
  assert.equal(calls,1)
})
test('cache is scoped to JWT and invalidated on mutation and WebSocket', async t => {
  clearReadCache()
  let calls=0
  t.mock.method(globalThis,'fetch',async () => Response.json({count:++calls}))
  assert.equal((await goiApiJson(PATH,{token:'a'})).count,1)
  assert.equal((await goiApiJson(PATH,{token:'b'})).count,2)
  await goiApiJson(PATH,{token:'a',method:'POST',duLieu:{}})
  assert.equal((await goiApiJson(PATH,{token:'a'})).count,4)
  // In the browser the WebSocket callback also schedules subscribers.
  // The cache is invalidated immediately regardless of visibility.
  const oldWindow=globalThis.window, oldDocument=globalThis.document
  globalThis.window={}
  globalThis.document={visibilityState:'hidden'}
  try { capNhatKhiMayChuBaoThayDoi() } finally { globalThis.window=oldWindow; globalThis.document=oldDocument }
  assert.equal((await goiApiJson(PATH,{token:'a'})).count,5)
})
test('failed requests, detail and guest requests are never retained', async t => {
  clearReadCache()
  let calls=0
  t.mock.method(globalThis,'fetch',async () => { calls++; return calls===1 ? Response.json({detail:'denied'},{status:403}) : Response.json({}) })
  await assert.rejects(goiApiJson(PATH,{token:'a'}),{status:403})
  await goiApiJson(PATH,{token:'a'})
  await goiApiJson('/api/cuoc-hop/de-xuat/1',{token:'a'})
  await goiApiJson('/api/cuoc-hop/de-xuat/1',{token:'a'})
  await goiApiJson(PATH,{})
  await goiApiJson(PATH,{})
  assert.equal(calls,6)
})
