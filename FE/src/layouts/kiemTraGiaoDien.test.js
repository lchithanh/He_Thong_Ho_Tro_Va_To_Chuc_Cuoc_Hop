import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, dirname, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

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

test('Dấu nhận diện DevTools khớp đường dẫn nguồn', () => {
  let soTep = 0
  for (const ten of tep.filter(t => t.endsWith('.jsx'))) {
    const ma = doc(ten)
    const dau = [...ma.matchAll(/data-giao-dien=\{import\.meta\.env\.DEV \? '([^']+)' : undefined\}/g)]
    if (dau.length) soTep++
    for (const [, nguon] of dau) assert.equal(nguon, relative(goc, join(goc, ten)).split(sep).join('/'))
  }
  assert.ok(soTep > 0)
})
