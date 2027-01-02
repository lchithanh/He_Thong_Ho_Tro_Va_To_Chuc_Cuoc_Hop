// Chỉ lưu văn bản và ký hiệu định dạng, không lưu HTML do người dùng cung cấp.
export function tachDong(dong) {
  const can = /^\[(left|center|right|justify)\] /.exec(dong)
  const noiDung = dong.slice(can?.[0].length ?? 0)
  const mau = /\[fmt:([bius]{1,4})\](.*?)\[\/fmt\]|\*\*([^*]+)\*\*|(?<![\p{L}\p{N}])_([^_]+)_(?![\p{L}\p{N}])|~~([^~]+)~~/gu
  const doan = []
  let dau = 0
  for (const m of noiDung.matchAll(mau)) {
    if (m.index > dau) doan.push({ text: noiDung.slice(dau, m.index), kieu: '' })
    const kieu = m[1] || (m[3] ? 'b' : m[4] ? 'i' : 's')
    doan.push({ text: m[2] ?? m[3] ?? m[4] ?? m[5], kieu })
    dau = m.index + m[0].length
  }
  if (dau < noiDung.length || !doan.length) doan.push({ text: noiDung.slice(dau), kieu: '' })
  return { can: can?.[1], doan }
}

export function taoTrang(o, vanBan) {
  o.replaceChildren()
  for (const dong of vanBan.split(/\r?\n/)) {
    const div = document.createElement('div')
    const { can, doan } = tachDong(dong)
    if (can) div.style.textAlign = can
    for (const { text, kieu } of doan) {
      let node = document.createTextNode(text)
      for (const tag of kieu) {
        const cha = document.createElement(tag)
        cha.append(node)
        node = cha
      }
      div.append(node)
    }
    if (!div.textContent) div.replaceChildren(document.createElement('br'))
    o.append(div)
  }
}

export function docTrang(o) {
  const dong = []
  let hienTai = null
  function doc(node, kieu = '', can = '') {
    const tag = node.nodeName
    const khoi = ['DIV', 'P', 'LI'].includes(tag)
    if (khoi) {
      can = node.style.textAlign || node.align || can
      hienTai = { can, text: '' }
      dong.push(hienTai)
    }
    if (tag === 'BR' && node.parentNode.childNodes.length === 1 && hienTai) return
    if (tag === 'BR' || !hienTai) {
      hienTai = { can, text: '' }
      dong.push(hienTai)
    }
    if (node.nodeType === 3) {
      const text = node.data.replaceAll('\u00a0', ' ')
      if (!text) return
      const bao = { b: '**', s: '~~' }[kieu]
      if (!kieu) hienTai.text += text
      else if (bao && !text.includes(bao[0])) hienTai.text += bao + text + bao
      else hienTai.text += '[fmt:' + kieu + ']' + text + '[/fmt]'
      return
    }
    const them = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', S: 's', STRIKE: 's', U: 'u' }[tag]
    if (them && !kieu.includes(them)) kieu += them
    for (const con of node.childNodes) doc(con, kieu, can)
    if (khoi) hienTai = null
  }
  for (const node of o.childNodes) doc(node)
  return dong.map(({ can, text }) =>
    ['left', 'center', 'right', 'justify'].includes(can) ? '[' + can + '] ' + text : text,
  ).join('\n')
}
