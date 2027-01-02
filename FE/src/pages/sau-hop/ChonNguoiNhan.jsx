import { useState } from 'react'
import { chonNhom, conThieu, goiY } from './phanPhoi.js'
import { khopTuKhoa } from '../../components/giaoDienPhongHop.js'

export default function ChonNguoiNhan({ mau, vanBan, chon, doi }) {
  const [tim, setTim] = useState('')
  const [thieu, setThieu] = useState(false)
  const ds = mau.danhSach.filter((n) => khopTuKhoa(n.ten + ' ' + n.ma, tim) && (!thieu || conThieu(n, vanBan)))
  const cu = goiY(mau, vanBan, true)
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong>2. Người nhận ({chon.length})</strong>
        {cu.length > 0 && (
          <button type="button" className="font-semibold text-teal-800" onClick={() => doi(cu)}>
            Giống lần trước ({cu.length})
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          aria-label="Tìm người nhận"
          placeholder="Tìm theo tên hoặc mã"
          className="min-w-0 flex-1 rounded-lg border p-2"
          value={tim}
          onChange={(e) => setTim(e.target.value)}
        />
        <label>
          <input type="checkbox" checked={thieu} onChange={(e) => setThieu(e.target.checked)} /> Chưa được cấp
        </label>
      </div>
      <div className="max-h-[42vh] overflow-y-auto rounded-lg border border-slate-200">
        {!ds.length && <p className="py-3">Không có người nhận phù hợp.</p>}
        {[false, true].map((khach) => {
          const nhom = ds.filter((n) => n.khach === khach)
          if (!nhom.length) return null
          return (
            <div key={String(khach)}>
              <label className="flex items-center gap-2 bg-slate-100 px-3 py-2 font-semibold">
                <input
                  type="checkbox"
                  checked={nhom.every((n) => chon.includes(n.ma))}
                  onChange={(e) => doi(chonNhom(chon, nhom, e.target.checked))}
                />
                {khach ? 'Khách ngoài' : 'Thành viên'} ({nhom.length})
              </label>
              {nhom.map((n) => (
                <label
                  className="flex cursor-pointer items-center gap-3 border-t border-slate-100 p-3 hover:bg-blue-50 has-checked:bg-blue-50"
                  key={n.ma}
                >
                  <input
                    type="checkbox"
                    checked={chon.includes(n.ma)}
                    onChange={(e) => doi(chonNhom(chon, [n], e.target.checked))}
                  />
                  <span className="min-w-0 break-words font-medium">
                    {n.ten}
                    <small className="block text-slate-500">
                      {n.ma} · {mau.daDu.includes(n.ma) && 'Có mặt · '}
                      {n.coEmail ? 'Có email' : 'Chưa có email'}
                    </small>
                  </span>
                  <span className="ml-auto shrink-0 rounded bg-slate-100 px-2 py-1 text-xs text-slate-700">
                    {!vanBan.length ? '—' : conThieu(n, vanBan) ? 'Thiếu quyền' : 'Đã cấp đủ'}
                  </span>
                </label>
              ))}
            </div>
          )
        })}
      </div>
      <p className="text-xs text-slate-600">
        Chọn sẵn người có mặt còn thiếu quyền. Khách cần đồng ý tham dự và có PDF chính thức.
      </p>
    </div>
  )
}
