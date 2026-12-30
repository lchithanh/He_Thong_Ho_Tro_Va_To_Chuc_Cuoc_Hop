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
      setTin('Đã sao chép liên kết nội bộ. Người nhận vẫn cần được cấp quyền.')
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
      let bang = null
      if (kieu !== 'van-ban') {
        if (!hop.dieuHanh) return
        const [tv, khach] = await Promise.all([
          layThanhVienCuocHop(hop.id, token, signal),
          layKhachNgoaiCuocHop(hop.id, token, signal),
        ])
        bang = await excelDiemDanh(hop, tv, khach)
      }
      const zip = kieu !== 'xlsx'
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
      const ten = { 'van-ban': 'VanBan_', zip: 'HoSoCuocHop_', xlsx: 'DanhSachDiemDanh_' }
      a.download = ten[kieu] + hop.id + (zip ? '.zip' : '.xlsx')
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
  const coVanBan = hop.coBienBan || hop.coKetLuan
  if (!hop.dieuHanh && (chiExcel || !coVanBan)) return null

  return (
    <section aria-label="Xuất hồ sơ" className="min-w-0 space-y-2 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        {hop.dieuHanh && !chiExcel && (
          <button type="button" className={nut + ' border-teal-700 bg-teal-700 text-white'}
            disabled={!!dangTai || !coVanBan} onClick={() => setPhanPhoi(true)}>
            Phân phối hồ sơ
          </button>
        )}
        {hop.dieuHanh && !chiExcel && (
          <button type="button" className={nut} disabled={!!dangTai || !duVanBan}
            onClick={() => tai('zip')}>Tải ZIP đầy đủ</button>
        )}
        {!chiExcel && coVanBan && (!hop.dieuHanh || !thaoTacNhanh || !duVanBan) && (
          <button type="button" className={nut} disabled={!!dangTai} onClick={() => tai('van-ban')}>
            {hop.dieuHanh ? 'ZIP văn bản' : 'Tải ZIP được cấp'}
          </button>
        )}
        {hop.dieuHanh && !thaoTacNhanh && (
          <button type="button" className={nut} disabled={!!dangTai}
            onClick={() => tai('xlsx')}>Excel điểm danh</button>
        )}
        {hop.dieuHanh && !chiExcel && !thaoTacNhanh && (
          <button type="button" className="px-2 py-2 font-semibold text-teal-700" onClick={saoChep}>
            Sao chép liên kết
          </button>
        )}
      </div>
      {phanPhoi && <PhanPhoiHoSo hop={hop} token={token} onDong={() => setPhanPhoi(false)} />}
      {hop.dieuHanh && !chiExcel && !duVanBan && (
        <p>ZIP đầy đủ cần cả biên bản và kết luận còn hiệu lực.</p>
      )}
      {hienLink && <input className="w-full rounded border bg-transparent p-2" aria-label="Liên kết hồ sơ"
        readOnly value={link} onFocus={(e) => e.target.select()} />}
      <p role="status" className="empty:hidden">{dangTai ? 'Đang tạo tệp…' : tin}</p>
    </section>
  )
}
