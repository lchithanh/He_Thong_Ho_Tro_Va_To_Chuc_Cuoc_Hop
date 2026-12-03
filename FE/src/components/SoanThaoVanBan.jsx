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
const LOP_CONG_CU = 'min-h-9 rounded-md border border-transparent px-2.5 text-sm hover:border-slate-300 hover:bg-white phong-toi:hover:bg-phong-mat'

function hienThiChu(dong) {
  return dong.split(/(\*\*[^*]+\*\*|_[^_]+_|~~[^~]+~~)/g).map((muc, index) => {
    if (muc.startsWith('**') && muc.endsWith('**') && muc.length > 4) return <strong key={index}>{muc.slice(2, -2)}</strong>
    if (muc.startsWith('_') && muc.endsWith('_') && muc.length > 2) return <em key={index}>{muc.slice(1, -1)}</em>
    if (muc.startsWith('~~') && muc.endsWith('~~') && muc.length > 4) return <s key={index}>{muc.slice(2, -2)}</s>
    return muc
  })
}

export function NoiDungSoanThao({ noiDung, className = '' }) {
  const khoi = []
  for (const dong of (noiDung ?? '').split(/\r?\n/)) {
    const ds = /^(- |\d+\. )(.*)$/.exec(dong)
    const loai = ds ? (ds[1] === '- ' ? 'ul' : 'ol') : dong.startsWith('## ') ? 'h6' : dong.startsWith('> ') ? 'blockquote' : 'p'
    if (ds && khoi.at(-1)?.loai === loai) khoi.at(-1).dong.push(ds[2])
    else khoi.push({ loai, dong: [ds ? ds[2] : dong.replace(/^(?:## |> )/, '')] })
  }
  return <div className={'whitespace-pre-wrap wrap-anywhere ' + className}>
    {khoi.map(({ loai: Loai, dong }, index) => {
      if (Loai === 'ul' || Loai === 'ol') {
        return <Loai key={index} className={(Loai === 'ul' ? 'list-disc' : 'list-decimal') + ' my-1 pl-6'}>
          {dong.map((muc, i) => <li key={i}>{hienThiChu(muc)}</li>)}
        </Loai>
      }
      return <Loai key={index} className={Loai === 'h6' ? 'mt-2 font-bold' : Loai === 'blockquote' ? 'border-s-2 border-slate-300 pl-3 italic' : undefined}>
        {dong[0] ? hienThiChu(dong[0]) : <br />}
      </Loai>
    })}
  </div>
}

export default function SoanThaoVanBan({ nhan, oNhap, onDinhDang, ...textareaProps }) {
  const id = useId()
  const textarea = useRef(null)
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
      noiDung = value.slice(dau, cuoi).split('\n').map((dong, i) => (
        (tienTo === '1. ' ? `${i + 1}. ` : tienTo) + dong
      )).join('\n')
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

  return <div className="min-w-0 space-y-1.5">
    <label htmlFor={id} className="text-sm font-semibold">{nhan}</label>
    <div className="overflow-hidden rounded-lg border border-slate-300 phong-toi:border-phong-vien">
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 p-1.5 phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi">
        {[...DINH_DANG_CHU, ...DINH_DANG_DONG].map((muc) => (
          <button type="button" key={muc.nhan} title={muc.nhan} aria-label={muc.nhan}
            className={LOP_CONG_CU + ' ' + (muc.lop ?? '')} onClick={() => dinhDang(muc)}>
            {muc.kyHieu ?? muc.nhan}
          </button>
        ))}
        <button type="button" className={LOP_CONG_CU + ' ml-auto font-semibold'} aria-expanded={xemTruoc !== null}
          onClick={() => setXemTruoc(xemTruoc === null ? textarea.current.value : null)}>
          {xemTruoc === null ? 'Xem định dạng' : 'Ẩn xem trước'}
        </button>
      </div>
      <textarea {...textareaProps} id={id} autoComplete="off"
        ref={(o) => { textarea.current = o; if (oNhap) oNhap.current = o }}
        className="block w-full resize-y bg-white p-3 text-sm leading-relaxed phong-toi:truong-phong-hop"
        onInput={(event) => { if (xemTruoc !== null) setXemTruoc(event.target.value) }} />
      {xemTruoc !== null && <NoiDungSoanThao noiDung={xemTruoc || 'Chưa có nội dung.'}
        className="border-t border-slate-200 bg-slate-50 p-3 text-sm phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi" />}
    </div>
  </div>
}
