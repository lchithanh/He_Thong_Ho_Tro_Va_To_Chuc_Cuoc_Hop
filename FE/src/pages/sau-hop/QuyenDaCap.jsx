import { useState } from 'react'
import { VAN_BAN, phienBan, chonNhom } from './phanPhoi.js'

import { trangThaiEmail } from './quanLyPhanPhoi.js'

export default function QuyenDaCap({ mau, loai, luu, dangGui }) {
  const [chon, setChon] = useState([])
  const [tim, setTim] = useState('')
  const ds = mau.danhSach.filter((n) => n.daCap.includes(loai))
  const hien = ds.filter((n) => n.ten.toLowerCase().includes(tim.trim().toLowerCase()))

  async function thuHoi() {
    if (!window.confirm('Thu hồi phân phối ' + VAN_BAN[loai] + ' của ' + chon.length + ' người?\n' +
      'Thành viên vẫn xem được văn bản nhưng mất quyền ZIP. Khách ngoài mất quyền truy cập. Tệp đã tải vẫn còn.')) return
    await luu({ thuHoi: true, nguoiNhan: chon, vanBan: [loai] })
    setChon([])
  }

  if (!ds.length) return <p>Phiên bản này chưa được phân phối.</p>
  return (
    <fieldset disabled={dangGui} className="min-w-0 space-y-3">
      <input type="search" aria-label="Tìm người đã cấp" placeholder="Tìm người đã cấp"
        className="w-full rounded-lg border p-2" value={tim} onChange={(e) => setTim(e.target.value)} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={!!hien.length && hien.every((n) => chon.includes(n.ma))}
            onChange={(e) => setChon(chonNhom(chon, hien, e.target.checked))} />
          Chọn kết quả ({hien.length})
        </label>
        <button type="button" disabled={!chon.length} onClick={thuHoi}
          className="rounded-lg border border-red-200 px-3 py-2 font-semibold text-red-700 disabled:opacity-50">
          Thu hồi phân phối ({chon.length})
        </button>
      </div>
      <ul className="divide-y">
        {hien.map((n) => {
          const cap = mau.theoDoi[loai].daCap[n.ma]
          const khoa = mau.loiEmail || (!n.coEmail && 'Thiếu địa chỉ email')
          return (
            <li key={n.ma} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <label className="flex items-center gap-3">
                <input type="checkbox" checked={chon.includes(n.ma)}
                  onChange={(e) => setChon(chonNhom(chon, [n], e.target.checked))} />
                <span>
                  <strong>{n.ten}</strong> · {n.khach ? 'Khách' : 'Nội bộ'} · {n.ma}
                  <span className={'block text-xs ' + (cap?.email === 'LOI' ? 'text-red-700' : 'text-slate-600')}>
                    {cap ? (cap.ngayCap ? new Date(cap.ngayCap).toLocaleString('vi-VN') : 'Chưa có ngày cấp') + ' · ' + trangThaiEmail[cap.email]
                      : 'Ngày cấp và email chưa có dữ liệu'}
                  </span>
                </span>
              </label>
              <button type="button" title={khoa || 'Gửi lại email thông báo'} disabled={!!khoa}
                className="font-semibold text-teal-800 disabled:opacity-50"
                onClick={() => {
                  const ten = VAN_BAN[loai] + ' v' + phienBan(mau, loai)
                  const kemLienKet = !!mau.lienKet && !!mau.congKhach
                  if (window.confirm('Gửi lại email ' + ten + ' cho ' + n.ten +
                    (kemLienKet ? ' (kèm liên kết)?' : ' (chỉ thông báo)?'))) {
                    luu({ guiLai: true, email: true, kemLienKet, nguoiNhan: [n.ma], vanBan: [loai] })
                  }
                }}>Gửi lại</button>
            </li>
          )
        })}
      </ul>
      {mau.loiEmail && <p>{mau.loiEmail}</p>}
    </fieldset>
  )
}
