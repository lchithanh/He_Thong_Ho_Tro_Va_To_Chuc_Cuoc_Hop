import { useEffect, useRef, useState } from 'react'
import '../../style/VanBanWorkspace.css'
import ChiaKhungVanBan from './ChiaKhungVanBan.jsx'

export default function KhongGianVanBan({
  children,
  banXem,
  coCheDo = false,
  tenLoai = 'Biên bản',
  trangThai,
  mucNguon = [],
  cheDoDoc = false,
  chiDoc = false,
  anDieuHuong = false,
}) {
  const [boCuc, setBoCuc] = useState(() =>
    chiDoc
      ? 'xem'
      : typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
        ? 'soan'
        : 'song-song',
  )
  const [muc, setMuc] = useState('noi-dung')
  const [diDen, setDiDen] = useState(null)
  const [toanManHinh, setToanManHinh] = useState(false)
  const [loiMoRong, setLoiMoRong] = useState('')
  const khung = useRef(null)

  useEffect(() => {
    if (!diDen) return
    // Ưu tiên form/nội dung thực thay vì vỏ bọc trùng data-vb-muc.
    const els = khung.current?.querySelectorAll('[data-vb-muc="' + diDen + '"]')
    const el = els?.length ? els[els.length - 1] : null
    if (el) {
      if (el.tagName === 'DETAILS') el.open = true
      for (let cha = el.parentElement; cha && cha !== khung.current; cha = cha.parentElement) {
        if (cha.tagName === 'DETAILS') cha.open = true
      }
      el.scrollIntoView({ block: 'start', behavior: 'instant' })
      setLoiMoRong('')
    } else
      setLoiMoRong(
        'Mục này hiện chưa có dữ liệu hoặc chưa mở được trong trạng thái văn bản hiện tại.',
      )
    setDiDen(null)
  }, [diDen, boCuc])

  useEffect(() => {
    const dongBo = () =>
      setToanManHinh(document.fullscreenElement === khung.current && !!khung.current)
    document.addEventListener('fullscreenchange', dongBo)
    return () => document.removeEventListener('fullscreenchange', dongBo)
  }, [])

  async function doiToanManHinh() {
    setLoiMoRong('')
    try {
      if (document.fullscreenElement === khung.current) await document.exitFullscreen()
      else if (khung.current?.requestFullscreen) await khung.current.requestFullscreen()
    } catch {
      setLoiMoRong('Không thể mở toàn màn hình. Bạn vẫn có thể dùng Soạn rộng hoặc Đọc rộng.')
    }
  }

  function moMuc(id) {
    setMuc(id)
    const manHinhNho =
      typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
    // Đối chiếu có thể nằm trong cột đọc hoặc cột soạn tùy loại văn bản.
    const oDoiChieu = khung.current?.querySelector('[data-vb-muc="doi-chieu"]')
    const namTrongBanXem =
      id === 'xem-truoc' || (id === 'doi-chieu' && !!oDoiChieu?.closest('.em-drafting-preview'))
    if (namTrongBanXem) {
      if (boCuc === 'soan') setBoCuc(manHinhNho ? 'xem' : 'song-song')
    } else if (boCuc === 'xem') setBoCuc(manHinhNho ? 'soan' : 'song-song')
    setDiDen(id)
  }

  if (!coCheDo)
    return (
      <div className="khung-khong-gian-van-ban">
        <ChiaKhungVanBan
          className={banXem ? 'khong-gian-van-ban' : ''}
          haiCot={Boolean(banXem)}
          tyLeMacDinh={48}
          khoaLuu="tep-dinh-kem"
        >
          <div className="min-w-0 space-y-4">{children}</div>
          {banXem}
        </ChiaKhungVanBan>
      </div>
    )

  const cacMuc = [
    ['noi-dung', cheDoDoc ? 'Thông tin và xử lý' : 'Nội dung văn bản'],
    ...mucNguon,
    ...(banXem ? [['xem-truoc', 'Xem trước văn bản']] : []),
  ]
  return (
    <div
      ref={khung}
      className={'em-document-workspace em-drafting' + (cheDoDoc ? ' em-review-workspace' : '')}
    >
      <header className="em-workspace-toolbar">
        <div className="min-w-0">
          <strong>{tenLoai} cuộc họp</strong>
          <p>
            <span className="em-document-status">{trangThai || 'Soạn thảo'}</span>
            {cheDoDoc
              ? ' · Kiểm tra văn bản trước khi quyết định'
              : ' · Nội dung, đối chiếu nguồn và trình duyệt'}
          </p>
        </div>
        <div className="em-workspace-toolbar-actions">
          {banXem && (
            <div
              className="em-view-switch"
              role="group"
              aria-label={'Bố cục ' + tenLoai.toLowerCase()}
            >
              {[
                ['song-song', 'Hai cột'],
                ['soan', cheDoDoc ? 'Xử lý rộng' : 'Soạn rộng'],
                ['xem', 'Đọc rộng'],
              ].map(([id, ten]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={boCuc === id}
                  onClick={() => setBoCuc(id)}
                >
                  {ten}
                </button>
              ))}
            </div>
          )}
          {document.fullscreenEnabled && (
            <button
              type="button"
              className="em-fullscreen-button"
              aria-pressed={toanManHinh}
              onClick={doiToanManHinh}
            >
              {toanManHinh ? 'Thoát toàn màn hình (Esc)' : '⛶ Toàn màn hình'}
            </button>
          )}
        </div>
        {loiMoRong && (
          <p role="status" className="basis-full">
            {loiMoRong}
          </p>
        )}
      </header>
      <div className="em-drafting-layout">
        {!anDieuHuong && (
          <nav aria-label={'Nguồn và công cụ ' + tenLoai.toLowerCase()} className="em-drafting-nav">
            {cacMuc.map(([id, ten]) => (
              <button key={id} type="button" aria-pressed={muc === id} onClick={() => moMuc(id)}>
                {ten}
              </button>
            ))}
          </nav>
        )}
        <ChiaKhungVanBan
          className={'em-document-workspace-grid em-workspace-' + (banXem ? boCuc : 'soan')}
          haiCot={Boolean(banXem) && boCuc === 'song-song'}
          daoCot={cheDoDoc}
          tyLeMacDinh={cheDoDoc ? 64 : 62}
          khoaLuu={tenLoai + (cheDoDoc ? '-duyet' : '-soan')}
        >
          <div
            className="em-drafting-pane min-w-0 space-y-3"
            hidden={Boolean(banXem) && boCuc === 'xem'}
          >
            <div data-vb-muc="noi-dung">{children}</div>
          </div>
          {banXem && (
            <div
              className="em-drafting-preview min-w-0"
              data-vb-muc="xem-truoc"
              hidden={boCuc === 'soan'}
            >
              {banXem}
            </div>
          )}
        </ChiaKhungVanBan>
      </div>
    </div>
  )
}
