const tieuDe = 'eMeeting · Báo cáo cuộc họp'
const ns = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const bang = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'

function xml(x) {
  // XML 1.0 không cho phép các ký tự điều khiển này.
  // oxlint-disable-next-line no-control-regex
  return String(x ?? '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

// Văn bản luôn là inlineStr để Excel không diễn giải tiêu đề do người dùng nhập như công thức.
function trang(ds, rong) {
  const cot = rong.map((w, i) => '<col min="' + (i+1) + '" max="' + (i+1) + '" width="' + w + '" customWidth="1"/>')
  const dong = ds.map(row => '<row>' + row.map(x => typeof x === 'number'
    ? '<c><v>' + x + '</v></c>' : '<c t="inlineStr"><is><t xml:space="preserve">' + xml(x) + '</t></is></c>').join('') + '</row>')
  return '<worksheet xmlns="' + bang + '"><cols>' + cot.join('') + '</cols><sheetData>' + dong.join('') + '</sheetData></worksheet>'
}

export async function excel(bc, nhan) {
  const { default: Workbook } = await import('jszip')
  const file = new Workbook()
  const rel = 'http://schemas.openxmlformats.org/package/2006/relationships'
  const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.'
  file.file('[Content_Types].xml', `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
    <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
    <Default Extension="xml" ContentType="application/xml"/>
    <Override PartName="/xl/workbook.xml" ContentType="${mime}sheet.main+xml"/>
    <Override PartName="/xl/worksheets/sheet1.xml" ContentType="${mime}worksheet+xml"/>
    <Override PartName="/xl/worksheets/sheet2.xml" ContentType="${mime}worksheet+xml"/></Types>`)
  file.file('_rels/.rels', `<Relationships xmlns="${rel}"><Relationship Id="r1" Type="${ns}/officeDocument" Target="xl/workbook.xml"/></Relationships>`)
  file.file('xl/workbook.xml', `<workbook xmlns="${bang}" xmlns:r="${ns}"><sheets>
    <sheet name="Tổng hợp" sheetId="1" r:id="r1"/><sheet name="Chi tiết" sheetId="2" r:id="r2"/></sheets></workbook>`)
  file.file('xl/_rels/workbook.xml.rels', `<Relationships xmlns="${rel}">
    <Relationship Id="r1" Type="${ns}/worksheet" Target="worksheets/sheet1.xml"/>
    <Relationship Id="r2" Type="${ns}/worksheet" Target="worksheets/sheet2.xml"/></Relationships>`)
  file.file('xl/worksheets/sheet1.xml', trang([[tieuDe], [nhan], [bc.ghiChu], [], ...bc.so,
    [], ['Trạng thái', 'Hồ sơ'], ...bc.trangThai, [], ['Phòng ban', 'Hồ sơ'], ...bc.phongBan], [46, 16]))
  file.file('xl/worksheets/sheet2.xml', trang([bc.cot, ...bc.dong], [26, 55, 16, 32, 26, 12, 10, 12]))
  return file.generateAsync({ type: 'blob', mimeType: mime + 'sheet', compression: 'DEFLATE' })
}

async function pdf(bc, nhan) {
  const [{ default: maker }, { default: fonts }] = await Promise.all([
    import('pdfmake/build/pdfmake.js'), import('pdfmake/build/vfs_fonts.js'),
  ])
  maker.addVirtualFileSystem(fonts)
  const table = (head, data, widths) => ({
    margin: [0, 10, 0, 8], layout: 'lightHorizontalLines',
    table: { widths, headerRows: 1, body: [
      head.map(text => ({ text, bold: true, color: '#ffffff', fillColor: '#0f766e' })),
      ...data.map(row => row.map(x => String(x ?? ''))),
    ] },
  })
  return new Promise(resolve => maker.createPdf({
    pageSize: 'A4', pageOrientation: 'landscape', defaultStyle: { fontSize: 9 },
    footer: (i, n) => ({ text: i + ' / ' + n, alignment: 'center' }),
    content: [
      { text: tieuDe, fontSize: 18, bold: true, margin: [0, 0, 0, 6] }, nhan,
      table(bc.so.map(s => s[0]), [bc.so.map(s => s[1])], bc.so.map(() => '*')), bc.ghiChu,
      { columns: [table(['Trạng thái', 'Hồ sơ'], bc.trangThai, ['*', 48]),
        table(['Phòng ban', 'Hồ sơ'], bc.phongBan, ['*', 48])], columnGap: 24 },
      table(bc.cot, bc.dong, [95, '*', 58, 100, 85, 38, 26, 40]),
    ],
  }).getBlob(resolve))
}

export async function taiBaoCao(bc, nhan, kieu) {
  const laExcel = kieu === 'Excel'
  const blob = await (laExcel ? excel(bc, nhan) : pdf(bc, nhan))
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'eMeeting-bao-cao.' + (laExcel ? 'xlsx' : 'pdf')
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
