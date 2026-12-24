import { test } from 'node:test'
import assert from 'node:assert/strict'
import { taoBanSao } from './xuatVanBan.js'

for (const [kieu, dau] of [
  ['docx', 'PK'],
  ['pdf', '%PDF-'],
]) {
  test('Xuất bản sao tiếng Việt dạng ' + kieu, async () => {
    const tep = await taoBanSao(
      {
        tenLoai: 'Kết luận',
        tieuDe: 'Kết luận cuộc họp',
        trangThai: 'Bản nháp',
        noiDung: '[BQ-776] Phương án dẫn đầu: A\n[BC-54] Kết quả cuối đã chốt',
      },
      kieu,
    )
    assert.equal(await tep.slice(0, dau.length).text(), dau)
    assert.ok(tep.size > 1000)
  })
}

test('Word có khổ A4 dọc, lề và số trang', async () => {
  const { default: JSZip } = await import('jszip')
  const blob = await taoBanSao(
    { tenLoai: 'Biên bản cuộc họp', tieuDe: 'Họp thử', noiDung: 'Nội dung tiếng Việt' },
    'docx',
  )
  const zip = await JSZip.loadAsync(await blob.arrayBuffer())
  const xml = await zip.file('word/document.xml').async('string')
  assert.match(xml, /<w:pgSz[^>]*w:w="11906"[^>]*w:h="16838"/)
  assert.match(xml, /<w:pgMar[^>]*w:left="1701"/)
  assert.match(xml, /Times New Roman/)
  assert.ok(zip.file('word/footer1.xml'))
})

test('PDF có kích thước trang A4 dọc', async () => {
  const blob = await taoBanSao(
    { tenLoai: 'Biên bản cuộc họp', noiDung: 'Nội dung tiếng Việt' },
    'pdf',
  )
  const bytes = await blob.text()
  assert.match(bytes, /\/MediaBox\s*\[0\s+0\s+595\.28\s+841\.89\]/)
})
