// Xuất phần nội dung đang xem, không mô phỏng chữ ký hoặc con dấu.
export async function taoBanSao({tenLoai, tieuDe, noiDung, trangThai}, kieu) {
  const nhan = 'BẢN SAO NỘI DUNG · ' + (trangThai || 'Chưa xác định trạng thái')
  const dong = noiDung.trim().split(/\r?\n/)
  if (kieu === 'docx') {
    const { Document, Paragraph, Packer, TextRun } = await import('docx')
    const children = [nhan, tieuDe || tenLoai, ...dong].map((text,i)=>new Paragraph({
      alignment: i < 2 ? 'center' : 'left',
      spacing: {after: i < 2 ? 240 : 80},
      children: [new TextRun({text, bold: i < 2, font:'Times New Roman', size: i === 0 ? 21 : 26})],
    }))
    return Packer.toBlob(new Document({sections:[{children}]}))
  }
  const [{default:pdf}, {default:fonts}] = await Promise.all([
    import('pdfmake/build/pdfmake.js'), import('pdfmake/build/vfs_fonts.js'),
  ])
  pdf.addVirtualFileSystem(fonts)
  return new Promise(resolve=>pdf.createPdf({
    pageSize:'A4', pageMargins:[56,66,48,56],
    header:{text:nhan,alignment:'center',margin:[0,25],fontSize:10},
    defaultStyle:{lineHeight:1.3},
    content:[{text:tieuDe || tenLoai,bold:true,alignment:'center',margin:[0,0,0,16]},dong.join('\n')],
  }).getBlob(resolve))
}
