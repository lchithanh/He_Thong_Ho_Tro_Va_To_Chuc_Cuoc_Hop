import { useState } from 'react'
import { chonNhom, VAN_BAN, phienBan } from './phanPhoi.js'
import { lenhThuHoi, locNguoi, tenBan } from './quanLyPhanPhoi.js'
import { useBangPhanPhoi } from './useBangPhanPhoi.js'
import DongPhanPhoi from './DongPhanPhoi.jsx'
import PhanPhoiHoSo from './PhanPhoiHoSo.jsx'

const nut = 'rounded-lg border px-3 py-2 font-semibold disabled:opacity-50'
const cot = 'px-3 py-3 text-left align-top'

export default function BangPhanPhoi({ hop, token, locBanDau }) {
  const { mau, dangGui, tin, loi, loiTai, taiLai, xuLy } = useBangPhanPhoi(hop.id, token)
  const [cap, setCap] = useState(null)

  if (loiTai) return <p role="alert">{loiTai} <button className={nut} onClick={taiLai}>Thử lại</button></p>
  if (!mau) return <p role="status">Đang tải người nhận…</p>
  return (
    <section className="min-w-0 space-y-3 rounded-xl border bg-white p-4 text-sm">
      {tin && <p role="status" className="text-teal-800">{tin}</p>}
      {loi && <p role="alert" className="text-red-700">{loi}</p>}
      <fieldset disabled={dangGui} className="min-w-0 accent-teal-700" aria-busy={dangGui}>
        <BangQuyen key={mau.banBienBan + '-' + mau.banKetLuan}
          mau={mau} locBanDau={locBanDau} mo={setCap} xuLy={xuLy} />
      </fieldset>
      {cap && <PhanPhoiHoSo hop={hop} token={token} {...cap}
        onDong={() => { setCap(null); taiLai() }} />}
    </section>
  )
}

export function BangQuyen({ mau, locBanDau, mo, xuLy }) {
  const [tim, setTim] = useState('')
  const [loc, setLoc] = useState(VAN_BAN[locBanDau] && phienBan(mau, locBanDau) ? locBanDau : '')
  const [chon, setChon] = useState({})
  const ds = locNguoi(mau, tim, loc)
  const vanBan = Object.keys(VAN_BAN).filter((ma) => phienBan(mau, ma) > 0)
  const lenh = lenhThuHoi(mau, ds, chon)
  const soQuyen = lenh.reduce((tong, muc) => tong + muc.nguoiNhan.length, 0)

  function danhDau(ma, nhom, bat) {
    setChon({ ...chon, [ma]: chonNhom(chon[ma] ?? [], nhom, bat) })
  }

  async function thuHoi() {
    const danhSach = lenh.map((m) => tenBan(mau, m.vanBan[0]) + ' · ' + m.nguoiNhan.length + ' người')
    const hoi = ['Thu hồi phân phối?', ...danhSach,
      'Thành viên vẫn xem được văn bản nhưng mất quyền tải ZIP cho bản này.',
      'Khách ngoài mất quyền truy cập. Tệp đã tải hoặc gửi qua email vẫn còn.']
    if (await xuLy(lenh, hoi.join('\n'))) setChon({})
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <input type="search" className="min-w-40 flex-1 rounded-lg border p-2" aria-label="Tìm người nhận"
          placeholder="Tìm theo tên hoặc mã" value={tim} onChange={(e) => { setTim(e.target.value); setChon({}) }} />
        <select className="rounded-lg border p-2" aria-label="Lọc người nhận" value={loc}
          onChange={(e) => { setLoc(e.target.value); setChon({}) }}>
          <option value="">Tất cả người nhận</option>
          <option value="thieu">Chưa được cấp đủ</option>
          {vanBan.map((ma) => <option key={ma} value={ma}>Đã cấp {tenBan(mau, ma)}</option>)}
          <option value="loi">Email lỗi</option>
          <option value="noi-bo">Thành viên</option>
          <option value="khach">Khách ngoài</option>
        </select>
        <button type="button" className={nut + ' text-red-700'} disabled={!soQuyen} onClick={thuHoi}>
          Thu hồi phân phối ({soQuyen})
        </button>
        <button type="button" className={nut + ' bg-teal-700 text-white'} onClick={() => mo({})}>
          Phân phối văn bản
        </button>
      </div>
      <p className="text-slate-600">{ds.length} người · Đánh dấu từng quyền cần thu hồi hoặc chọn cả cột.</p>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-700">
            <tr>
              <th scope="col" className={cot}>Người nhận</th>
              {vanBan.map((ma) => {
                const daCap = ds.filter((n) => n.daCap.includes(ma))
                return (
                  <th scope="col" key={ma} className={cot}>
                    <label className="flex items-center gap-2 whitespace-nowrap">
                      <input type="checkbox" disabled={!daCap.length}
                        aria-label={'Chọn tất cả quyền ' + tenBan(mau, ma)}
                        checked={!!daCap.length && daCap.every((n) => chon[ma]?.includes(n.ma))}
                        onChange={(e) => danhDau(ma, daCap, e.target.checked)} />
                      {tenBan(mau, ma)} ({daCap.length})
                    </label>
                  </th>
                )
              })}
              <th scope="col" className={cot}>Email</th>
              <th scope="col" className={cot}>Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {ds.map((n) => (
              <DongPhanPhoi key={n.ma} mau={mau} nguoi={n} vanBan={vanBan}
                chon={chon} danhDau={danhDau} mo={mo} xuLy={xuLy} />
            ))}
          </tbody>
        </table>
        {!ds.length && <p className="p-4 text-slate-600">Không có người nhận phù hợp.</p>}
      </div>
      {mau.loiEmail && <p className="text-slate-600">{mau.loiEmail}</p>}
    </div>
  )
}
