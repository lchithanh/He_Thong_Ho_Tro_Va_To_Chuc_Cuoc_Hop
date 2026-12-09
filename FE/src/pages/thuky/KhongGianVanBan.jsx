import { useEffect, useRef, useState } from 'react'
import '../../style/VanBanWorkspace.css'

export default function KhongGianVanBan({ children, banXem, coCheDo = false, tenLoai = 'Biên bản', trangThai, mucNguon = [] }) {
  const [boCuc, setBoCuc] = useState('song-song')
  const [muc, setMuc] = useState('noi-dung')
  const [diDen, setDiDen] = useState(null)
  const khung = useRef(null)

  useEffect(() => {
    if (!diDen) return
    const el = khung.current?.querySelector('[data-vb-muc="' + diDen + '"]')
    if (el) {
      if (el.tagName === 'DETAILS') el.open = true
      el.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }
    setDiDen(null)
  }, [diDen, boCuc])

  function moMuc(id) {
    setMuc(id)
    if (id === 'xem-truoc' || id === 'doi-chieu') {
      if (boCuc === 'soan') setBoCuc('song-song')
    } else if (boCuc === 'xem') setBoCuc('song-song')
    setDiDen(id)
  }

  if (!coCheDo) return (
    <div className="khung-khong-gian-van-ban">
      <div className={banXem ? 'khong-gian-van-ban' : undefined}>
        <div className="min-w-0 space-y-4">{children}</div>
        {banXem}
      </div>
    </div>
  )

  const cacMuc = [['noi-dung', 'Nội dung văn bản'], ...mucNguon, ...(banXem ? [['xem-truoc', 'Xem trước văn bản']] : [])]
  return <div ref={khung} className="em-document-workspace em-drafting">
    <header className="em-workspace-toolbar">
      <div className="min-w-0"><strong>{tenLoai} cuộc họp</strong>
        <p>{trangThai || 'Soạn thảo'} · Nguồn dữ liệu và nội dung được đối chiếu trước khi trình.</p>
      </div>
      {banXem && <div className="em-view-switch" role="group" aria-label={'Bố cục ' + tenLoai.toLowerCase()}>
        {[['song-song','Hai cột'],['soan','Soạn rộng'],['xem','Đọc rộng']].map(([id,ten])=>
          <button key={id} type="button" aria-pressed={boCuc===id} onClick={()=>setBoCuc(id)}>{ten}</button>)}
      </div>}
    </header>
    <div className="em-drafting-layout">
      <nav aria-label={'Nguồn và công cụ ' + tenLoai.toLowerCase()} className="em-drafting-nav">
        <p>KHÔNG GIAN LÀM VIỆC</p>
        {cacMuc.map(([id, ten])=><button key={id} type="button" aria-pressed={muc===id} onClick={()=>moMuc(id)}>{ten}</button>)}
      </nav>
      <div className={'em-document-workspace-grid em-workspace-' + (banXem ? boCuc : 'soan')}>
        <div className="em-drafting-pane min-w-0 space-y-3" hidden={Boolean(banXem) && boCuc==='xem'}>{children}</div>
        {banXem && <div className="em-drafting-preview min-w-0" data-vb-muc="xem-truoc" hidden={boCuc==='soan'}>{banXem}</div>}
      </div>
    </div>
  </div>
}
