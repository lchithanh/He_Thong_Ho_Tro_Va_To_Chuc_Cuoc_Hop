import JSZip from 'jszip'

const NS_WORD = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'

function noiDungNut(node) {
  if (node.nodeType === Node.TEXT_NODE) return node.nodeValue || ''
  if (node.nodeType !== Node.ELEMENT_NODE) return ''
  const ten = node.localName
  if (ten === 'tab') return '\t'
  if (ten === 'br' || ten === 'cr') return '\n'
  return [...node.childNodes].map(noiDungNut).join('')
}

export async function docNoiDungDocx(file) {
  if (!(file instanceof File) || !file.name.toLowerCase().endsWith('.docx')) {
    throw new Error('Chỉ tiếp nhận tệp DOCX.')
  }
  if (file.size <= 0 || file.size > 15 * 1024 * 1024) {
    throw new Error('Tệp DOCX phải có dung lượng từ 1 byte đến 15 MB.')
  }
  const zip = await JSZip.loadAsync(file, { checkCRC32: true })
  const documentXml = zip.file('word/document.xml')
  if (!documentXml) throw new Error('Tệp không có nội dung Word hợp lệ.')
  const xml = await documentXml.async('string')
  const parsed = new DOMParser().parseFromString(xml, 'application/xml')
  if (parsed.querySelector('parsererror')) throw new Error('Không đọc được cấu trúc DOCX.')
  const paragraphs = [...parsed.getElementsByTagNameNS(NS_WORD, 'p')]
  const text = paragraphs.map(p => noiDungNut(p).replace(/\u00a0/g, ' ').trimEnd()).join('\n').trim()
  if (!text) throw new Error('Tệp DOCX không có văn bản để nhập.')
  if (text.length > 100_000) throw new Error('Nội dung DOCX vượt quá 100.000 ký tự.')
  return text
}

export function soSanhNoiDungVanBan(cu, moi) {
  const oldLines = (cu || '').replace(/\r\n?/g, '\n').split('\n')
  const newLines = (moi || '').replace(/\r\n?/g, '\n').split('\n')
  const dem = lines => lines.reduce((map, line) => {
    const key = line.trim()
    if (key) map.set(key, (map.get(key) || 0) + 1)
    return map
  }, new Map())
  const oldCount = dem(oldLines)
  const newCount = dem(newLines)
  const them = []
  const xoa = []
  for (const [line, count] of newCount) {
    const delta = count - (oldCount.get(line) || 0)
    for (let i = 0; i < delta; i++) them.push(line)
  }
  for (const [line, count] of oldCount) {
    const delta = count - (newCount.get(line) || 0)
    for (let i = 0; i < delta; i++) xoa.push(line)
  }
  return { them, xoa, khongDoi: them.length === 0 && xoa.length === 0 }
}

export async function taiXuongDocx(tieuDe, noiDung, tenFile) {
  // Chỉ tải bộ tạo DOCX khi người dùng thực sự xuất biên bản.
  const { Document, HeadingLevel, Packer, Paragraph, TextRun } = await import('docx')
  const paragraphs = [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 240 },
      children: [new TextRun({ text: tieuDe || 'Biên bản cuộc họp', bold: true })],
    }),
    ...(noiDung || '').replace(/\r\n?/g, '\n').split('\n').map(line => {
      const text = line.trim()
      return new Paragraph({
        spacing: { after: 120, line: 360 },
        children: text ? [new TextRun({ text })] : [],
      })
    }),
  ]
  const doc = new Document({
    creator: 'eMeeting',
    title: tieuDe || 'Biên bản cuộc họp',
    sections: [{ properties: {}, children: paragraphs }],
  })
  const blob = await Packer.toBlob(doc)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = (tenFile || 'bien-ban-cuoc-hop').replace(/[^a-zA-Z0-9-_]/g, '_') + '.docx'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
