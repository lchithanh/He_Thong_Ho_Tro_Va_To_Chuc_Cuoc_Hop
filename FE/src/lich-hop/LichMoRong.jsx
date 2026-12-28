import { maNgay, trangThaiLich, canhBaoPhongLich } from './lichHopHienThi.js'

const NGAY = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' })
const THU = ['Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy', 'Chủ nhật']
const tenHop = (lich) => lich.tieuDeCuocHop || 'Lịch #' + lich.lichHopId
const gio = (phut) =>
  phut === 1440
    ? '24:00'
    : String(Math.floor(phut / 60)).padStart(2, '0') +
      ':' +
      String(Math.floor(phut % 60)).padStart(2, '0')

function TheLich({ muc, ngay, onXemLich, ngan }) {
  const { lich, batDau, ketThuc } = muc
  const tt = trangThaiLich(lich)
  return (
    <button
      type="button"
      title={tenHop(lich) + ' · ' + gio(batDau) + '–' + gio(ketThuc) + ' · ' + tt.ten}
      onClick={() => onXemLich(ngay, lich.lichHopId)}
      className={'em-event em-event-list ' + tt.the + (ngan ? ' em-event-month' : '')}
    >
      <span className="em-event-time">
        {gio(batDau)}
        {!ngan && ' – ' + gio(ketThuc)}
      </span>
      <span className="em-event-title">
        {canhBaoPhongLich(lich) ? canhBaoPhongLich(lich) + ' · ' : ''}
        {tenHop(lich)}
      </span>
      {!ngan && (
        <span className="em-event-meta">
          {lich.tenPhongHop || 'Chưa xác định phòng'} · {tt.ten}
        </span>
      )}
    </button>
  )
}

export function LichThang({
  ngayHienThi,
  lichTungNgay,
  ngayChon,
  bayGio,
  onChonNgay,
  onXemLich,
  onXemThem,
  onMoDeXuat,
}) {
  return (
    <div className="em-month-scroll" role="region" aria-label="Lịch tháng" tabIndex={0}>
      <div className="em-month-grid">
        {THU.map((thu) => (
          <div key={thu} className="em-month-weekday">
            {thu}
          </div>
        ))}
        {ngayHienThi.map((ngay, i) => {
          const id = maNgay(ngay)
          const ds = lichTungNgay[i]
          const trongThang = ngay.getMonth() === ngayChon.getMonth()
          return (
            <div
              key={id}
              className={
                'em-month-cell' +
                (!trongThang ? ' em-month-outside' : '') +
                (id === maNgay(ngayChon) ? ' em-month-selected' : '')
              }
            >
              <div className="em-month-daybar">
                <button
                  type="button"
                  aria-label={NGAY.format(ngay)}
                  onClick={() => onChonNgay(ngay)}
                  aria-current={id === maNgay(bayGio) ? 'date' : undefined}
                  aria-pressed={id === maNgay(ngayChon)}
                  className="em-month-day"
                >
                  {ngay.getDate()}
                </button>
                {onMoDeXuat && (
                  <button
                    type="button"
                    className="em-month-add"
                    aria-label={'Đề xuất lịch ' + NGAY.format(ngay)}
                    onClick={() => onMoDeXuat(ngay, 8)}
                  >
                    +
                  </button>
                )}
              </div>
              {ds.slice(0, 3).map((muc) => (
                <TheLich
                  key={muc.lich.lichHopId}
                  muc={muc}
                  ngay={ngay}
                  onXemLich={onXemLich}
                  ngan
                />
              ))}
              {ds.length > 3 && (
                <button type="button" className="em-month-more" onClick={() => onXemThem(ngay)}>
                  +{ds.length - 3} cuộc họp
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function LichDanhSach({ ngayHienThi, lichTungNgay, bayGio, onXemLich, onMoDeXuat }) {
  const ngayCoLich = []
  for (let i = 0; i < ngayHienThi.length; i++) {
    const ds = lichTungNgay[i]
    if (ds.length) ngayCoLich.push({ ngay: ngayHienThi[i], ds })
  }
  if (!ngayCoLich.length)
    return (
      <div className="p-8 text-center text-sm text-slate-500">
        Không có cuộc họp phù hợp trong khoảng thời gian này.
      </div>
    )
  return (
    <div className="em-agenda" role="region" aria-label="Danh sách lịch họp">
      {ngayCoLich.map(({ ngay, ds }) => (
        <section key={maNgay(ngay)} className="em-agenda-day">
          <div className="em-agenda-heading">
            <h3>
              {NGAY.format(ngay)}{' '}
              {maNgay(ngay) === maNgay(bayGio) && <span className="em-today-label">Hôm nay</span>}
            </h3>
            <span>{ds.length} cuộc họp</span>
            {onMoDeXuat && (
              <button
                type="button"
                className="em-month-add"
                aria-label={'Đề xuất lịch ' + NGAY.format(ngay)}
                onClick={() => onMoDeXuat(ngay, 8)}
              >
                +
              </button>
            )}
          </div>
          {ds.map((muc) => (
            <TheLich key={muc.lich.lichHopId} muc={muc} ngay={ngay} onXemLich={onXemLich} />
          ))}
        </section>
      ))}
    </div>
  )
}
