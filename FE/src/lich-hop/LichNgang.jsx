import { useEffect, useRef, useState } from 'react'
import {
  CHIEU_CAO_GIO,
  maNgay,
  trangThaiLich,
  canhBaoPhongLich,
  soHangLich,
} from './lichHopHienThi.js'

const PHUT_MOI_NAC = 15
const GIO = Array.from({ length: 24 }, (_, i) => i)
const RONG_NGAY = 108
const CAO_HANG = 54
const DINH_DANG_THU = new Intl.DateTimeFormat('vi-VN', {
  weekday: 'short',
  day: 'numeric',
  month: 'numeric',
})

function tenPhut(phut) {
  return String(Math.floor(phut / 60)).padStart(2, '0') + ':' + String(phut % 60).padStart(2, '0')
}

function tenGio(gio) {
  return tenPhut(gio * 60)
}

export default function LichNgang({
  ngayHienThi,
  lichTungNgay,
  ngayChon,
  bayGio,
  onChonNgay,
  onXemLich,
  onMoDeXuat,
}) {
  const vungCuon = useRef(null)
  const keo = useRef(null)
  const [vungChon, setVungChon] = useState(null)
  const homNay = maNgay(bayGio)
  const ngayDangChon = maNgay(ngayChon)
  const mocHienTai = bayGio.getHours() + bayGio.getMinutes() / 60

  useEffect(() => {
    const vung = vungCuon.current
    if (vung) vung.scrollLeft = 7 * CHIEU_CAO_GIO
  }, [])

  function phutTaiConTro(event) {
    const khung = event.currentTarget.getBoundingClientRect()
    return Math.min(1440, Math.max(0, ((event.clientX - khung.left) / khung.width) * 1440))
  }

  function tinhVungChon(batDau, hienTai) {
    const tu = Math.min(
      1440 - PHUT_MOI_NAC,
      Math.floor(Math.min(batDau, hienTai) / PHUT_MOI_NAC) * PHUT_MOI_NAC,
    )
    const den = Math.max(
      tu + PHUT_MOI_NAC,
      Math.ceil(Math.max(batDau, hienTai) / PHUT_MOI_NAC) * PHUT_MOI_NAC,
    )
    return { tu, den }
  }

  function batDauKeo(event, id) {
    if (
      !onMoDeXuat ||
      event.pointerType === 'touch' ||
      event.button !== 0 ||
      keo.current ||
      event.target.closest('[data-cuoc-hop]')
    )
      return
    const phut = phutTaiConTro(event)
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    keo.current = { id, phut, x: event.clientX, conTro: event.pointerId }
    setVungChon({ id, ...tinhVungChon(phut, phut) })
  }

  function khiKeo(event) {
    const muc = keo.current
    if (muc?.conTro !== event.pointerId) return
    setVungChon({ id: muc.id, ...tinhVungChon(muc.phut, phutTaiConTro(event)) })
  }

  function huyKeo(event) {
    if (keo.current?.conTro !== event.pointerId) return
    keo.current = null
    setVungChon(null)
  }

  function chotKeo(event, ngay) {
    const muc = keo.current
    if (muc?.conTro !== event.pointerId) return
    const { tu, den } = tinhVungChon(muc.phut, phutTaiConTro(event))
    huyKeo(event)
    if (Math.abs(event.clientX - muc.x) < 4) {
      onMoDeXuat(ngay, Math.min(23, Math.floor(muc.phut / 60)))
    } else {
      onMoDeXuat(ngay, tu / 60, den / 60)
    }
  }

  return (
    <div
      ref={vungCuon}
      role="region"
      aria-label="Lịch ngang theo giờ"
      tabIndex={0}
      className="max-h-[min(68dvh,680px)] overflow-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600"
    >
      <div style={{ width: RONG_NGAY + 24 * CHIEU_CAO_GIO }}>
        <div className="sticky top-0 z-30 flex border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
          <span
            className="sticky left-0 z-10 shrink-0 bg-slate-100 px-3 py-3"
            style={{ width: RONG_NGAY }}
          >
            Ngày / giờ
          </span>
          {GIO.map((gio) => (
            <span
              key={gio}
              className="shrink-0 border-l border-slate-200 px-2 py-3 tabular-nums"
              style={{ width: CHIEU_CAO_GIO }}
            >
              {tenGio(gio)}
            </span>
          ))}
        </div>
        {ngayHienThi.map((ngay, i) => {
          const id = maNgay(ngay)
          const mucLich = lichTungNgay[i]
          const nhanNgay = DINH_DANG_THU.format(ngay)
          const soHang = soHangLich(mucLich)
          return (
            <div
              key={id}
              className={`flex border-b border-slate-200 ${i % 2 ? 'bg-slate-50/70' : 'bg-white'}`}
              style={{ minHeight: soHang * CAO_HANG }}
            >
              <button
                type="button"
                aria-current={id === homNay ? 'date' : undefined}
                aria-pressed={id === ngayDangChon}
                onClick={() => onChonNgay(ngay)}
                className={`sticky left-0 z-20 shrink-0 border-r border-slate-200 px-3 text-left text-sm font-semibold capitalize ${id === ngayDangChon ? 'bg-blue-50 text-blue-900' : 'bg-white text-slate-700 hover:bg-slate-100'}`}
                style={{ width: RONG_NGAY }}
              >
                {nhanNgay}
              </button>
              <div
                className={`relative flex ${onMoDeXuat ? 'cursor-crosshair select-none' : ''}`}
                onPointerDown={(event) => batDauKeo(event, id)}
                onPointerMove={khiKeo}
                onPointerUp={(event) => chotKeo(event, ngay)}
                onPointerCancel={huyKeo}
                onLostPointerCapture={huyKeo}
              >
                {GIO.map((gio) => (
                  <div
                    key={gio}
                    className="shrink-0 border-r border-slate-100"
                    style={{ width: CHIEU_CAO_GIO }}
                  >
                    {onMoDeXuat && (
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label={`Đề xuất lịch lúc ${tenGio(gio)}, ${nhanNgay}`}
                        className="size-full text-transparent hover:bg-blue-50 hover:text-blue-700"
                        onClick={(event) => {
                          if (event.detail === 0 || event.nativeEvent.pointerType === 'touch')
                            onMoDeXuat(ngay, gio)
                        }}
                      >
                        +
                      </button>
                    )}
                  </div>
                ))}
                {mucLich.map(({ lich, batDau, ketThuc, cot }) => {
                  const ten = lich.tieuDeCuocHop || 'Lịch #' + lich.lichHopId
                  const { ten: trangThai, the } = trangThaiLich(lich)
                  const gio =
                    lich.thoiGianBatDau.slice(11, 16) + ' – ' + lich.thoiGianKetThuc.slice(11, 16)
                  return (
                    <button
                      type="button"
                      data-cuoc-hop=""
                      key={lich.lichHopId}
                      title={`${ten} · ${gio} · ${trangThai}`}
                      onClick={() => onXemLich(ngay, lich.lichHopId)}
                      className={`absolute z-10 overflow-hidden rounded-md border border-white px-1.5 text-left text-xs hover:brightness-95 focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-blue-600 ${the}`}
                      style={{
                        left: (batDau * CHIEU_CAO_GIO) / 60,
                        top: cot * CAO_HANG + 4,
                        height: CAO_HANG - 8,
                        width: Math.min(
                          ((1440 - batDau) * CHIEU_CAO_GIO) / 60,
                          Math.max(20, ((ketThuc - batDau) * CHIEU_CAO_GIO) / 60),
                        ),
                      }}
                    >
                      <span className="block truncate font-semibold">{ten}</span>
                      <span className="block truncate">{canhBaoPhongLich(lich) || gio}</span>
                    </button>
                  )
                })}
                {vungChon?.id === id && (
                  <div
                    className="pointer-events-none absolute inset-y-0 z-20 border-x-2 border-blue-600 bg-blue-200/60"
                    style={{
                      left: (vungChon.tu * CHIEU_CAO_GIO) / 60,
                      width: ((vungChon.den - vungChon.tu) * CHIEU_CAO_GIO) / 60,
                    }}
                  >
                    <span className="absolute left-0 top-0 whitespace-nowrap rounded bg-blue-800 px-1.5 py-0.5 text-xs font-semibold text-white">
                      {tenPhut(vungChon.tu)} – {tenPhut(vungChon.den)}
                    </span>
                  </div>
                )}
                {id === homNay && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 z-10 border-l-2 border-emerald-500"
                    style={{ left: mocHienTai * CHIEU_CAO_GIO }}
                  />
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
