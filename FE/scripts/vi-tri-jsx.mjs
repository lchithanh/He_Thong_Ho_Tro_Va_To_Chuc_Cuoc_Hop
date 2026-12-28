import { relative } from 'node:path'
import { normalizePath, parseSync } from 'vite'
import MagicString from 'magic-string'

// Chỉ gắn vào thẻ DOM do dự án viết. Không truyền thêm props vào component React.
function timTheHtml(nut, cacThe) {
  if (!nut || typeof nut !== 'object') return
  if (
    nut.type === 'JSXOpeningElement' &&
    nut.name.type === 'JSXIdentifier' &&
    /^[a-z]/.test(nut.name.name)
  ) {
    cacThe.push(nut)
  }
  for (const con of Object.values(nut)) {
    if (Array.isArray(con)) {
      for (const muc of con) timTheHtml(muc, cacThe)
    } else if (con?.type) timTheHtml(con, cacThe)
  }
}

export default function viTriJsx() {
  let thuMucGoc
  return {
    name: 'emeeting-vi-tri-jsx',
    apply: 'serve',
    enforce: 'pre',
    configResolved(config) {
      thuMucGoc = config.root
    },
    transform(code, id, options) {
      if (options?.ssr || !id.endsWith('.jsx')) return
      const tep = normalizePath(relative(thuMucGoc, id))
      if (!tep.startsWith('src/') && !tep.startsWith('xem-thu/')) return

      const { program, errors } = parseSync(tep, code)
      if (errors.length) return // Vite sẽ báo lỗi cú pháp ở vị trí gốc.
      const cacThe = []
      timTheHtml(program, cacThe)
      if (!cacThe.length) return

      const ketQua = new MagicString(code)
      let dong = 1
      let dauDong = 0
      let viTri = 0
      // Duyệt một lượt, tính dòng và cột trên bản gốc trước khi chèn thuộc tính.
      for (const the of cacThe.sort((a, b) => a.start - b.start)) {
        while (viTri < the.start) {
          if (code[viTri] === '\n') {
            dong++
            dauDong = viTri + 1
          }
          viTri++
        }
        const cot = the.start - dauDong + 1
        ketQua.appendLeft(the.name.end, ` data-jsx="FE/${tep}:${dong}:${cot}"`)
      }
      return {
        code: ketQua.toString(),
        map: ketQua.generateMap({ hires: true, source: id, includeContent: true }),
      }
    },
  }
}
