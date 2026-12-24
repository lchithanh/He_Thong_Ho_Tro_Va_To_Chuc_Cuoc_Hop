import test from 'node:test'
import assert from 'node:assert/strict'
import JSZip from 'jszip'
import { excel } from './xuatBaoCao.js'

const bc = {
  ghiChu: 'Thống kê thử nghiệm',
  so: [
    ['Tổng hồ sơ', 1],
    ['Tỷ lệ tham dự', '75%'],
  ],
  trangThai: [['Đã kết thúc', 1]],
  phongBan: [['Phòng A', 1]],
  phamVi: [['Nội bộ', 1]],
  loaiHinh: [['Trực tiếp', 1]],
  cot: ['Mã hồ sơ', 'Tên cuộc họp'],
  dong: [['CH-001', '=HYPERLINK("https://example.com","Mở")']],
}

test('Xuất Excel tạo được workbook ZIP có đủ hai trang tính', async () => {
  const blob = await excel(bc, 'Tháng 12/2026 · Phòng A')
  assert.equal(blob.type, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')

  const zip = await JSZip.loadAsync(new Uint8Array(await blob.arrayBuffer()))
  const tenTep = Object.keys(zip.files)
  assert.ok(tenTep.includes('[Content_Types].xml'))
  assert.ok(tenTep.includes('xl/workbook.xml'))
  assert.ok(tenTep.includes('xl/worksheets/sheet1.xml'))
  assert.ok(tenTep.includes('xl/worksheets/sheet2.xml'))

  const workbook = await zip.file('xl/workbook.xml').async('string')
  assert.match(workbook, /name="Tổng hợp"/)
  assert.match(workbook, /name="Chi tiết"/)
})

test('Dữ liệu Excel được ghi dạng văn bản an toàn và loại ký tự XML không hợp lệ', async () => {
  const duLieu = {
    ...bc,
    dong: [['CH-002', '=HYPERLINK("https://example.com","Mở") & ghi chú\u0001']],
  }
  const blob = await excel(duLieu, 'Báo cáo & kiểm tra')
  const zip = await JSZip.loadAsync(new Uint8Array(await blob.arrayBuffer()))
  const sheet = await zip.file('xl/worksheets/sheet2.xml').async('string')

  assert.match(sheet, /t="inlineStr"/)
  assert.match(sheet, /=HYPERLINK\("https:\/\/example\.com","Mở"\) &amp; ghi chú/)
  assert.doesNotMatch(sheet, /<f[ >]/)
  assert.equal(sheet.includes('\u0001'), false)
})
