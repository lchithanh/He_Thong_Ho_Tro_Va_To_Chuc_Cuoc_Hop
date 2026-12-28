import { useState } from 'react'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import { xacNhanLichHop } from '../api/lichHopApi.js'
import { thongBaoDaThayDoiDuLieu } from '../services/dongBoDuLieu.js'
import { choChot, conDungDeXuat } from '../utils/uuTienDoiLich.js'
import { dinhDangNgayGio } from '../utils/thoiGianCuocHop.js'
import { HopThoaiHoSo } from './GiaoDienPhongHop.jsx'
import { SoSanhLich } from './DeXuatDoiLich.jsx'

const chinh =
  'rounded-lg bg-emerald-800 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50'
const phu = 'rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold'

export default function ChotLichNhanh({ token, danhSach = [], onMo }) {
  const [chon, setChon] = useState(null)
  const [ban, setBan] = useState(false)
  const [loi, setLoi] = useState('')
  const [xong, setXong] = useState(null)
  const [tatCa, setTatCa] = useState(false)
  const now = Date.now()
  const sanSang = []
  const khac = []
  for (const lich of danhSach) {
    if (lich.lichHopId === xong?.lichHopId) continue
    if (choChot(lich, now)) sanSang.push(lich)
    else khac.push(lich)
  }
  const hopLe = chon && sanSang.some((m) => conDungDeXuat(chon, m))
  async function chot() {
    if (ban || !hopLe || !choChot(chon)) return
    setBan(true)
    setLoi('')
    try {
      await xacNhanLichHop(chon.lichHopId, token)
      setXong(chon)
      setChon(null)
    } catch (e) {
      setLoi(e.message || 'Chưa thể chốt lịch. Vui lòng kiểm tra lại đề xuất.')
      thongBaoDaThayDoiDuLieu()
    } finally {
      setBan(false)
    }
  }
  if (!sanSang.length && !khac.length && !xong && !chon) return null
  return (
    <section aria-label="Chốt lịch mới" className="space-y-3">
      {xong && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-950"
        >
          <span>
            Đã chốt lịch mới cho <strong>{xong.tieuDe}</strong> · {dinhDangNgayGio(xong.batDauMoi)}
          </span>
          <button type="button" onClick={() => setXong(null)}>
            Đóng
          </button>
        </div>
      )}
      {(tatCa ? sanSang : sanSang.slice(0, 1)).map((m) => (
        <article
          key={m.lichHopId}
          className="space-y-3 rounded-2xl border border-emerald-300 bg-white p-4 text-slate-900 shadow-sm sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-emerald-900">
            <span className="flex items-center gap-2">
              <CalendarDays size={18} /> Chờ bạn chốt lịch mới
            </span>
            <span className="rounded-lg bg-emerald-50 px-3 py-1">
              {m.tong ? m.dongY + '/' + m.tong + ' đã đồng ý' : 'Không có người cần phản hồi'}
            </span>
          </div>
          <h2 className="break-words text-lg font-bold">{m.tieuDe}</h2>
          <SoSanhLich muc={m} />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={chinh}
              disabled={ban}
              onClick={() => {
                setLoi('')
                setChon(m)
              }}
            >
              Chốt lịch mới
            </button>
            {onMo && (
              <button type="button" className={phu} onClick={() => onMo(m.cuocHopId)}>
                Xem hồ sơ
              </button>
            )}
          </div>
        </article>
      ))}
      {sanSang.length > 1 && (
        <button
          type="button"
          className="text-sm font-semibold underline"
          onClick={() => setTatCa(!tatCa)}
        >
          {tatCa ? 'Thu gọn' : 'Xem cả ' + sanSang.length + ' lịch cần chốt'}
        </button>
      )}
      {!!khac.length && onMo && (
        <details className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
          <summary className="cursor-pointer font-semibold">
            Đề xuất cần xem lại ({khac.length})
          </summary>
          {khac.map((m) => (
            <button
              key={m.lichHopId}
              type="button"
              className="block py-2 text-left underline"
              onClick={() => onMo(m.cuocHopId)}
            >
              {m.tieuDe} · Hạn phản hồi {dinhDangNgayGio(m.hanPhanHoi)}
            </button>
          ))}
        </details>
      )}
      {chon && (
        <HopThoaiHoSo
          tieuDe="Xác nhận chốt lịch mới"
          Icon={CalendarDays}
          dangLuu={ban}
          onDong={() => setChon(null)}
        >
          <div className="space-y-3">
            <strong>{chon.tieuDe}</strong>
            <SoSanhLich muc={chon} />
            <p>
              Lịch đề xuất sẽ thay thế lịch hiện tại. Hệ thống sẽ thông báo cho người liên quan.
            </p>
            {loi && (
              <p role="alert" className="text-red-700">
                {loi}
              </p>
            )}
            {!hopLe && !ban && (
              <p role="alert">
                Dữ liệu đã thay đổi hoặc lịch không còn đủ điều kiện. Hãy quay lại để kiểm tra.
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" className={phu} disabled={ban} onClick={() => setChon(null)}>
                Quay lại
              </button>
              <button type="button" className={chinh} disabled={ban || !hopLe} onClick={chot}>
                {ban ? 'Đang chốt…' : 'Xác nhận chốt lịch'}
              </button>
            </div>
          </div>
        </HopThoaiHoSo>
      )}
    </section>
  )
}
