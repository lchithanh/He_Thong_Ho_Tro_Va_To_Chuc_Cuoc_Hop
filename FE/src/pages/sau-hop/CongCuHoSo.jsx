import TaiZipPhanPhoi from './TaiZipPhanPhoi.jsx'
import PhanPhoiHoSo from './PhanPhoiHoSo.jsx'
import { useEffect, useRef, useState } from 'react'
import apiClient from '../../api/apiClient.js'
import { layHoSoPhongHop } from '../../api/hoSoPhongHopApi.js'
import { layThanhVienCuocHop } from '../../api/thanhVienCuocHopApi.js'
import { layKhachNgoaiCuocHop } from '../../api/khachNgoaiCuocHopApi.js'
import { taoUrl } from '../../layouts/dieuHuongUrl.js'
import { dongGoi, excelDiemDanh } from './xuatHoSo.js'

const nut = 'block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold hover:bg-slate-100 disabled:opacity-50'

export default function CongCuHoSo({ hop, token, thaoTacNhanh = false, chiExcel = false }) {
  const [dangTai, setDangTai] = useState('')
  const [tin, setTin] = useState('')
  const yeuCau = useRef(null)
  useEffect(() => () => yeuCau.current?.abort(), [token, hop.id])
  const link = (typeof window === 'undefined' ? '' : window.location.origin + window.location.pathname) + taoUrl({
    loai: 'lam-viec', muc: 'ho-so-sau-hop', dich: hop.id,
  })
  const [phanPhoi, setPhanPhoi] = useState(false)
  const [hienLink, setHienLink] = useState(false)

  async function saoChep() {
    try {
      await navigator.clipboard.writeText(link)
      setTin('Đã sao chép liên kết. Thành viên có lời mời hợp lệ được xem văn bản đã phát hành.')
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
  if (!hop.dieuHanh) {
    if (chiExcel || !hop.vanBan?.some((vb) => vb.duocTaiZip)) return null
    return <TaiZipPhanPhoi id={hop.id} token={token} />
  }

  if (chiExcel) return (
    <div>
      <button type="button" className="rounded-lg border px-3 py-2 text-sm" disabled={!!dangTai}
        onClick={() => tai('xlsx')}>Excel điểm danh</button>
      <p role="status">{tin}</p>
    </div>
  )
  return (
    <div className="relative text-sm">
      <details onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false
      }} onKeyDown={(e) => {
        if (e.key === 'Escape') e.currentTarget.open = false
      }}>
        <summary aria-label={'Thao tác hồ sơ ' + hop.tieuDe}
          className="cursor-pointer list-none rounded-lg border px-3 py-2 font-bold hover:bg-slate-100">
          {thaoTacNhanh ? '⋯' : 'Thao tác hồ sơ ⋯'}
        </summary>
        <div className="absolute right-0 z-30 mt-1 w-72 max-w-[85vw] rounded-xl border bg-white p-2 text-slate-900 shadow-xl"
          onClick={(e) => { if (e.target.tagName === 'BUTTON') e.currentTarget.parentElement.open = false }}>
          {hop.dieuHanh && <>
            <button type="button" className={nut + ' text-teal-800'} disabled={!coVanBan}
              onClick={() => setPhanPhoi(true)}>Phân phối hồ sơ</button>
            <button type="button" className={nut} disabled={!!dangTai || !duVanBan}
              onClick={() => tai('zip')}>Tải hồ sơ quản lý (văn bản + điểm danh)</button>
            {!duVanBan && <p className="px-3 pb-2 text-xs text-slate-500">Cần cả biên bản và kết luận còn hiệu lực.</p>}
          </>}
          {coVanBan && <button type="button" className={nut} disabled={!!dangTai}
            onClick={() => tai('van-ban')}>Tải văn bản (ZIP)</button>}
          {hop.dieuHanh && <>
            <button type="button" className={nut} disabled={!!dangTai} onClick={() => tai('xlsx')}>Excel điểm danh</button>
            <button type="button" className={nut} onClick={saoChep}>Sao chép liên kết</button>
          </>}
        </div>
      </details>
      {phanPhoi && <PhanPhoiHoSo hop={hop} token={token} onDong={() => setPhanPhoi(false)} />}
      {hienLink && <input className="max-w-full rounded border p-2" aria-label="Liên kết hồ sơ"
        readOnly value={link} onFocus={(e) => e.target.select()} />}
      <p role="status" className="max-w-56 empty:hidden">{dangTai ? 'Đang tạo tệp…' : tin}</p>
    </div>
  )
}
