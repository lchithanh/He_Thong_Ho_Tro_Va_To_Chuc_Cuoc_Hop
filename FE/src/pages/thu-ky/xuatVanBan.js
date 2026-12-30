import { tachDong } from '../../utils/dinhDangVanBan.js'
// Xuất bản sao A4; không tạo chữ ký, con dấu hoặc PDF đã ký.
export const KHO_A4 = { width: 11906, height: 16838 }
export const LE_A4 = { top: 1134, bottom: 1134, left: 1701, right: 850 }

export async function taoBanSao(
  { tenLoai, tieuDe, noiDung, trangThai, tenCoQuan, tenNguoiKy, ngayPhatHanh, thongTin = [] },
  kieu,
) {
  const nhan = 'BẢN SAO NỘI DUNG · ' + (trangThai || 'Chưa xác định trạng thái')
  const dong = (noiDung || '').trim().split(/\r?\n/)
  const loai = (tenLoai || 'Văn bản cuộc họp').toUpperCase()
  const coTieuDe = dong[0]?.trim().toUpperCase() === loai
  const ngay = ngayPhatHanh ? new Date(ngayPhatHanh) : null
  const ngayHienThi = ngay && !Number.isNaN(ngay.getTime()) ? ngay.toLocaleDateString('vi-VN') : ''
  const meta = thongTin.filter(([, giaTri]) => giaTri).map(([nhan, giaTri]) => nhan + ': ' + giaTri)
  const daCoChuKy = /Chủ trì cuộc họp\s+Thư ký cuộc họp/i.test(noiDung || '')
  const tieuDeHienThi = tieuDe?.trim() && tieuDe.trim().toUpperCase() !== loai ? tieuDe.trim() : ''
  if (kieu === 'docx') {
    const { Document, Paragraph, Packer, TextRun, AlignmentType, Footer, PageNumber } =
      await import('docx')
    const p = (text, bold = false, center = false, size = 26) =>
      new Paragraph({
        alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { after: 100, line: 300 },
        children: [new TextRun({ text, bold, font: 'Times New Roman', size })],
      })
    const children = [
      p(nhan, false, true, 20),
      ...(tenCoQuan ? [p(tenCoQuan.toUpperCase(), true, true)] : []),
      p('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', true, true),
      p('Độc lập - Tự do - Hạnh phúc', true, true),
      ...(ngayHienThi ? [p('Ngày phát hành: ' + ngayHienThi, false, true)] : []),
      ...(!coTieuDe
        ? [p(loai, true, true, 28), ...(tieuDeHienThi ? [p(tieuDeHienThi, true, true)] : [])]
        : []),
      ...meta.map((text) => p(text)),
      ...dong.map((dongGoc, i) => {
        const { can, doan } = tachDong(dongGoc)
        const dau = coTieuDe && i === 0
        return new Paragraph({
          alignment: can === 'justify' ? AlignmentType.JUSTIFIED : can || (dau ? 'center' : 'left'),
          spacing: { after: 100, line: 300 },
          children: doan.map(({ text, kieu }) => new TextRun({
            text, font: 'Times New Roman', size: 26, bold: dau || kieu.includes('b'),
            italics: kieu.includes('i'), strike: kieu.includes('s'),
            underline: kieu.includes('u') ? {} : undefined,
          })),
        })
      }),
      ...(!daCoChuKy
        ? [p('Chủ trì cuộc họp (vị trí ký)', true), ...(tenNguoiKy ? [p(tenNguoiKy)] : [])]
        : []),
    ]
    return Packer.toBlob(
      new Document({
        creator: 'eMeeting',
        sections: [
          {
            properties: { page: { size: KHO_A4, margin: LE_A4 } },
            footers: {
              default: new Footer({
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        children: [PageNumber.CURRENT],
                        font: 'Times New Roman',
                        size: 22,
                      }),
                    ],
                  }),
                ],
              }),
            },
            children,
          },
        ],
      }),
    )
  }
  if (kieu !== 'pdf') throw new Error('Định dạng xuất không được hỗ trợ.')
  const [{ default: pdf }, { default: fonts }] = await Promise.all([
    import('pdfmake/build/pdfmake.js'),
    import('pdfmake/build/vfs_fonts.js'),
  ])
  pdf.addVirtualFileSystem(fonts)
  const centered = (text, bold = false) => ({
    text,
    bold,
    alignment: 'center',
    margin: [0, 0, 0, 6],
  })
  return new Promise((resolve) =>
    pdf
      .createPdf({
        pageSize: 'A4',
        pageOrientation: 'portrait',
        pageMargins: [85, 66, 43, 57],
        header: { text: nhan, alignment: 'center', margin: [0, 25], fontSize: 10 },
        footer: (page) => ({ text: String(page), alignment: 'center', fontSize: 11 }),
        defaultStyle: { fontSize: 13, lineHeight: 1.25 },
        content: [
          ...(tenCoQuan ? [centered(tenCoQuan.toUpperCase(), true)] : []),
          centered('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', true),
          centered('Độc lập - Tự do - Hạnh phúc', true),
          ...(ngayHienThi ? [centered('Ngày phát hành: ' + ngayHienThi)] : []),
          ...(!coTieuDe
            ? [centered(loai, true), ...(tieuDeHienThi ? [centered(tieuDeHienThi, true)] : [])]
            : []),
          ...meta.map((text) => ({ text, margin: [0, 0, 0, 4] })),
          ...dong.map((dongGoc, i) => {
            const { can, doan } = tachDong(dongGoc)
            const dau = coTieuDe && i === 0
            return {
              text: doan.map(({ text, kieu }) => ({
                text, bold: dau || kieu.includes('b'), italics: kieu.includes('i'),
                decoration: [kieu.includes('u') && 'underline', kieu.includes('s') && 'lineThrough'].filter(Boolean),
              })),
              alignment: can || (dau ? 'center' : 'left'),
              margin: [0, 0, 0, 4],
            }
          }),
          ...(!daCoChuKy
            ? [
                {
                  stack: [
                    { text: 'Chủ trì cuộc họp (vị trí ký)', bold: true },
                    ...(tenNguoiKy ? [tenNguoiKy] : []),
                  ],
                  alignment: 'right',
                  unbreakable: true,
                  margin: [0, 20, 0, 0],
                },
              ]
            : []),
        ],
      })
      .getBlob(resolve),
  )
}

