import test from 'node:test'
import assert from 'node:assert/strict'
import { capNhatKhiMayChuBaoThayDoi, docPhienDongBo, theoDoiDongBo } from './dongBoDuLieu.js'

test('WebSocket cập nhật cả tab nền, gom tín hiệu và giữ polling nền tắt', () => {
  const oldWindow = globalThis.window
  const oldDocument = globalThis.document
  const callbacks = new Map()
  let id = 0
  let polling
  globalThis.window = {
    setTimeout(fn) {
      callbacks.set(++id, fn)
      return id
    },
    clearTimeout(key) {
      callbacks.delete(key)
    },
    setInterval(fn) {
      polling = fn
      return ++id
    },
    clearInterval() {},
    addEventListener() {},
    removeEventListener() {},
  }
  globalThis.document = {
    visibilityState: 'hidden',
    addEventListener() {},
    removeEventListener() {},
  }
  let lan = 0
  const truoc = docPhienDongBo()
  const huy = theoDoiDongBo(() => lan++)
  try {
    polling()
    assert.equal(callbacks.size, 0)
    capNhatKhiMayChuBaoThayDoi()
    capNhatKhiMayChuBaoThayDoi()
    assert.equal(callbacks.size, 1)
    const fn = callbacks.values().next().value
    callbacks.clear()
    fn()
    assert.equal(lan, 1)
    assert.equal(docPhienDongBo(), truoc + 1)
    capNhatKhiMayChuBaoThayDoi()
    assert.equal(callbacks.size, 1)
  } finally {
    huy()
    assert.equal(callbacks.size, 0)
    globalThis.window = oldWindow
    globalThis.document = oldDocument
  }
})
