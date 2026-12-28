import { NGAY_DAY_DU, THU_NGAN } from './dinhDangLich.js'
import { CAC_GIO } from './dinhDangLich.js'
import { useEffect, useRef } from 'react'
import Plus from 'lucide-react/dist/esm/icons/plus.mjs'
import { CHIEU_CAO_GIO, maNgay, trangThaiLich, canhBaoPhongLich } from './lichHopHienThi.js'

function tenGio(gio) {
  return String(gio).padStart(2, '0') + ':00'
}

function LuoiLich({
  ngayHienThi,
  lichTungNgay,
  ngayChon,
  bayGio,
  cheDo,
  onChonNgay,
  onXemLich,
  onMoDeXuat,
}) {
  const vungGio = useRef(null)
  const ngayHienTai = maNgay(bayGio)
  const ngayDangChon = maNgay(ngayChon)
  let gioDau = 7
  for (const trongNgay of lichTungNgay) {
    for (const { batDau } of trongNgay) gioDau = Math.min(gioDau, Math.floor(batDau / 60))
  }
  const mauCot = { gridTemplateColumns: '48px repeat(' + ngayHienThi.length + ', minmax(0, 1fr))' }

  useEffect(() => {
    if (vungGio.current) vungGio.current.scrollTop = gioDau * CHIEU_CAO_GIO
  }, [gioDau, cheDo])

  return (
    <div
      ref={vungGio}
      role="region"
      tabIndex={0}
      aria-label="Lịch theo giờ"
      className="luoi-gio-lich-hop h-[min(620px,70dvh)] min-h-[340px] overflow-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600"
    >
      <div style={{ minWidth: 48 + ngayHienThi.length * 118 }}>
        <div
          className="em-week-heading sticky top-0 z-20 grid border-b border-slate-200 text-center"
          style={mauCot}
        >
          <span aria-hidden="true" />
          {ngayHienThi.map((ngay) => {
            const id = maNgay(ngay)
            return (
              <button
                key={id}
                type="button"
                aria-label={NGAY_DAY_DU.format(ngay)}
                aria-pressed={id === ngayDangChon}
                aria-current={id === ngayHienTai ? 'date' : undefined}
                onClick={() => onChonNgay(ngay)}
                className={
                  'border-l border-slate-100 px-1 py-3 text-sm focus-visible:outline-2 focus-visible:outline-blue-600 ' +
                  (id === ngayDangChon
                    ? 'bg-blue-50 font-semibold text-blue-700'
                    : 'text-slate-600 hover:bg-slate-50')
                }
              >
                <span className="capitalize">{THU_NGAN.format(ngay)}</span> {ngay.getDate()}
              </button>
            )
          })}
        </div>
        <div className="grid" style={mauCot}>
          <div className="sticky left-0 z-10 bg-white" aria-hidden="true">
            {CAC_GIO.map((gio) => (
              <div
                key={gio}
                className="pr-1.5 pt-1 text-right text-[11px] tabular-nums text-slate-500"
                style={{ height: CHIEU_CAO_GIO }}
              >
                {tenGio(gio)}
              </div>
            ))}
          </div>
          {ngayHienThi.map((ngay, i) => (
            <div
              key={maNgay(ngay)}
              data-today={maNgay(ngay) === ngayHienTai || undefined}
              className="em-week-day relative min-w-0 border-l border-slate-200"
            >
              {CAC_GIO.map((gio) => (
                <div
                  key={gio}
                  className="em-week-hour border-b border-slate-200"
                  style={{ height: CHIEU_CAO_GIO }}
                >
                  {onMoDeXuat && (
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label={
                        'Đề xuất lịch lúc ' + tenGio(gio) + ', ' + NGAY_DAY_DU.format(ngay)
                      }
                      onClick={() => onMoDeXuat(ngay, gio)}
                      className="grid size-full place-items-center text-transparent hover:bg-blue-50/75 hover:text-blue-600"
                    >
                      <Plus size={15} aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
              {lichTungNgay[i].map(({ lich, batDau, ketThuc, cot, soCot }) => (
                <button
                  key={lich.lichHopId}
                  type="button"
                  title={[
                    lich.tieuDeCuocHop,
                    lich.thoiGianBatDau.slice(11, 16) + ' – ' + lich.thoiGianKetThuc.slice(11, 16),
                    lich.tenPhongHop,
                    canhBaoPhongLich(lich),
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                  aria-label={'Xem chi tiết ' + (lich.tieuDeCuocHop || 'lịch #' + lich.lichHopId)}
                  onClick={() => onXemLich(ngay, lich.lichHopId)}
                  className={
                    'absolute z-[1] overflow-hidden em-event em-week-event border px-1.5 py-0.5 text-left text-[11px] leading-tight hover:brightness-95 focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-blue-600 ' +
                    trangThaiLich(lich).the
                  }
                  style={{
                    top: (batDau * CHIEU_CAO_GIO) / 60,
                    height: Math.min(
                      ((1440 - batDau) * CHIEU_CAO_GIO) / 60,
                      Math.max(20, ((ketThuc - batDau) * CHIEU_CAO_GIO) / 60),
                    ),
                    left: (cot * 100) / soCot + '%',
                    width: 100 / soCot + '%',
                  }}
                >
                  <span className="block truncate tabular-nums font-semibold">
                    {lich.thoiGianBatDau.slice(11, 16)} – {lich.thoiGianKetThuc.slice(11, 16)}
                  </span>
                  <span className="em-week-event-title block font-semibold">
                    {lich.tieuDeCuocHop || 'Lịch #' + lich.lichHopId}
                  </span>
                  <span className="block truncate">
                    {canhBaoPhongLich(lich) || lich.tenPhongHop || trangThaiLich(lich).ten}
                  </span>
                </button>
              ))}
              {maNgay(ngay) === ngayHienTai && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 z-[2] border-t-2 border-red-500"
                  style={{ top: (bayGio.getHours() + bayGio.getMinutes() / 60) * CHIEU_CAO_GIO }}
                >
                  <span className="absolute -left-0.5 -top-1 size-2 rounded-full bg-red-500" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export { LuoiLich }
