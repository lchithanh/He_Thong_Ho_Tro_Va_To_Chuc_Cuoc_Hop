import PhongKhach from './TrangPhongKhach.jsx'
import { useEffect, useState } from 'react'
import TepHoSo from '../../components/TepHoSo.jsx'
import { phanHoiLoiMoiKhach, xemLoiMoiKhach } from '../../api/nghiepVuCuocHopApi.js'

const NUT =
  'rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold disabled:opacity-60'
const KHUNG = 'space-y-4 rounded-xl border border-slate-200 bg-white p-5'
const DINH_DANG = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  dateStyle: 'short',
  timeStyle: 'short',
})
const TUONG_DOI = new Intl.RelativeTimeFormat('vi-VN')

function mocGio(giaTri) {
  return new Date(giaTri + '+07:00')
}

function thoiGian(giaTri) {
  return giaTri ? DINH_DANG.format(mocGio(giaTri)) : null
}

function tuLucCapNhat(giaTri, bayGio) {
  const phut = Math.max(0, Math.floor((bayGio - mocGio(giaTri)) / 60000))
  if (phut < 1) return 'Vừa cập nhật'
  if (phut < 60) return TUONG_DOI.format(-phut, 'minute')
  if (phut < 1440) return TUONG_DOI.format(-Math.floor(phut / 60), 'hour')
  return TUONG_DOI.format(-Math.floor(phut / 1440), 'day')
}

export default function LoiMoiKhachNgoai({ ma, phien, coTheMoi, giaiDoan, thoat }) {
  const [loiMoi, setLoiMoi] = useState(null)
  const [loi, setLoi] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const [lanTai, setLanTai] = useState(0)
  const [bayGio, setBayGio] = useState(Date.now)
  const [nhan, setNhan] = useState(null)

  useEffect(() => {
    if (dangGui) return
    const controller = new AbortController()
    xemLoiMoiKhach(ma, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setLoiMoi(duLieu)
        setLoi('')
        setBayGio(Date.now())
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        if ([401, 403, 404].includes(error.status)) setLoiMoi(null)
        setLoi(error.message)
      })
    return () => controller.abort()
  }, [ma, lanTai, phien, dangGui])

  async function phanHoi(thamDu, lichHopId) {
    setDangGui(true)
    setLoi('')
    try {
      setLoiMoi(
        await phanHoiLoiMoiKhach(
          ma,
          thamDu,
          lichHopId,
          nhan ?? loiMoi.nhanDoiLich,
          loiMoi.trangThaiMoi,
        ),
      )
    } catch (error) {
      if (error.status === 409) setLanTai((n) => n + 1)
      setLoi(error.message)
    } finally {
      setDangGui(false)
    }
  }

  const lichSu = loiMoi?.lichSu ?? []
  const moiNhat = lichSu[0]
  const trangThaiLich = {
    CHO_DOI_LICH: 'Đang chờ xác nhận lịch mới',
    DA_HUY: 'Lịch đã hủy hoặc chưa có giờ họp được xác nhận',
    DA_XAC_NHAN: 'Lịch họp đã xác nhận',
  }[loiMoi?.trangThaiLich]

  return (
    <main
      translate="no"
      lang="vi"
      className="em-guest min-h-[var(--chieu-cao-khong-gian)] bg-[var(--em-bg)] text-slate-950"
    >
      <article className="mx-auto max-w-7xl space-y-4 px-4 py-5 sm:px-6">
        <header className="em-panel space-y-2 rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-600">
            Thư mời tham dự cuộc họp{loiMoi?.maCuocHop && ` · ${loiMoi.maCuocHop}`}
          </p>
          <h1 className="break-words text-2xl font-bold sm:text-3xl">
            {loiMoi?.tieuDe || 'Lời mời họp'}
          </h1>
          {loiMoi && (
            <p>
              Khách mời · <strong>{loiMoi.hoTen}</strong>
            </p>
          )}
        </header>
        {loi && (
          <p role="alert" className="rounded-lg bg-white p-4 text-red-800">
            {loi}
          </p>
        )}
        {!loiMoi && !loi && <p role="status">Đang tải hồ sơ cuộc họp…</p>}
        {loiMoi && (
          <>
            <PhongKhach ma={ma} phien={phien + lanTai} moi={loiMoi} thoat={thoat} />
            {!(loiMoi.trangThaiMoi === 'DONG_Y' && ['DANG_HOP', 'KET_THUC'].includes(giaiDoan)) && (
              <div className="em-guest-grid">
                <section className={KHUNG + ' em-guest-schedule'}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-bold">Lịch và địa điểm</h2>
                      <p
                        role="status"
                        className={
                          loiMoi.trangThaiLich === 'DA_XAC_NHAN'
                            ? 'text-emerald-800'
                            : 'text-amber-900'
                        }
                      >
                        {trangThaiLich}
                      </p>
                    </div>
                    <button
                      className={NUT}
                      type="button"
                      onClick={() => setLanTai((lan) => lan + 1)}
                    >
                      Tải cập nhật
                    </button>
                  </div>
                  <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      ['Bắt đầu (giờ Việt Nam)', thoiGian(loiMoi.batDau)],
                      ['Giờ bắt đầu đề xuất', thoiGian(loiMoi.batDauDeXuat)],
                      ['Kết thúc (giờ Việt Nam)', thoiGian(loiMoi.ketThuc)],
                      ['Giờ kết thúc đề xuất', thoiGian(loiMoi.ketThucDeXuat)],
                      ['Hạn phản hồi dời lịch', thoiGian(loiMoi.hanPhanHoiDoiLich)],
                      ['Địa điểm', loiMoi.diaDiem],
                      [
                        'Hình thức',
                        { TRUC_TIEP: 'Trực tiếp', TRUC_TUYEN: 'Trực tuyến' }[loiMoi.loaiHinh],
                      ],
                      ['Chủ trì', loiMoi.chuTri],
                    ]
                      .filter(([, giaTri]) => giaTri)
                      .map(([nhan, giaTri]) => (
                        <div
                          key={nhan}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                        >
                          <dt className="text-xs text-slate-600">{nhan}</dt>
                          <dd className="font-semibold">{giaTri}</dd>
                        </div>
                      ))}
                  </dl>
                  {loiMoi.duongDanHop && (
                    <a
                      href={loiMoi.duongDanHop}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-emerald-800 underline"
                    >
                      Mở phòng họp trực tuyến
                    </a>
                  )}
                  {loiMoi.lyDoDoiLich && (
                    <p className="whitespace-pre-wrap text-sm">
                      Lý do dời lịch · {loiMoi.lyDoDoiLich}
                    </p>
                  )}
                  {!coTheMoi && loiMoi.duocPhanHoiLichMoi && (
                    <div className="space-y-2 rounded-lg bg-blue-50 p-3">
                      <p role="status">
                        {loiMoi.dongYLichMoi == null
                          ? 'Bạn có thể tham dự theo lịch mới không?'
                          : loiMoi.dongYLichMoi
                            ? 'Bạn đã đồng ý lịch mới.'
                            : 'Bạn không đồng ý lịch mới.'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className={NUT + ' bg-emerald-800 text-white'}
                          disabled={dangGui || loiMoi.dongYLichMoi === true}
                          onClick={() => phanHoi(true, loiMoi.lichDoiId)}
                        >
                          Đồng ý lịch mới
                        </button>
                        <button
                          type="button"
                          className={NUT}
                          disabled={dangGui || loiMoi.dongYLichMoi === false}
                          onClick={() => phanHoi(false, loiMoi.lichDoiId)}
                        >
                          Không đồng ý
                        </button>
                      </div>
                    </div>
                  )}
                  {loiMoi.duocPhanHoi && (
                    <label className="flex gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={nhan ?? loiMoi.nhanDoiLich}
                        onChange={(e) => setNhan(e.target.checked)}
                      />
                      Nếu từ chối, báo tôi khi có đề xuất dời lịch
                    </label>
                  )}
                  {loiMoi.duocPhanHoi && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        className={NUT + ' bg-emerald-800 text-white'}
                        type="button"
                        disabled={dangGui || loiMoi.trangThaiMoi === 'DONG_Y'}
                        onClick={() => phanHoi(true)}
                      >
                        Xác nhận tham dự
                      </button>
                      <button
                        className={NUT}
                        type="button"
                        disabled={dangGui}
                        onClick={() => phanHoi(false)}
                      >
                        {loiMoi.trangThaiMoi === 'TU_CHOI'
                          ? 'Lưu tùy chọn từ chối'
                          : 'Từ chối tham dự'}
                      </button>
                    </div>
                  )}
                  {!loiMoi.lichDoiId && loiMoi.trangThaiMoi === 'DONG_Y' && (
                    <p role="status">Bạn đã xác nhận tham dự.</p>
                  )}
                  {!loiMoi.lichDoiId && loiMoi.trangThaiMoi === 'TU_CHOI' && (
                    <p role="status">Bạn đã từ chối tham dự.</p>
                  )}
                </section>
                <div className="em-guest-letter space-y-4">
                  {(loiMoi.mucTieu || loiMoi.noiDung) && (
                    <section className={KHUNG}>
                      <h2 className="font-bold">Nội dung cuộc họp</h2>
                      {loiMoi.mucTieu && (
                        <div>
                          <h3 className="font-semibold">Mục tiêu</h3>
                          <p className="whitespace-pre-wrap break-words">{loiMoi.mucTieu}</p>
                        </div>
                      )}
                      {loiMoi.noiDung && (
                        <p className="whitespace-pre-wrap break-words">{loiMoi.noiDung}</p>
                      )}
                    </section>
                  )}
                  <section className={KHUNG}>
                    <h2 className="font-bold">Thư mời và tài liệu</h2>
                    {loiMoi.thuMoi && (
                      <div className="space-y-2">
                        <h3 className="font-semibold">{loiMoi.thuMoi.tieuDe}</h3>
                        <p className="whitespace-pre-wrap break-words">{loiMoi.thuMoi.noiDung}</p>
                        {loiMoi.thuMoi.tenTep && (
                          <TepHoSo
                            key={`giay-moi-${moiNhat?.capNhatId}`}
                            maMoi={ma}
                            ten={loiMoi.thuMoi.tenTep}
                            dinhDang={
                              loiMoi.thuMoi.kieuTep === 'application/pdf' ? 'pdf' : undefined
                            }
                            duongDan="/api/loi-moi-khach/giay-moi"
                          />
                        )}
                      </div>
                    )}
                    {(loiMoi.taiLieu ?? []).map((tep) => (
                      <div key={tep.taiLieuId} className="space-y-2 border-t border-slate-100 pt-3">
                        <p className="text-xs text-slate-600">{tep.nhom}</p>
                        <p className="break-words font-semibold">{tep.tenTaiLieu}</p>
                        <TepHoSo
                          maMoi={ma}
                          ten={tep.tenFileGoc || tep.tenTaiLieu}
                          dinhDang={tep.dinhDang}
                          duongDan={`/api/loi-moi-khach/tai-lieu/${tep.taiLieuId}`}
                        />
                      </div>
                    ))}
                    {!loiMoi.thuMoi && !loiMoi.taiLieu?.length && <p>Chưa có tệp được chia sẻ.</p>}
                  </section>
                </div>
                <aside className={KHUNG}>
                  <h2 className="font-bold">Lịch sử cập nhật</h2>
                  {moiNhat && (
                    <p className="text-sm text-slate-600">
                      {tuLucCapNhat(moiNhat.ngayCapNhat, bayGio)}
                    </p>
                  )}
                  {lichSu.length > 0 ? (
                    <ul className="space-y-3 border-l border-slate-200 pl-4">
                      {lichSu.map((muc) => (
                        <li key={muc.capNhatId}>
                          <p className="font-medium">{muc.noiDung}</p>
                          <p className="text-sm text-slate-600">{thoiGian(muc.ngayCapNhat)}</p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>Chưa có cập nhật được ghi lại.</p>
                  )}
                </aside>
              </div>
            )}
          </>
        )}
      </article>
    </main>
  )
}
