import { useState } from 'react'
import apiClient from '../../api/apiClient.js'
import { phongKhach } from '../../api/phongKhach.js'

export default function ZipVanBanKhach({ ma, pdf }) {
  const [dangTai, setDangTai] = useState(false)
  const [loi, setLoi] = useState('')
  const ds = Object.entries(pdf)
  if (!ds.length) return null

  async function tai() {
    setDangTai(true)
    setLoi('')
    try {
      const { default: Zip } = await import('jszip')
      const zip = new Zip()
      for (const [loai, ban] of ds) {
        const { data } = await apiClient.get('/api/loi-moi-khach/pdf/' + loai + '/' + ban, {
          headers: { 'X-Ma-Loi-Moi': ma },
          responseType: 'blob',
          thongBaoLoi: 'Không tải được văn bản. Vui lòng kiểm tra lại quyền.',
        })
        if (await data.slice(0, 5).text() !== '%PDF-') throw new Error('Tệp PDF không hợp lệ.')
        const ten = loai === 'bien-ban' ? 'BienBan' : 'KetLuan'
        zip.file(ten + '-v' + ban + '.pdf', await data.arrayBuffer())
      }
      const file = await zip.generateAsync({ type: 'blob' })
      const moi = await phongKhach({ ma })
      if (ds.some(([loai, ban]) => moi.pdf[loai] !== ban)) {
        throw new Error('Quyền hoặc phiên bản đã thay đổi. Vui lòng tải lại trang.')
      }
      const a = document.createElement('a')
      a.href = URL.createObjectURL(file)
      a.download = 'VanBanCuocHop.zip'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
    } catch (e) {
      setLoi(e.message)
    } finally {
      setDangTai(false)
    }
  }

  return (
    <div>
      <button type="button" disabled={dangTai} onClick={tai}
        className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">
        {dangTai ? 'Đang tạo ZIP…' : 'Tải văn bản (ZIP)'}
      </button>
      {loi && <p role="alert" className="mt-2 text-sm text-red-700">{loi}</p>}
    </div>
  )
}
