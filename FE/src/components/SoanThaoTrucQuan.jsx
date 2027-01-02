import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { docTrang, taoTrang } from '../utils/dinhDangVanBan.js'

import ThanhCongCuA4 from './ThanhCongCuA4.jsx'

import { bienBan as mucBienBan, ketLuan as mucKetLuan, noiDungMau } from './mauHanhChinh.js'

export default function SoanThaoTrucQuan({ textarea, bienBan, nhan, onApDung, onDong }) {
  const hop = useRef(null)
  const trang = useRef(null)
  const banDau = useRef('')
  const [goc] = useState(() => textarea.current.value)
  const [loi, setLoi] = useState('')
  const [thuPhong, doiTyLe] = useState(100)
  const [soTu, setSoTu] = useState(0)
  const cacMuc = bienBan ? mucBienBan : mucKetLuan

  function demTu() {
    setSoTu(trang.current.innerText.match(/\S+/g)?.length ?? 0)
  }

  function thucHien(ma, noiDung = '') {
    trang.current.focus()
    document.execCommand('styleWithCSS', false, 'false')
    document.execCommand(ma, false, noiDung)
    demTu()
  }

  function chenMuc(ten) {
    thucHien('insertText', ten + '\n')
  }

  useEffect(() => {
    const dialog = hop.current
    taoTrang(trang.current, goc)
    banDau.current = docTrang(trang.current)
    dialog.classList.toggle('khong-gian-toi', !!textarea.current.closest('.khong-gian-toi'))
    dialog.showModal()
    demTu()
    trang.current.focus()
    return () => dialog.close()
  }, [goc, textarea])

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
    if (docTrang(trang.current) === banDau.current || window.confirm('Bỏ thay đổi trong trình soạn thảo?'))
      onDong()
  }

  return createPortal(
    <dialog
      ref={hop}
      aria-label={nhan}
      onCancel={(e) => {
        e.preventDefault()
        huy()
      }}
      className="m-auto w-[97vw] max-w-[1400px] overflow-hidden rounded-xl bg-slate-100 text-slate-900 phong-toi:mat-phong-toi shadow-xl backdrop:bg-slate-900/50"
    >
      <div className="flex h-[94dvh] flex-col">
        <header className="flex flex-wrap items-center gap-3 bg-[#123d74] px-5 py-3 text-white">
          <strong className="mr-auto text-lg">{bienBan ? 'Biên bản cuộc họp' : 'Kết luận cuộc họp'}</strong>
          <button type="button" onClick={huy}>
            Hủy
          </button>
          <button
            type="button"
            className="rounded-lg bg-white px-4 py-2 font-semibold text-blue-900"
            onClick={apDung}
          >
            Áp dụng vào bản nháp
          </button>
        </header>
        <ThanhCongCuA4 thucHien={thucHien} thuPhong={thuPhong} doiTyLe={doiTyLe} />
        {loi && (
          <p role="alert" className="bg-red-50 p-3 text-red-800">
            {loi}
          </p>
        )}
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <div className="min-h-0 flex-1 overflow-auto p-3 sm:p-6">
            <div
              ref={trang}
              role="textbox"
              aria-label={nhan}
              aria-multiline="true"
              contentEditable
              className="mx-auto min-h-[297mm] w-[210mm] max-w-full whitespace-pre-wrap break-words bg-white p-5 em-soan-a4 text-[13pt] text-black leading-[1.25] shadow-md outline-blue-300 sm:pl-[30mm] sm:pr-[15mm] sm:py-[20mm]"
              style={{ fontFamily: '"Times New Roman", serif', zoom: thuPhong / 100 }}
              onInput={demTu}
              onDrop={(e) => e.preventDefault()}
              onPaste={(e) => {
                e.preventDefault()
                thucHien('insertText', e.clipboardData.getData('text/plain'))
              }}
            />
          </div>
          <aside className="max-h-32 overflow-auto border-l border-slate-200 bg-white phong-toi:bg-phong-mat p-4 text-sm lg:max-h-full lg:w-64">
            <h3 className="mb-2 font-bold">Chèn tiêu đề tại con trỏ</h3>
            {soTu === 0 && (
              <button
                type="button"
                className="mb-3 rounded-lg bg-teal-700 px-3 py-2 text-white"
                onClick={() => {
                  if (docTrang(trang.current).trim()) return
                  taoTrang(trang.current, noiDungMau(cacMuc))
                  demTu()
                  trang.current.focus()
                }}
              >
                Chèn mẫu {bienBan ? 'biên bản' : 'thông báo'}
              </button>
            )}
            {cacMuc
              .filter(([ten]) => ten)
              .map(([ten]) => (
                <button
                  type="button"
                  key={ten}
                  className="rounded-lg p-2 text-left text-teal-800 hover:bg-teal-50 phong-toi:text-phong-xanh phong-toi:hover:bg-phong-nhan-xanh lg:block lg:w-full"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => chenMuc(ten)}
                >
                  ＋ {ten}
                </button>
              ))}
            <p className="mt-4 rounded-lg bg-blue-50 p-3 leading-6 text-blue-950">
              Sau khi áp dụng, hãy kiểm tra bản xem trước và lưu nháp trên trang văn bản.
            </p>
          </aside>
        </div>
        <div className="border-t bg-white phong-toi:bg-phong-mat phong-toi:text-phong-chu-phu px-5 py-2 text-xs text-slate-600">
          Khổ A4 · Times New Roman · 13 pt · {soTu} từ
        </div>
      </div>
    </dialog>,
    document.body,
  )
}
