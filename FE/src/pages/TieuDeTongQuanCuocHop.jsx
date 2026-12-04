export default function TieuDeTongQuanCuocHop({ coDeXuat, coLichHop, thuKyMacDinh, onMoMuc }) {
  const tacVuChinh = coDeXuat
    ? ['de-xuat-cua-toi', 'Mở đề xuất của tôi']
    : coLichHop ? ['lich-hop', 'Mở lịch họp'] : null

  return (
    <section className="em-dashboard-hero">
      <div className="em-dashboard-hero-content">
        <h1>Tổng quan cuộc họp</h1>
        {thuKyMacDinh !== undefined && <p className="em-dashboard-secretary">Thư ký mặc định · {thuKyMacDinh || 'Chưa được phân công'}</p>}
        {tacVuChinh && (
          <button type="button" className="em-dashboard-hero-action" onClick={() => onMoMuc(tacVuChinh[0])}>
            {tacVuChinh[1]}
          </button>
        )}
      </div>
    </section>
  )
}
