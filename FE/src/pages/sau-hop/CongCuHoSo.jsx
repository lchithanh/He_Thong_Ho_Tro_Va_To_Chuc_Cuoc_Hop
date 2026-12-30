import PhanPhoiHoSo from './PhanPhoiHoSo.jsx'
import { useEffect, useRef, useState } from 'react'
import apiClient from '../../api/apiClient.js'
import { layHoSoPhongHop } from '../../api/hoSoPhongHopApi.js'
import { layThanhVienCuocHop } from '../../api/thanhVienCuocHopApi.js'
import { layKhachNgoaiCuocHop } from '../../api/khachNgoaiCuocHopApi.js'
import { taoUrl } from '../../layouts/dieuHuongUrl.js'
import { dongGoi, excelDiemDanh } from './xuatHoSo.js'

const nut = 'rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-50'

export default function CongCuHoSo({ hop, token, thaoTacNhanh = false, chiExcel = false }) {
  const [dangTai, setDangTai] = useState('')
  const [tin, setTin] = useState('')
  const yeuCau = useRef(null)
  useEffect(() => () => yeuCau.current?.abort(), [token, hop.id])
  const link = (typeof window === 'undefined' ? '' : window.location.origin + window.location.pathname) + taoUrl({
    loai: 'phong', id: hop.id, tab: 'luu-tru', tu: 'ho-so-sau-hop',
  })
  const [phanPhoi, setPhanPhoi] = useState(false)
  const [hienLink, setHienLink] = useState(false)

  async function saoChep() {
    try {
      await navigator.clipboard.writeText(link)
      setTin('Đã sao chép liên kết nội bộ.')
    } catch {
      setHienLink(true)
      setTin('Chọn đường dẫn và nhấn Ctrl + C để sao chép.')
    }
  }

  async function tai(kieu) {
    const c = new AbortController()
    const { signal } = c
    yeuCau.current = c
    setDangTai(kieu)
    setTin('')
    try {
      const [tv, khach] = await Promise.all([
        layThanhVienCuocHop(hop.id, token, signal),
        layKhachNgoaiCuocHop(hop.id, token, signal),
      ])
      const bang = await excelDiemDanh(hop, tv, khach)
      const zip = kieu === 'zip'
      const file = zip ? await dongGoi(hop, bang,
        () => layHoSoPhongHop(hop.id, token, signal),
        async (url, pdf) => (await apiClient.get(url, {
          token, signal, responseType: pdf ? 'blob' : 'json',
          thongBaoLoi: 'Không tải được văn bản phát hành.',
        })).data,
      ) : bang
      if (signal.aborted) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(file)
      a.download = (zip ? 'HoSoCuocHop_' : 'DanhSachDiemDanh_') + hop.id + '.' + kieu
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
      setTin('Đã tạo ' + a.download)
    } catch (loi) {
      if (!signal.aborted) setTin(loi.message || 'Không thể xuất hồ sơ.')
    } finally {
      if (!signal.aborted) setDangTai('')
    }
  }

  const duVanBan = hop.coBienBan && hop.coKetLuan
  if (!hop.dieuHanh && thaoTacNhanh) return null

  return (
    <section aria-label="Xuất hồ sơ" className="min-w-0 space-y-2 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        {hop.dieuHanh && !thaoTacNhanh && (
          <button type="button" className={nut + ' border-emerald-700 bg-emerald-700 text-white'}
            disabled={!!dangTai} onClick={() => tai('xlsx')}>Xuất Excel điểm danh</button>
        )}
        {!chiExcel && hop.dieuHanh && (
          <button type="button" className={nut} disabled={!!dangTai || !duVanBan}
            onClick={() => tai('zip')}>Tải hồ sơ ZIP</button>
        )}
        {!chiExcel && !thaoTacNhanh && (
          <button type="button" className={nut} onClick={saoChep}>Sao chép liên kết</button>
        )}
        {!chiExcel && hop.dieuHanh && (
          <button type="button" className={nut + ' border-teal-700 bg-teal-700 text-white'}
            disabled={!!dangTai || !duVanBan} onClick={() => setPhanPhoi(true)}>
            Phân phối hồ sơ
          </button>
        )}
      </div>
      {phanPhoi && <PhanPhoiHoSo hop={hop} token={token} onDong={() => setPhanPhoi(false)} />}
      {hop.dieuHanh && !chiExcel && !duVanBan && (
        <p>Cần đủ biên bản và kết luận còn hiệu lực để tải ZIP hoặc phân phối.</p>
      )}
      {hienLink && <input className="w-full rounded border bg-transparent p-2" aria-label="Liên kết hồ sơ"
        readOnly value={link} onFocus={(e) => e.target.select()} />}
      <p role="status" className="empty:hidden">{dangTai ? 'Đang tạo tệp…' : tin}</p>
    </section>
  )
}
