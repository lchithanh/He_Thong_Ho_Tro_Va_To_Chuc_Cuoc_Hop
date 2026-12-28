import test from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import viTriJsx from './vi-tri-jsx.mjs'

const plugin = viTriJsx()
plugin.configResolved({ root: process.cwd() })
const tep = resolve('src/pages/Thu.jsx')
const code = 'const ten = "Họp 🟢"\r\nconst ui = <Khung>\r\n  <div><input /></div></Khung>'

test('F12 chỉ dẫn đúng dòng và cột JSX, kể cả CRLF, Unicode và thẻ lồng', () => {
  const kq = plugin.transform(code, tep)
  assert.match(kq.code, /<Khung>/)
  assert.ok(kq.code.includes('<div data-jsx="FE/src/pages/Thu.jsx:3:3">'))
  assert.ok(kq.code.includes('<input data-jsx="FE/src/pages/Thu.jsx:3:8" />'))
  assert.deepEqual(kq.map.sourcesContent, [code])
})

test('Chỉ dẫn JSX chỉ áp dụng cho trình duyệt dev và mã dự án', () => {
  assert.equal(plugin.apply, 'serve')
  assert.equal(plugin.transform(code, tep, { ssr: true }), undefined)
  assert.equal(plugin.transform(code, resolve('node_modules/lib/Thu.jsx')), undefined)
  assert.equal(plugin.transform('const a = 1', tep), undefined)
})
