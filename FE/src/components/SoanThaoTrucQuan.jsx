import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { docTrang, taoTrang } from '../utils/dinhDangVanBan.js'

const lenh = [
  ['bold', 'Đậm'], ['italic', 'Nghiêng'], ['underline', 'Gạch chân'],
  ['strikeThrough', 'Gạch ngang'], ['justifyLeft', 'Trái'], ['justifyCenter', 'Giữa'],
  ['justifyRight', 'Phải'], ['justifyFull', 'Đều'], ['removeFormat', 'Xóa định dạng'],
  ['undo', 'Hoàn tác'], ['redo', 'Làm lại'],
]

export default function SoanThaoTrucQuan({ textarea, nhan, onApDung, onDong }) {
  const hop = useRef(null)
  const trang = useRef(null)
  const banDau = useRef('')
  const [goc] = useState(() => textarea.current.value)
  const [loi, setLoi] = useState('')
  useEffect(() => {
    const dialog = hop.current
    taoTrang(trang.current, goc)
    banDau.current = docTrang(trang.current)
    dialog.showModal()
    trang.current.focus()
    return () => dialog.close()
  }, [goc])

  function apDung() {
    const o = textarea.current
    if (!o || o.matches(':disabled') || o.readOnly || goc !== o.value) {
      setLoi('Bản gốc đã thay đổi hoặc bị khóa. Hãy sao chép phần cần giữ trước khi đóng.')
      return
    }
    const text = docTrang(trang.current)
    if (text === banDau.current) return onDong()
    if (o.maxLength >= 0 && text.length > o.maxLength) {
      setLoi('Nội dung vượt giới hạn ' + o.maxLength + ' ký tự.')
      return
    }
    o.setRangeText(text, 0, goc.length, 'end')
    o.dispatchEvent(new Event('input', { bubbles: true }))
    onApDung(o)
    onDong()
  }

  function huy() {
    if (docTrang(trang.current) === banDau.current || window.confirm('Bỏ thay đổi trong trình soạn thảo?')) onDong()
  }

  return createPortal(
    <dialog ref={hop} aria-label={nhan} onCancel={(e) => { e.preventDefault(); huy() }}
      className="m-auto w-[96vw] max-w-5xl rounded-xl bg-slate-100 text-slate-900 shadow-xl backdrop:bg-slate-900/50">
      <div className="flex h-[90vh] flex-col">
        <header className="flex flex-wrap items-center gap-3 bg-white p-3">
          <strong className="mr-auto">{nhan}</strong>
          <button type="button" onClick={huy}>Hủy</button>
          <button type="button" className="rounded-lg bg-teal-700 px-4 py-2 text-white" onClick={apDung}>
            Áp dụng vào bản nháp
          </button>
        </header>
        <div className="flex flex-wrap gap-1 border-y bg-white p-2">
          {lenh.map(([ma, ten]) => (
            <button type="button" key={ma} className="rounded border px-2 py-1 text-sm hover:bg-teal-50"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                trang.current.focus()
                document.execCommand('styleWithCSS', false, 'false')
                document.execCommand(ma)
              }}>{ten}</button>
          ))}
        </div>
        {loi && <p role="alert" className="p-2 text-red-700">{loi}</p>}
        <div className="min-h-0 flex-1 overflow-auto p-3">
          <div ref={trang} role="textbox" aria-label={nhan} aria-multiline="true" contentEditable
            className="mx-auto min-h-full max-w-[794px] whitespace-pre-wrap break-words bg-white p-5 font-serif text-lg leading-relaxed shadow-sm sm:p-14"
            onDrop={(e) => e.preventDefault()}
            onPaste={(e) => {
              e.preventDefault()
              document.execCommand('insertText', false, e.clipboardData.getData('text/plain'))
            }} />
        </div>
      </div>
    </dialog>, document.body,
  )
}
