export default function TieuDeTongQuan({ nguoiDung, coDeXuat, coLichHop, thuKyMacDinh, onMoMuc }) {
  const tacVuChinh = coDeXuat
    ? ['de-xuat-cua-toi', 'Mở đề xuất của tôi']
    : coLichHop
      ? ['lich-hop', 'Mở lịch họp']
      : null

  return (
    <section className="em-dashboard-hero">
      <div className="em-dashboard-hero-content flex w-full flex-wrap items-center gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h1>{nguoiDung?.hoTen ? `Xin chào, ${nguoiDung.hoTen}` : 'Tổng quan cuộc họp'}</h1>
          <p className="em-dashboard-secretary">
            {[
              nguoiDung?.tenPhongBan,
              nguoiDung?.truongPhong && nguoiDung?.maVaiTro === 'CAN_BO'
                ? 'Trưởng phòng'
                : nguoiDung?.tenVaiTro,
            ]
              .filter(Boolean)
              .join(' · ') || 'Không gian điều hành cuộc họp'}
          </p>
        </div>
        {thuKyMacDinh !== undefined && (
          <p className="em-dashboard-secretary">
            Thư ký mặc định · {thuKyMacDinh || 'Chưa được phân công'}
          </p>
        )}
        {tacVuChinh && (
          <button
            type="button"
            className="em-dashboard-hero-action"
            onClick={() => onMoMuc(tacVuChinh[0])}
          >
            {tacVuChinh[1]}
          </button>
        )}
      </div>
    </section>
  )
}
