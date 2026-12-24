import { useEffect, useState } from 'react'
import { dinhDangNgayGio, soPhutGiuaHaiMoc } from '../utils/thoiGianCuocHop.js'

export default function KhungGioBieuQuyet({ muc, hienDongHo = true }) {
  const soPhut = muc.thoiLuongPhut ?? soPhutGiuaHaiMoc(muc.thoiGianBatDau, muc.thoiGianKetThuc)
  const chuaMo = muc.trangThai === 'NHAP' && muc.thoiLuongPhut != null
  return (
    <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600 phong-toi:text-phong-chu-phu">
      {hienDongHo &&
        muc.trangThai === 'DANG_MO' &&
        Number.isFinite(Date.parse(muc.thoiGianKetThuc)) && (
          <ConLai key={muc.thoiGianKetThuc} han={Date.parse(muc.thoiGianKetThuc)} />
        )}
      {!chuaMo && (
        <>
          <div>
            <dt className="inline font-medium">Bắt đầu · </dt>
            <dd className="inline">{dinhDangNgayGio(muc.thoiGianBatDau)}</dd>
          </div>
          <div>
            <dt className="inline font-medium">Kết thúc · </dt>
            <dd className="inline">{dinhDangNgayGio(muc.thoiGianKetThuc)}</dd>
          </div>
        </>
      )}
      {soPhut != null && (
        <div>
          <dt className="inline font-medium">Thời lượng · </dt>
          <dd className="inline">
            {soPhut} phút{chuaMo && ' kể từ khi mở'}
          </dd>
        </div>
      )}
    </dl>
  )
}

function ConLai({ han }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t >= han) clearInterval(timer)
    }, 1000)
    return () => clearInterval(timer)
  }, [han])
  const s = Math.max(0, Math.ceil((han - now) / 1000))
  return (
    <div className={'font-bold tabular-nums ' + (s <= 60 ? 'text-rose-700' : 'text-teal-700')}>
      <dt className="inline">Còn lại · </dt>
      <dd className="inline" role="timer">
        {s ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : 'Đã hết giờ'}
      </dd>
    </div>
  )
}
