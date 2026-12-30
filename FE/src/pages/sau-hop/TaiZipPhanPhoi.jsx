import { useEffect, useRef, useState } from 'react'
import { taiZipKhach, taiTepPhanPhoi, taiBangDiemDanh } from '../../api/taiHoSoPhanPhoi.js'
import { layHoSoPhongHop } from '../../api/hoSoPhongHopApi.js'
import { dongGoi } from './xuatHoSo.js'

function taiZipThanhVien(id, token, signal) {
  return dongGoi(
    { id }, null,
    () => layHoSoPhongHop(id, token, signal),
    (url, laTep) => taiTepPhanPhoi(url, laTep, token, signal),
    () => taiBangDiemDanh(id, token, signal),
  )
}

export default function TaiZipPhanPhoi({ id, token, maKhach }) {
  const [dangTai, setDangTai] = useState(false)
  const [loi, setLoi] = useState('')
  const yeuCau = useRef(null)
  useEffect(() => () => yeuCau.current?.abort(), [id, token, maKhach])

  async function tai() {
    if (dangTai) return
    const c = new AbortController()
    yeuCau.current = c
    setDangTai(true)
    setLoi('')
    try {
      const file = maKhach ? await taiZipKhach(maKhach, c.signal) : await taiZipThanhVien(id, token, c.signal)
      if (await file.slice(0, 2).text() !== 'PK') throw new Error('Tệp ZIP không hợp lệ. Hãy tải lại hồ sơ.')
      if (c.signal.aborted) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(file)
      a.download = id ? 'HoSoCuocHop_' + id + '.zip' : 'HoSoCuocHop.zip'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
    } catch (e) {
      if (!c.signal.aborted) setLoi(e.message)
    } finally {
      setDangTai(false)
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button type="button" disabled={dangTai} onClick={tai}
        title="Văn bản được phân phối và danh sách điểm danh Excel"
        className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">
        {dangTai ? 'Đang tạo ZIP…' : 'Tải hồ sơ (ZIP)'}
      </button>
      {loi && <span role="alert" className="text-sm text-red-700">{loi}</span>}
    </span>
  )
}
