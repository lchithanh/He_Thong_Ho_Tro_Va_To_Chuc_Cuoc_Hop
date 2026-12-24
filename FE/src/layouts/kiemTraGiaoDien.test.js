import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const goc = fileURLToPath(new URL('../', import.meta.url))
const tep = readdirSync(goc, { recursive: true }).filter((ten) => /\.jsx?$/.test(ten))
const doc = (ten) => readFileSync(join(goc, ten), 'utf8')

test('Đường dẫn tương đối trong giao diện trỏ tới tệp có thật', () => {
  for (const ten of tep) {
    for (const [, duongDan] of doc(ten).matchAll(
      /(?:from\s*|import\s*\(?\s*)['"](\.[^'"]+\.(?:js|jsx|css))['"]/g,
    )) {
      assert.ok(existsSync(join(goc, dirname(ten), duongDan)), ten + ' → ' + duongDan)
    }
  }
})

test('Giao diện không còn phụ thuộc tiện ích nhận diện tệp nguồn', () => {
  assert.equal(existsSync(join(goc, 'utils/dauGiaoDien.js')), false)
  for (const ten of tep.filter((t) => !t.endsWith('.test.js'))) {
    assert.doesNotMatch(doc(ten), /dauGiaoDien|data-giao-dien/, ten)
  }
})
