import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import CheckCircle2 from 'lucide-react/dist/esm/icons/check-circle-2.mjs'
import FileText from 'lucide-react/dist/esm/icons/file-text.mjs'
import Users from 'lucide-react/dist/esm/icons/users.mjs'
import Vote from 'lucide-react/dist/esm/icons/vote.mjs'

export default function TieuDeTongQuanCuocHop({ coDeXuat, coLichHop, thuKyMacDinh, onMoMuc }) {
  const tacVuChinh = coDeXuat
    ? ['de-xuat-cua-toi', 'Mở đề xuất của tôi']
    : coLichHop ? ['lich-hop', 'Mở lịch họp'] : null

  return (
    <section className="em-dashboard-hero">
      <div className="em-dashboard-hero-content">
        <h1>Không gian điều hành cuộc họp</h1>
        <p>Theo dõi hồ sơ từ đề xuất, phê duyệt đến tổ chức và phát hành văn bản.</p>
        {thuKyMacDinh !== undefined && <p className="em-dashboard-secretary">Thư ký mặc định · {thuKyMacDinh || 'Chưa được phân công'}</p>}
        {tacVuChinh && (
          <button type="button" className="em-dashboard-hero-action" onClick={() => onMoMuc(tacVuChinh[0])}>
            {tacVuChinh[1]}
          </button>
        )}
      </div>
      <div className="em-dashboard-hero-art" aria-hidden="true">
        <div className="em-dashboard-orbit">
          <span className="em-dashboard-orbit-center"><CalendarDays size={35} /></span>
          <span className="em-dashboard-orbit-node"><FileText size={17} /></span>
          <span className="em-dashboard-orbit-node"><CheckCircle2 size={17} /></span>
          <span className="em-dashboard-orbit-node"><Users size={17} /></span>
          <span className="em-dashboard-orbit-node"><Vote size={17} /></span>
        </div>
      </div>
    </section>
  )
}
