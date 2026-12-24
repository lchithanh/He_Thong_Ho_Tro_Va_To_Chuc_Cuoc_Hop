import test from 'node:test'
import assert from 'node:assert/strict'
import { docNhap, luuNhap, khoaNhap, xoaNhapKhiThoat } from './nhapSoTay.js'

test('Nháp tách theo tài khoản, cuộc họp và xóa khi ghi nhận hoặc đăng xuất', () => {
  const storage = {
    setItem(k, v) {
      this[k] = v
    },
    getItem(k) {
      return this[k]
    },
    removeItem(k) {
      delete this[k]
    },
    phienDangNhap: 'test',
  }
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: storage })
  try {
    const k = khoaNhap(1, 7)
    const d = {
      nguoi: 'Lan',
      chuDe: 'Họp',
      noiDung: 'Đã thống nhất',
      chot: true,
      nguonAi: [{ phienAmId: 2 }],
    }
    assert.ok(luuNhap(k, d))
    assert.deepEqual(docNhap(k), d)
    assert.equal(docNhap(khoaNhap(2, 7)), null)
    assert.equal(docNhap(khoaNhap(1, 8)), null)
    luuNhap(k, { noiDung: '' })
    assert.equal(docNhap(k), null)
    luuNhap(k, d)
    xoaNhapKhiThoat()
    assert.equal(docNhap(k), null)
    assert.equal(storage.phienDangNhap, 'test')
  } finally {
    delete globalThis.sessionStorage
  }
})

test('Không dùng chung nháp nếu thiếu mã người dùng hoặc không có bộ nhớ phiên', () => {
  assert.equal(khoaNhap(null, 1), null)
  assert.equal(docNhap('missing'), null)
  assert.equal(luuNhap(null, { noiDung: 'x' }), false)
})
