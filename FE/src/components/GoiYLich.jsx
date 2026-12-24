import { useEffect, useRef, useState } from 'react'
import apiClient from '../api/apiClient.js'

export default function GoiYLich({ cuocHopId, token, ngay, thoiLuong, onChon }) {
  const [ngayTim, setNgayTim] = useState(ngay)
  const [phut, setPhut] = useState(thoiLuong >= 15 && thoiLuong <= 480 ? thoiLuong : 60)
  const [ketQua, setKetQua] = useState(null)
  const [dangTai, setDangTai] = useState(null)
  const [daChon, setDaChon] = useState('')
  const yeuCau = useRef(null)
  const khoa = cuocHopId + '|' + ngayTim + '|' + phut
  const ds = ketQua?.khoa === khoa ? ketQua.ds : null
  const loi = ketQua?.khoa === khoa ? ketQua.loi : ''
  const tai = dangTai === khoa
  const hopLe = Boolean(ngayTim) && Number.isInteger(Number(phut)) && phut >= 15 && phut <= 480
  useEffect(() => () => yeuCau.current?.abort(), [])
  async function load() {
    yeuCau.current?.abort()
    const c = new AbortController()
    yeuCau.current = c
    setDangTai(khoa)
    setKetQua(null)
    setDaChon('')
    try {
      const params = new URLSearchParams({ ngay: ngayTim, phut })
      const ds = await (
        await apiClient.get(`/api/lich-hop/cuoc-hop/${cuocHopId}/goi-y?${params}`, {
          token,
          signal: c.signal,
          thongBaoLoi: 'Không tải được gợi ý lịch',
        })
      ).data
      if (!c.signal.aborted) setKetQua({ khoa, ds })
    } catch (e) {
      if (!c.signal.aborted) setKetQua({ khoa, loi: e.message })
    } finally {
      if (!c.signal.aborted) setDangTai(null)
    }
  }
  function chon(m) {
    setDaChon(m.batDau + '|' + m.phongHopId)
    onChon(m)
  }
  return (
    <section className="em-assistant rounded-md border p-3 space-y-3">
      <div>
        <h3 className="font-semibold">Gợi ý khung giờ phù hợp</h3>
        <p className="text-xs text-slate-600 mt-1">
          Tìm 5 ngày từ ngày được chọn, 08:00–17:00. Ưu tiên ít người bận, phòng còn trống và đủ chỗ
          cho thành viên, chủ trì, thư ký và khách mời. Không xác định được lịch cá nhân của khách
          ngoài hệ thống.
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-xs font-medium">
          Ngày bắt đầu tìm
          <input
            className="em-field block mt-1"
            type="date"
            value={ngayTim}
            onChange={(e) => {
              setNgayTim(e.target.value)
              setDaChon('')
            }}
          />
        </label>
        <label className="text-xs font-medium">
          Thời lượng (phút)
          <input
            className="em-field block w-24 mt-1"
            type="number"
            min={15}
            max={480}
            step={1}
            value={phut}
            onChange={(e) => {
              setPhut(e.target.value)
              setDaChon('')
            }}
          />
        </label>
        <button type="button" className="em-action" disabled={tai || !hopLe} onClick={load}>
          {tai ? 'Đang tìm…' : 'Tìm giờ phù hợp'}
        </button>
      </div>
      {loi && (
        <p role="alert" className="text-rose-700 text-sm">
          {loi}
        </p>
      )}
      {ds?.length === 0 && (
        <p className="text-sm">
          Không tìm thấy phòng hoặc khung giờ phù hợp. Hãy đổi ngày hoặc thời lượng.
        </p>
      )}
      {ds?.length > 0 && (
        <p className="text-xs text-slate-600" role="status">
          {ds.length} khung giờ · {ds[0].soNguoiNoiBo} người nội bộ · {ds[0].soKhachNgoai} khách mời
          dự kiến
        </p>
      )}
      <div className="grid gap-2 md:grid-cols-2">
        {ds?.map((m) => {
          const id = m.batDau + '|' + m.phongHopId
          return (
            <button
              type="button"
              key={id}
              aria-pressed={daChon === id}
              className={
                'text-left border rounded bg-white p-3 hover:border-teal-600 ' +
                (daChon === id ? 'ring-2 ring-teal-600' : '')
              }
              onClick={() => chon(m)}
            >
              <strong className="block text-sm">
                {m.batDau.replace('T', ' ').slice(0, 16)} – {m.ketThuc.slice(11, 16)}
              </strong>
              <span className="block text-xs text-slate-600">
                {m.tenPhongHop}
                {m.sucChua > 0 ? ' · ' + m.sucChua + ' chỗ' : ''}
              </span>
              <span
                className={
                  'mt-1 inline-block rounded px-1.5 py-0.5 text-xs font-medium ' +
                  (m.soNguoiBan ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-800')
                }
              >
                {m.soNguoiBan
                  ? m.soNguoiBan + ' người nội bộ trùng lịch'
                  : 'Không thấy trùng lịch nội bộ'}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
