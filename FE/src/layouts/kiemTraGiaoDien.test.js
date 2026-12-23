import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, dirname, relative, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { dauGiaoDien } from '../utils/dauGiaoDien.js'

const goc = fileURLToPath(new URL('../', import.meta.url))
const tep = readdirSync(goc, { recursive: true }).filter(ten => /\.jsx?$/.test(ten))
const doc = ten => readFileSync(join(goc, ten), 'utf8')

test('Đường dẫn tương đối trong giao diện trỏ tới tệp có thật', () => {
  for (const ten of tep) {
    for (const [, duongDan] of doc(ten).matchAll(/(?:from\s*|import\s*\(?\s*)['"](\.[^'"]+\.(?:js|jsx|css))['"]/g)) {
      assert.ok(existsSync(join(goc, dirname(ten), duongDan)), ten + ' → ' + duongDan)
    }
  }
})

test('Dấu nhận diện DevTools lấy đường dẫn thực tế từ module', () => {
  let soTep = 0
  for (const ten of tep.filter(t => t.endsWith('.jsx'))) {
    const ma = doc(ten)
    assert.doesNotMatch(ma, /data-giao-dien=\{import\.meta\.env\.DEV/)
    if (!ma.includes('dauGiaoDien(import.meta.url)')) continue
    soTep++
    assert.match(ma, /import\s*\{\s*dauGiaoDien\s*\}\s*from/)
    const url = pathToFileURL(join(goc, ten))
    assert.deepEqual(dauGiaoDien(url, true), {
      'data-giao-dien': relative(goc, join(goc, ten)).split(sep).join('/'),
    })
  }
  assert.ok(soTep > 0)
})

test('Chỉ thêm dấu DevTools ở chế độ phát triển, hỗ trợ query và tên có dấu', () => {
  assert.deepEqual(dauGiaoDien('http://localhost:5173/src/pages/Hồ sơ.jsx?t=123', true),
    { 'data-giao-dien': 'pages/Hồ sơ.jsx' })
  assert.deepEqual(dauGiaoDien('http://localhost:5173/app/src/pages/TrangMoi.jsx', true),
    { 'data-giao-dien': 'pages/TrangMoi.jsx' })
  assert.deepEqual(dauGiaoDien('https://host/assets/index.js', false), {})
  assert.deepEqual(dauGiaoDien('https://host/src/Trang.jsx', false), {})
  assert.deepEqual(dauGiaoDien('https://host/assets/index.js', true), {})
  assert.deepEqual(dauGiaoDien('invalid', true), {})
})
