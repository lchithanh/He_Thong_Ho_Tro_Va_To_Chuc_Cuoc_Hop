const tieuDe = 'eMeeting · Báo cáo cuộc họp'
const ns = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const bang = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'

function xml(x) {
  // XML 1.0 không cho phép các ký tự điều khiển này.
  return (
    String(x ?? '')
      // oxlint-disable-next-line no-control-regex
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
  )
}

// Dùng inlineStr để Excel không diễn giải nội dung người dùng nhập thành công thức.
function trang(ds, rong) {
  const cot = rong.map(
    (w, i) =>
      '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>',
  )
  const dong = ds.map(
    (row) =>
      '<row>' +
      row
        .map((x) =>
          typeof x === 'number'
            ? '<c><v>' + x + '</v></c>'
            : '<c t="inlineStr"><is><t xml:space="preserve">' + xml(x) + '</t></is></c>',
        )
        .join('') +
      '</row>',
  )
  return (
    '<worksheet xmlns="' +
    bang +
    '"><cols>' +
    cot.join('') +
    '</cols><sheetData>' +
    dong.join('') +
    '</sheetData></worksheet>'
  )
}

function cacBang(bc) {
  return [
    ['Trạng thái', bc.trangThai],
    ['Phòng ban', bc.phongBan],
    ['Phạm vi', bc.phamVi],
    ['Hình thức', bc.loaiHinh],
  ]
}

export async function excelHaiTrang(dau, sau, diemDanh = false) {
  const { default: Workbook } = await import('jszip')
  const file = new Workbook()
  const rel = 'http://schemas.openxmlformats.org/package/2006/relationships'
  const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.'
  file.file(
    '[Content_Types].xml',
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
    <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
    <Default Extension="xml" ContentType="application/xml"/>
    <Override PartName="/xl/workbook.xml" ContentType="${mime}sheet.main+xml"/>
    <Override PartName="/xl/worksheets/sheet1.xml" ContentType="${mime}worksheet+xml"/>
    <Override PartName="/xl/worksheets/sheet2.xml" ContentType="${mime}worksheet+xml"/></Types>`,
  )
  file.file(
    '_rels/.rels',
    `<Relationships xmlns="${rel}"><Relationship Id="r1" Type="${ns}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
  )
  file.file(
    'xl/workbook.xml',
    `<workbook xmlns="${bang}" xmlns:r="${ns}"><sheets>
    <sheet name="${diemDanh ? 'Tham gia' : 'Tổng hợp'}" sheetId="1" r:id="r1"/><sheet name="${diemDanh ? 'Vắng mặt' : 'Chi tiết'}" sheetId="2" r:id="r2"/></sheets></workbook>`,
  )
  file.file(
    'xl/_rels/workbook.xml.rels',
    `<Relationships xmlns="${rel}">
    <Relationship Id="r1" Type="${ns}/worksheet" Target="worksheets/sheet1.xml"/>
    <Relationship Id="r2" Type="${ns}/worksheet" Target="worksheets/sheet2.xml"/></Relationships>`,
  )
  file.file('xl/worksheets/sheet1.xml', trang(dau.dong, dau.rong))
  file.file('xl/worksheets/sheet2.xml', trang(sau.dong, sau.rong))
  return file.generateAsync({ type: 'blob', mimeType: mime + 'sheet', compression: 'DEFLATE' })
}

export async function excel(bc, nhan) {
  const tongHop = [[tieuDe], [nhan], [bc.ghiChu], [], ['Chỉ tiêu', 'Giá trị'], ...bc.so, []]
  for (const [ten, duLieu] of cacBang(bc)) {
    tongHop.push([ten, 'Số hồ sơ'])
    for (const dong of duLieu) tongHop.push(dong)
    tongHop.push([])
  }
  return excelHaiTrang(
    { dong: tongHop, rong: [42, 22] },
    { dong: [bc.cot, ...bc.dong], rong: [20, 42, 18, 28, 20, 18, 25, 12, 12, 15] },
  )
}

async function pdf(bc, nhan) {
  const [{ default: maker }, { default: fonts }] = await Promise.all([
    import('pdfmake/build/pdfmake.js'),
    import('pdfmake/build/vfs_fonts.js'),
  ])
  maker.addVirtualFileSystem(fonts)
  const table = (head, data, widths) => ({
    margin: [0, 8, 0, 8],
    layout: 'lightHorizontalLines',
    table: {
      widths,
      headerRows: 1,
      body: [
        head.map((text) => ({ text, bold: true, color: '#ffffff', fillColor: '#0f766e' })),
        ...data.map((row) => row.map((x) => String(x ?? ''))),
      ],
    },
  })
  const tongHop = table(['Chỉ tiêu', 'Giá trị'], bc.so, ['*', 90])
  const bangNhom = [
    { text: 'Thống kê theo trạng thái', bold: true, margin: [0, 8, 0, 2] },
    table(['Trạng thái', 'Số hồ sơ'], bc.trangThai, ['*', 55]),
    { text: 'Thống kê theo phòng ban', bold: true, margin: [0, 8, 0, 2] },
    table(['Phòng ban', 'Số hồ sơ'], bc.phongBan, ['*', 55]),
    { text: 'Thống kê theo phạm vi', bold: true, margin: [0, 8, 0, 2] },
    table(['Phạm vi', 'Số hồ sơ'], bc.phamVi, ['*', 55]),
    { text: 'Thống kê theo hình thức', bold: true, margin: [0, 8, 0, 2] },
    table(['Hình thức', 'Số hồ sơ'], bc.loaiHinh, ['*', 55]),
  ]
  return new Promise((resolve) =>
    maker
      .createPdf({
        pageSize: 'A4',
        pageOrientation: 'landscape',
        defaultStyle: { fontSize: 8 },
        footer: (i, n) => ({ text: i + ' / ' + n, alignment: 'center' }),
        content: [
          { text: tieuDe, fontSize: 18, bold: true, margin: [0, 0, 0, 6] },
          { text: nhan, fontSize: 9, margin: [0, 0, 0, 6] },
          tongHop,
          { text: bc.ghiChu, fontSize: 8, color: '#475569', margin: [0, 2, 0, 8] },
          ...bangNhom,
          { text: 'Danh sách chi tiết hồ sơ', bold: true, fontSize: 11, margin: [0, 12, 0, 2] },
          table(bc.cot, bc.dong, [48, '*', 54, 75, 58, 48, 68, 34, 34, 48]),
        ],
      })
      .getBlob(resolve),
  )
}

export async function taiBaoCao(bc, nhan, kieu) {
  const laExcel = kieu === 'Excel'
  const blob = await (laExcel ? excel(bc, nhan) : pdf(bc, nhan))
  const a = document.createElement('a')
  const url = URL.createObjectURL(blob)
  a.href = url
  a.download = 'eMeeting-bao-cao.' + (laExcel ? 'xlsx' : 'pdf')
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

