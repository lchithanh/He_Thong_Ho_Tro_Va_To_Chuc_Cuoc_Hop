import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { layNguoiNhan, capNhatPhanPhoi } from '../../api/phanPhoiHoSoApi.js'
import { VAN_BAN, phienBan, goiY, loiChon, tepChung } from './phanPhoi.js'
import ChonNguoiNhan from './ChonNguoiNhan.jsx'
import KiemTraPhanPhoi from './KiemTraPhanPhoi.jsx'
import QuyenDaCap from './QuyenDaCap.jsx'

export default function PhanPhoiHoSo({ hop, token, onDong, loai, nguoi }) {
  const dialog = useRef(null)
  const [mau, setMau] = useState(null)
  const [vanBan, setVanBan] = useState([])
  const [chon, setChon] = useState([])
  const [kiemTra, setKiemTra] = useState(false)
  const [xem, setXem] = useState(false)
  const [bao, setBao] = useState(true)
  const [email, setEmail] = useState(false)
  const [zip, setZip] = useState(false)
  const [kemLienKet, setKemLienKet] = useState(false)
  const [tin, setTin] = useState('')
  const [loi, setLoi] = useState('')
  const [dangGui, setDangGui] = useState(false)

  useEffect(() => {
    const d = dialog.current
    const c = new AbortController()
    d.showModal()
    layNguoiNhan(hop.id, token, c.signal)
      .then((data) => {
        if (c.signal.aborted) return
        const ds = Object.keys(VAN_BAN).filter((ma) => phienBan(data, ma))
        if (loai && !ds.includes(loai)) throw new Error('Văn bản đã thay đổi. Hãy mở lại hồ sơ.')
        const chonBan = loai ? [loai] : ds
        if (nguoi && !data.danhSach.some((n) => n.ma === nguoi)) {
          throw new Error('Danh sách người nhận đã thay đổi. Hãy mở lại bảng phân phối.')
        }
        setMau(data)
        setVanBan(chonBan)
        if (nguoi) {
          setChon([nguoi])
          return
        }
        const lanTruoc = hop.sauDieuChinh ? goiY(data, chonBan, true) : []
        if (lanTruoc.length)
          setTin('Đã chọn lại thành viên nhận bản trước. Hãy kiểm tra và chọn khách ngoài nếu cần.')
        setChon(lanTruoc.length ? lanTruoc : goiY(data, chonBan))
      })
      .catch((e) => {
        if (!c.signal.aborted) setLoi(e.message)
      })
    return () => {
      c.abort()
      d.close()
    }
  }, [hop.id, hop.sauDieuChinh, token, loai, nguoi])

  function doiVanBan(ds) {
    setVanBan(ds)
    setChon(nguoi ? [nguoi] : goiY(mau, ds))
    setZip(false)
  }

  const nhan = mau?.danhSach.filter((n) => chon.includes(n.ma)) ?? []
  const noiBo = nhan.filter((n) => !n.khach).length
  const thongBao = bao && noiBo > 0
  const coPdf = vanBan.length > 0 && vanBan.every((ma) => tepChung(nhan).includes(ma))
  const coLienKet = !!mau?.lienKet && !!mau?.congKhach
  const guiLienKet = email && kemLienKet && coLienKet
  const canhBao = loiChon(nhan, vanBan, email, zip) || (email && mau?.loiEmail)
  const nhanNut = thongBao || email ? 'Cấp quyền và thông báo' : 'Cấp quyền'

  async function luu(lenh) {
    if (dangGui) return
    setDangGui(true)
    setLoi('')
    setTin('')
    try {
      const kq = await capNhatPhanPhoi(hop.id, token, mau, lenh)
      const viec = lenh.thuHoi ? 'Đã thu hồi phân phối' : lenh.guiLai ? 'Đã xử lý gửi lại' : 'Đã cấp quyền'
      setTin(
        viec +
          ' cho ' +
          lenh.nguoiNhan.length +
          ' người. ' +
          (lenh.thuHoi ? '' : kq.soThongBao + ' thông báo · ' + kq.soEmail + ' email.'),
      )
      if (kq.guiLoi.length) setLoi('Gửi email lỗi cho ' + kq.guiLoi.join(', '))
      setKiemTra(false)
      setXem(true)
      setVanBan([lenh.vanBan[0]])
      setEmail(false)
      setZip(false)
      setKemLienKet(false)
      setChon([])
      setMau(await layNguoiNhan(hop.id, token))
    } catch (e) {
      setLoi(e.message)
    } finally {
      setDangGui(false)
    }
  }

  return createPortal(
    <dialog
      ref={dialog}
      aria-labelledby="tieu-de-phan-phoi"
      className="m-auto w-[94vw] max-w-6xl rounded-2xl bg-white text-sm text-slate-900 shadow-xl backdrop:bg-slate-900/40"
      onCancel={(e) => {
        e.preventDefault()
        if (!dangGui) onDong()
      }}
    >
      <div className="flex max-h-[92dvh] flex-col">
        <header className="bg-[#123d74] px-6 py-4 text-white">
          <h2 id="tieu-de-phan-phoi" className="text-lg font-bold">
            Phân phối hồ sơ
          </h2>
          <p className="truncate text-blue-100">{hop.tieuDe || 'Cuộc họp #' + hop.id}</p>
        </header>
        <div className="space-y-3 overflow-auto bg-slate-50 p-4">
          {!mau && !loi && <p>Đang tải người nhận…</p>}
          {tin && (
            <p role="status" className="rounded-lg bg-teal-50 p-3 text-teal-900">
              {tin}
            </p>
          )}
          {loi && (
            <p role="alert" className="text-red-700">
              {loi}
            </p>
          )}
          {kiemTra && (
            <KiemTraPhanPhoi
              mau={mau}
              vanBan={vanBan}
              nhan={nhan}
              thongBao={thongBao}
              email={email}
              zip={zip}
              guiLienKet={guiLienKet}
            />
          )}
          {mau && !kiemTra && (
            <fieldset disabled={dangGui} className="min-w-0 space-y-4 accent-teal-700">
              <div className="flex rounded-lg bg-slate-200 p-1">
                {[false, true].map((tab) => (
                  <button
                    type="button"
                    key={String(tab)}
                    aria-pressed={tab === xem}
                    className="flex-1 rounded-md py-2 font-semibold aria-pressed:bg-white aria-pressed:text-teal-800 aria-pressed:shadow-sm"
                    onClick={() => {
                      if (tab === xem) return
                      setXem(tab)
                      setTin('')
                      setLoi('')
                      doiVanBan([vanBan[0] || (mau.banBienBan ? 'bien-ban' : 'ket-luan')])
                    }}
                  >
                    {tab ? 'Đã cấp' : 'Cấp quyền'}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-4 rounded-xl border border-slate-200 bg-white p-4">
                {!xem && <strong>1. Văn bản</strong>}
                {Object.keys(VAN_BAN).map(
                  (ma) =>
                    phienBan(mau, ma) > 0 && (
                      <label key={ma}>
                        <input
                          type={xem ? 'radio' : 'checkbox'}
                          checked={vanBan.includes(ma)}
                          onChange={(e) =>
                            doiVanBan(
                              xem ? [ma] : e.target.checked ? [...vanBan, ma] : vanBan.filter((v) => v !== ma),
                            )
                          }
                        />{' '}
                        {VAN_BAN[ma]} v{phienBan(mau, ma)}
                      </label>
                    ),
                )}
              </div>
              {xem ? (
                <QuyenDaCap key={vanBan[0]} mau={mau} loai={vanBan[0]} luu={luu} dangGui={dangGui} />
              ) : (
                <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_310px]">
                  <div className="min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-4">
                    {vanBan.map(
                      (ma) =>
                        !mau.pdf.includes(ma) && (
                          <p key={ma} className="rounded-lg bg-amber-50 p-2 text-amber-900">
                            {VAN_BAN[ma]} v{phienBan(mau, ma)} mới có thể cấp nội bộ. Hãy tải lên PDF chính thức ở
                            mục Văn bản để cấp cho khách hoặc gửi kèm ZIP.
                          </p>
                        ),
                    )}
                    <p className="text-sm text-slate-600">
                      Thành viên và khách được chọn sẽ tải được ZIP gồm văn bản được cấp và bảng điểm danh (họ tên,
                      thành phần, trạng thái).
                    </p>
                    <ChonNguoiNhan
                      mau={mau}
                      vanBan={vanBan}
                      chon={chon}
                      doi={(ds) => {
                        setChon(ds)
                        setZip(false)
                      }}
                    />
                  </div>
                  <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
                    <strong className="text-base">3. Phiếu phân phối</strong>
                    <dl className="grid grid-cols-[1fr_auto] gap-2 border-y border-slate-200 py-3">
                      <dt>Văn bản</dt>
                      <dd>{vanBan.length}</dd>
                      <dt>Thành viên nội bộ</dt>
                      <dd>{noiBo}</dd>
                      <dt>Khách ngoài</dt>
                      <dd>{nhan.length - noiBo}</dd>
                    </dl>
                    <div className="grid gap-3">
                      <label>
                        <input
                          type="checkbox"
                          checked={thongBao}
                          disabled={!noiBo}
                          onChange={(e) => setBao(e.target.checked)}
                        />{' '}
                        Thông báo nội bộ
                      </label>
                      <label>
                        <input
                          type="checkbox"
                          checked={email}
                          disabled={!!mau.loiEmail}
                          onChange={(e) => {
                            setEmail(e.target.checked)
                            setZip(false)
                            setKemLienKet(false)
                          }}
                        />{' '}
                        Gửi email
                      </label>
                      {email && (
                        <label>
                          <input
                            type="checkbox"
                            checked={guiLienKet}
                            disabled={!coLienKet}
                            onChange={(e) => setKemLienKet(e.target.checked)}
                          />{' '}
                          Kèm liên kết truy cập
                        </label>
                      )}
                      {email && (
                        <label>
                          <input
                            type="checkbox"
                            checked={zip}
                            disabled={!coPdf}
                            onChange={(e) => setZip(e.target.checked)}
                          />{' '}
                          Kèm ZIP (văn bản + điểm danh)
                        </label>
                      )}
                    </div>
                    {mau.loiEmail && <p className="text-xs text-slate-600">{mau.loiEmail}</p>}
                    {email && !coLienKet && (
                      <p className="text-xs text-slate-600">
                        Chưa có URL công khai. Vẫn gửi được email và ZIP nếu có PDF chính thức.
                      </p>
                    )}
                    {email && !coPdf && <p>Đính kèm ZIP cần PDF chính thức cho mọi văn bản đã chọn.</p>}
                    {zip && <p className="text-amber-800">Không thể thu hồi tệp đã gửi qua email.</p>}
                    <p className="rounded-lg bg-slate-50 p-3">
                      {canhBao ||
                        'Cấp ' +
                          vanBan.length +
                          ' văn bản cho ' +
                          chon.length +
                          ' người' +
                          (thongBao ? ', gửi ' + noiBo * vanBan.length + ' thông báo' : '') +
                          (email
                            ? ', gửi ' +
                              chon.length +
                              ' email' +
                              (zip ? ' kèm ZIP' : '') +
                              (guiLienKet ? ' kèm liên kết' : '')
                            : '')}
                    </p>
                  </div>
                </div>
              )}
            </fieldset>
          )}
        </div>
        <footer className="flex flex-wrap items-center justify-end gap-4 border-t p-4">
          <button type="button" disabled={dangGui} onClick={onDong}>
            Đóng
          </button>
          {kiemTra && (
            <button type="button" disabled={dangGui} onClick={() => setKiemTra(false)}>
              Sửa lựa chọn
            </button>
          )}
          {mau && !xem && !kiemTra && (
            <button
              type="button"
              disabled={!!canhBao || dangGui}
              onClick={() => setKiemTra(true)}
              className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white disabled:opacity-50"
            >
              Kiểm tra phân phối ({chon.length})
            </button>
          )}
          {kiemTra && (
            <button
              type="button"
              disabled={!!canhBao || dangGui}
              className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white disabled:opacity-50"
              onClick={() =>
                luu({ nguoiNhan: chon, vanBan, thongBao, email, kemLienKet: guiLienKet, tep: zip ? vanBan : [] })
              }
            >
              {dangGui ? 'Đang lưu…' : nhanNut + ' (' + chon.length + ')'}
            </button>
          )}
        </footer>
      </div>
    </dialog>,
    document.body,
  )
}
