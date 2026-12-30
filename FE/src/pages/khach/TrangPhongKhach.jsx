import ZipVanBanKhach from './ZipVanBanKhach.jsx'
import DieuHuongKhach from './DieuHuongKhach.jsx'
import { useState, useEffect } from 'react'
import { phongKhach, dangCho, thoiLuong } from '../../api/phongKhach.js'
import { dinhDangNgayGio as gio } from '../../utils/thoiGianCuocHop.js'
import TepHoSo from '../../components/TepHoSo.jsx'

const nut =
  'rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50'
const phu =
  'rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold disabled:opacity-50'
const ten = {
  SAP_HOP: 'Trước cuộc họp',
  DANG_HOP: 'Đang diễn ra',
  KET_THUC: 'Đã kết thúc',
  DA_HUY: 'Đã hủy',
}
const nhan = {
  CO_MAT: 'Đã xác nhận có mặt',
  VANG_MAT: 'Đã ghi nhận vắng mặt',
  CHUA_DIEM_DANH: 'Chưa điểm danh',
}

export default function PhongKhach({ ma, phien, moi, thoat }) {
  const [p, setP] = useState(null)
  const [tab, setTab] = useState('Nội dung')
  const [loi, setLoi] = useState('')
  const [loiTai, setLoiTai] = useState('')
  const [ban, setBan] = useState(false)
  const [text, setText] = useState('')
  const [lan, setLan] = useState(0)
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const c = new AbortController()
    phongKhach({ ma, signal: c.signal })
      .then((x) => {
        if (!c.signal.aborted) {
          setP(x)
          setLoiTai('')
        }
      })
      .catch((e) => {
        if (!c.signal.aborted) {
          setP(null)
          setLoiTai(e.message)
        }
      })
    return () => c.abort()
  }, [ma, phien, lan])
  const live = p?.giaiDoan === 'DANG_HOP'
  const xong = p?.giaiDoan === 'KET_THUC'
  useEffect(() => {
    if (!live) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [live])
  async function gui(action) {
    if (ban) return
    setBan(true)
    setLoi('')
    try {
      await phongKhach({
        ma,
        duLieu: { ma: action, noiDung: action === 'Y_KIEN' ? text.trim() : undefined },
      })
      if (action === 'Y_KIEN') setText('')
    } catch (e) {
      setLoi(e.message)
    } finally {
      setBan(false)
      setLan((n) => n + 1)
    }
  }
  if (loiTai)
    return (
      <p role="alert">
        {loiTai}{' '}
        <button className={phu} onClick={() => setLan((n) => n + 1)}>
          Thử lại
        </button>
      </p>
    )
  if (!p) return <p role="status">Đang cập nhật trạng thái tham dự…</p>
  if (moi.trangThaiMoi !== 'DONG_Y' || p.giaiDoan === 'DA_HUY')
    return <p role="status">{ten[p.giaiDoan]}</p>
  const cho = dangCho(p.diemDanh) && p.choDiemDanh
  const xin = dangCho(p.phatBieu)
  const noi = p.phatBieu === 'MOI_NOI'
  const tabs = [
    'Nội dung',
    'Tài liệu',
    ...(p.choGopY || p.yKien.length ? ['Ý kiến'] : []),
    'Thông báo',
  ]
  const muc = tabs.includes(tab) ? tab : 'Nội dung'
  return (
    <section className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-emerald-950 px-5 py-4 text-white">
        <div>
          <h2 role="status" className="flex items-center gap-2 text-lg font-semibold">
            <span
              className={'size-2.5 rounded-full ' + (live ? 'bg-emerald-300' : 'bg-amber-200')}
            />
            {ten[p.giaiDoan]}
          </h2>
          {p.batDau && (
            <p className="mt-1 text-sm text-emerald-100">
              {gio(p.batDau)}
              {p.ketThuc ? ' – ' + gio(p.ketThuc) : ''}
            </p>
          )}
        </div>
        {p.batDau && (
          <span className="text-2xl font-semibold tabular-nums">
            {thoiLuong(p.batDau, p.ketThuc, now)}
          </span>
        )}
        {live && moi.duongDanHop && (
          <a
            href={moi.duongDanHop}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl bg-white px-4 py-3 font-semibold text-emerald-950"
          >
            Mở phòng trực tuyến ↗
          </a>
        )}
        {live && (
          <button className="text-sm underline" onClick={thoat}>
            Rời giao diện phòng
          </button>
        )}
      </div>
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="font-semibold">
            {cho
              ? 'Chờ thư ký xác nhận có mặt'
              : p.choDiemDanh && p.diemDanh === 'TU_CHOI'
                ? 'Thư ký chưa xác nhận. Hãy liên hệ thư ký hoặc gửi lại.'
                : nhan[p.thamDu] || 'Chưa điểm danh'}
            {p.lucDiemDanh && !cho && ' · ' + gio(p.lucDiemDanh)}
          </p>
          {p.choDiemDanh && !cho && (
            <button disabled={ban} className={nut} onClick={() => gui('DIEM_DANH')}>
              Tôi đã có mặt
            </button>
          )}
        </div>
        {loi && (
          <p className="text-red-800" role="alert">
            {loi}
          </p>
        )}
        {p.choDiemDanh && <p className="text-sm text-slate-600">
          Khách có thể gửi yêu cầu trước giờ họp. Chỉ tính có mặt khi thư ký xác nhận.
        </p>}
        {live && p.choGopY && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl bg-emerald-50 p-3">
            <strong role="status" className="text-sm text-emerald-950">
              {noi
                ? 'Chủ trì mời bạn phát biểu'
                : xin
                  ? 'Đã đăng ký, đang chờ chủ trì'
                  : p.phatBieu === 'DE_SAU'
                    ? 'Chủ trì đề nghị phát biểu sau'
                    : p.phatBieu === 'XONG'
                      ? 'Đã kết thúc lượt phát biểu'
                      : 'Trao đổi với chủ trì'}
            </strong>
            <button
              className={phu}
              disabled={ban}
              onClick={() => gui(noi || xin ? 'RUT' : 'PHAT_BIEU')}
            >
              {noi ? 'Kết thúc lượt' : xin ? 'Rút đăng ký' : 'Đăng ký phát biểu'}
            </button>
            <button className={nut} onClick={() => setTab('Ý kiến')}>
              Gửi ý kiến
            </button>
          </div>
        )}
        {live && !p.choGopY && (
          <p className="text-sm text-slate-600">
            {moi.loaiKhach === 'DU_THINH'
              ? 'Bạn đang dự thính.'
              : 'Sau khi thư ký xác nhận có mặt, bạn có thể đăng ký phát biểu và gửi ý kiến.'}
          </p>
        )}
        {xong && (
          <div className="space-y-2 rounded-xl bg-slate-50 p-4">
            <h3 className="font-bold">Văn bản sau họp</h3>
            {Object.entries(p.canhBao ?? {}).map(([ma, tin]) => (
              <p key={ma} role="status" className="rounded-lg bg-amber-100 p-3 text-sm text-amber-950">{tin}</p>
            ))}
            <ZipVanBanKhach ma={ma} pdf={p.pdf} />
            {!Object.keys(p.pdf).length && (
              <p className="text-sm">Chưa có văn bản chính thức được chia sẻ với bạn.</p>
            )}
            {Object.entries(p.pdf).map(([loai, v]) => (
              <TepHoSo
                key={loai + v}
                maMoi={ma}
                duongDan={'/api/loi-moi-khach/pdf/' + loai + '/' + v}
                ten={(loai === 'bien-ban' ? 'Biên bản' : 'Kết luận') + ' - bản ' + v + '.pdf'}
                dinhDang="pdf"
              />
            ))}
          </div>
        )}
        {(live || xong) && (
          <>
            <DieuHuongKhach tabs={tabs} muc={muc} nut={nut} phu={phu} setTab={setTab} moi={moi} />
            {muc === 'Nội dung' && (
              <div className="space-y-2 whitespace-pre-wrap break-words">
                <p>
                  <strong>Chủ trì</strong> · {moi.chuTri || 'Chưa cập nhật'}
                </p>
                <p>{moi.diaDiem}</p>
                <p>{moi.mucTieu}</p>
                <p>{moi.noiDung || 'Chưa có nội dung công bố.'}</p>
              </div>
            )}
            {muc === 'Tài liệu' && (
              <div className="space-y-3">
                {!(moi.taiLieu?.length || moi.thuMoi?.tenTep) && (
                  <p>Chưa có tài liệu được chia sẻ.</p>
                )}
                {moi.thuMoi?.tenTep && (
                  <TepHoSo
                    maMoi={ma}
                    ten={moi.thuMoi.tenTep}
                    dinhDang={moi.thuMoi.kieuTep === 'application/pdf' ? 'pdf' : undefined}
                    duongDan="/api/loi-moi-khach/giay-moi"
                  />
                )}
                {moi.taiLieu?.map((t) => (
                  <TepHoSo
                    key={t.taiLieuId}
                    maMoi={ma}
                    ten={t.tenFileGoc || t.tenTaiLieu}
                    dinhDang={t.dinhDang}
                    duongDan={'/api/loi-moi-khach/tai-lieu/' + t.taiLieuId}
                  />
                ))}
              </div>
            )}
            {muc === 'Ý kiến' && (
              <div className="space-y-3">
                <p className="text-sm text-slate-600">
                  Chỉ chủ trì, thư ký tổ chức và bạn xem được ý kiến này.
                </p>
                {p.choGopY && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      void gui('Y_KIEN')
                    }}
                  >
                    <textarea
                      className="w-full rounded-xl border border-slate-300 p-3"
                      aria-label="Ý kiến gửi chủ trì và thư ký"
                      rows={3}
                      maxLength={1000}
                      value={text}
                      disabled={ban}
                      onChange={(e) => setText(e.target.value)}
                    />
                    <button disabled={ban || !text.trim()} className={nut}>
                      Gửi ý kiến
                    </button>
                  </form>
                )}
                {p.yKien.map((y) => (
                  <div key={y.luc} className="rounded-lg bg-slate-50 p-3">
                    <small>{gio(y.luc)}</small>
                    <p className="whitespace-pre-wrap break-words">{y.noiDung}</p>
                  </div>
                ))}
              </div>
            )}
            {muc === 'Thông báo' && (
              <div className="space-y-3">
                {moi.lichSu?.map((y) => (
                  <p key={y.capNhatId}>
                    {gio(y.ngayCapNhat)} · {y.noiDung}
                  </p>
                ))}
                {!moi.lichSu?.length && 'Chưa có cập nhật.'}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
