import { useEffect, useRef, useState } from 'react'
import { khoaNhap, xoaNhap } from './nhapVanBan.js'

const truong = ['tieuDe', 'noiDung', 'noiDungChinhThuc', 'noiDungGoc', 'ghiChuThayDoi', 'ghiChuTrinh']

export default function NhapTuDong({ loai, hop, xemTruoc }) {
  const vung = useRef(null)
  const key = khoaNhap(loai, hop)
  const [nhap, setNhap] = useState(() => {
    try { return key && JSON.parse(sessionStorage.getItem(key)) } catch { return null }
  })
  const [tin, setTin] = useState('')
  useEffect(() => {
    const form = vung.current.closest('form')
    function luu(e) {
      if (!truong.includes(e.target.name)) return
      const ds = {}
      for (const ten of truong) {
        const o = form.elements.namedItem(ten)
        if (o) ds[ten] = o.value
      }
      try {
        if (!key) throw new Error()
        sessionStorage.setItem(key, JSON.stringify(ds))
        setNhap(null)
        setTin('Đã lưu nháp trong tab này · Không gồm tệp đính kèm')
      } catch { setTin('Không lưu được nháp trên thiết bị. Hãy lưu thủ công.') }
    }
    form.addEventListener('input', luu)
    return () => form.removeEventListener('input', luu)
  }, [key])

  function khoiPhuc() {
    const form = vung.current.closest('form')
    for (const ten of truong) {
      const o = form.elements.namedItem(ten)
      if (o && typeof nhap[ten] === 'string') o.value = nhap[ten]
    }
    xemTruoc(form)
    setNhap(null)
    setTin('Đã khôi phục nháp. Kiểm tra trước khi lưu lên hệ thống.')
  }

  return (
    <div ref={vung} className="flex flex-wrap gap-3 text-sm text-slate-600 empty:hidden">
      {nhap ? <>
        Có bản nháp trên thiết bị
        <button type="button" className="font-bold text-teal-800" onClick={khoiPhuc}>Khôi phục</button>
        <button type="button" onClick={() => { xoaNhap(loai, hop); setNhap(null) }}>Bỏ nháp</button>
      </> : tin}
    </div>
  )
}
