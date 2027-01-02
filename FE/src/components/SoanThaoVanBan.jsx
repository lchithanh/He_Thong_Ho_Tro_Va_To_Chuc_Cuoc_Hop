import SoanThaoTrucQuan from './SoanThaoTrucQuan.jsx'
import { tachDong } from '../utils/dinhDangVanBan.js'
import { useId, useRef, useState } from 'react'

const DINH_DANG_CHU = [
  { nhan: 'In đậm', kyHieu: 'B', bao: '**', lop: 'font-bold' },
  { nhan: 'In nghiêng', kyHieu: 'I', bao: '_', lop: 'italic' },
  { nhan: 'Gạch ngang', kyHieu: 'S', bao: '~~', lop: 'line-through' },
]
const DINH_DANG_DONG = [
  { nhan: 'Tiêu đề', tienTo: '## ' },
  { nhan: 'Gạch đầu dòng', tienTo: '- ' },
  { nhan: 'Đánh số', tienTo: '1. ' },
  { nhan: 'Trích dẫn', tienTo: '> ' },
]
const LOP_CONG_CU =
  'min-h-9 rounded-md border border-transparent px-2.5 text-sm hover:border-slate-300 hover:bg-white phong-toi:hover:bg-phong-mat'

function hienThiChu(dong) {
  return tachDong(dong).doan.map(({ text, kieu }, index) => (
    <span key={index} style={{
      fontWeight: kieu.includes('b') ? 'bold' : undefined,
      fontStyle: kieu.includes('i') ? 'italic' : undefined,
      textDecoration: [kieu.includes('u') && 'underline', kieu.includes('s') && 'line-through']
        .filter(Boolean).join(' ') || undefined,
    }}>{text}</span>
  ))
}

export function NoiDungSoanThao({ noiDung, className = '' }) {
  const khoi = []
  const lines = (noiDung ?? '').split(/\r?\n/)
  const cells = (line) =>
    line
      .trim()
      .slice(1, -1)
      .split('|')
      .map((v) => v.trim())
  const isRow = (line) => typeof line === 'string' && /^\s*\|.*\|\s*$/.test(line)
  for (let i = 0; i < lines.length; i++) {
    const dong = lines[i]
    if (isRow(dong) && isRow(lines[i + 1])) {
      const header = cells(dong),
        separator = cells(lines[i + 1])
      if (header.length === separator.length && separator.every((v) => /^:?-{3,}:?$/.test(v))) {
        const rows = []
        i += 2
        while (isRow(lines[i]) && cells(lines[i]).length === header.length) {
          rows.push(cells(lines[i]))
          i++
        }
        i--
        khoi.push({ loai: 'table', dong: header, rows })
        continue
      }
    }
    const ds = /^(- |\d+\. )(.*)$/.exec(dong)
    const loai = ds
      ? ds[1] === '- '
        ? 'ul'
        : 'ol'
      : dong.startsWith('## ')
        ? 'h6'
        : dong.startsWith('> ')
          ? 'blockquote'
          : 'p'
    if (ds && khoi.at(-1)?.loai === loai) khoi.at(-1).dong.push(ds[2])
    else khoi.push({ loai, dong: [ds ? ds[2] : dong.replace(/^(?:## |> )/, '')] })
  }
  return (
    <div className={'whitespace-pre-wrap wrap-anywhere ' + className}>
      {khoi.map(({ loai: Loai, dong, rows }, index) => {
        if (Loai === 'table')
          return (
            <table key={index} className="my-2 w-full table-fixed border-collapse text-sm">
              <thead>
                <tr>
                  {dong.map((v, i) => (
                    <th key={i} className="border border-slate-400 p-1.5 text-left break-words">
                      {v}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((v, j) => (
                      <td key={j} className="border border-slate-400 p-1.5 align-top break-words">
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )
        if (Loai === 'ul' || Loai === 'ol') {
          return (
            <Loai
              key={index}
              className={(Loai === 'ul' ? 'list-disc' : 'list-decimal') + ' my-1 pl-6'}
            >
              {dong.map((muc, i) => (
                <li key={i}>{hienThiChu(muc)}</li>
              ))}
            </Loai>
          )
        }
        return (
          <Loai
            key={index}
            style={{ textAlign: tachDong(dong[0]).can }}
            className={
              Loai === 'h6'
                ? 'mt-2 font-bold'
                : Loai === 'blockquote'
                  ? 'border-s-2 border-slate-300 pl-3 italic'
                  : undefined
            }
          >
            {dong[0] ? hienThiChu(dong[0]) : <br />}
          </Loai>
        )
      })}
    </div>
  )
}

export default function SoanThaoVanBan({ nhan, oNhap, onDinhDang, ...textareaProps }) {
  const [mo, setMo] = useState(false)
  const id = useId()
  const oNhapNoiBo = useRef(null)
  const textarea = oNhap ?? oNhapNoiBo
  const [xemTruoc, setXemTruoc] = useState(null)

  function dinhDang({ bao, tienTo, nhan: goiY }) {
    const o = textarea.current
    if (!o || o.matches(':disabled')) return
    let { selectionStart: dau, selectionEnd: cuoi, value } = o
    const daChon = value.slice(dau, cuoi)
    let noiDung
    let dauChon
    let cuoiChon
    if (bao) {
      noiDung = bao + (daChon || goiY) + bao
      dauChon = dau + bao.length
      cuoiChon = dau + noiDung.length - bao.length
    } else {
      dau = value.lastIndexOf('\n', dau - 1) + 1
      const cuoiDong = value.indexOf('\n', cuoi)
      cuoi = cuoiDong < 0 ? value.length : cuoiDong
      noiDung = value
        .slice(dau, cuoi)
        .split('\n')
        .map((dong, i) => (tienTo === '1. ' ? `${i + 1}. ` : tienTo) + dong)
        .join('\n')
      dauChon = dau + tienTo.length
      cuoiChon = dau + noiDung.length
    }
    if (o.maxLength >= 0 && value.length - (cuoi - dau) + noiDung.length > o.maxLength) return
    o.setRangeText(noiDung, dau, cuoi)
    o.focus()
    o.setSelectionRange(dauChon, cuoiChon)
    if (xemTruoc !== null) setXemTruoc(o.value)
    onDinhDang?.(o.form)
  }

  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {nhan}
      </label>
      <div className="overflow-hidden rounded-lg border border-slate-300 phong-toi:border-phong-vien">
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 p-1.5 phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi">
          {['noiDungChinhThuc', 'noiDung'].includes(textareaProps.name) && (
            <button type="button" className="rounded bg-teal-700 px-3 py-2 text-sm font-semibold text-white"
              onClick={() => setMo(true)}>Soạn thảo trực quan · A4</button>
          )}
          {mo && <SoanThaoTrucQuan bienBan={textareaProps.name === 'noiDungChinhThuc'} textarea={textarea} nhan={nhan} onDong={() => setMo(false)}
            onApDung={(o) => {
              if (xemTruoc !== null) setXemTruoc(o.value)
              onDinhDang?.(o.form)
            }} />}
          {[...DINH_DANG_CHU, ...DINH_DANG_DONG].map((muc) => (
            <button
              type="button"
              key={muc.nhan}
              title={muc.nhan}
              aria-label={muc.nhan}
              className={LOP_CONG_CU + ' ' + (muc.lop ?? '')}
              onClick={() => dinhDang(muc)}
            >
              {muc.kyHieu ?? muc.nhan}
            </button>
          ))}
          <button
            type="button"
            className={LOP_CONG_CU + ' ml-auto font-semibold'}
            aria-expanded={xemTruoc !== null}
            onClick={() => setXemTruoc(xemTruoc === null ? textarea.current.value : null)}
          >
            {xemTruoc === null ? 'Xem định dạng' : 'Ẩn xem trước'}
          </button>
        </div>
        <textarea
          {...textareaProps}
          id={id}
          autoComplete="off"
          ref={textarea}
          className="block w-full resize-y bg-white p-3 text-sm leading-relaxed phong-toi:truong-phong-hop"
          onInput={(event) => {
            if (xemTruoc !== null) setXemTruoc(event.target.value)
          }}
        />
        {xemTruoc !== null && (
          <NoiDungSoanThao
            noiDung={xemTruoc || 'Chưa có nội dung.'}
            className="border-t border-slate-200 bg-slate-50 p-3 text-sm phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi"
          />
        )}
      </div>
    </div>
  )
}

