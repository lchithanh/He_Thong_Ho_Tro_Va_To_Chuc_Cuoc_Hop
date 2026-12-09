import { useState } from 'react'
import '../../style/VanBanWorkspace.css'

export default function KhongGianVanBan({ children, banXem, coCheDo = false }) {
  const [boCuc,setBoCuc] = useState('song-song')
  if (!coCheDo) return (
    <div className="khung-khong-gian-van-ban">
      <div className={banXem ? 'khong-gian-van-ban' : undefined}>
        <div className="min-w-0 space-y-4">{children}</div>
        {banXem}
      </div>
    </div>
  )
  return <div className="em-document-workspace">
    {banXem && <div className="em-workspace-toolbar">
      <div><strong>Không gian biên bản</strong><p>Soạn thảo và xem trước A4 theo cách làm việc của bạn.</p></div>
      <div className="em-view-switch" role="group" aria-label="Bố cục biên bản">
        {[['song-song','Hai cột'],['soan','Soạn thảo rộng'],['xem','Xem A4 rộng']].map(([id,ten])=>
          <button key={id} type="button" aria-pressed={boCuc===id} onClick={()=>setBoCuc(id)}>{ten}</button>)}
      </div>
    </div>}
    <div className={'em-document-workspace-grid em-workspace-' + (banXem ? boCuc : 'soan')}>
      <div className="min-w-0 space-y-4" hidden={Boolean(banXem) && boCuc==='xem'}>{children}</div>
      {banXem && <div className="min-w-0" hidden={boCuc==='soan'}>{banXem}</div>}
    </div>
  </div>
}
