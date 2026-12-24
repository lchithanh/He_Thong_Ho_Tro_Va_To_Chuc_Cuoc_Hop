export default function ThietLapThuKy({ phanCongCanXuLy, luu, dangLuuId }) {
  return (
    <section
      className="adm-surface min-w-0 rounded-[14px] border border-[var(--adm-line)] bg-[var(--adm-surface)] adm-section"
      aria-label="Phân công cần xử lý"
    >
      <div className="adm-section-heading">
        <h2>Phân công cần xử lý</h2>
      </div>
      <ul className="adm-watch-list">
        {phanCongCanXuLy.map((muc) => (
          <li key={muc.nguoiDuocHoTroId}>
            <span>
              {muc.tenNguoiDuocHoTro} · Thư ký {muc.tenThuKy}
            </span>
            <form onSubmit={(event) => luu(event, muc.nguoiDuocHoTroId)}>
              <button
                type="submit"
                value="huy"
                className="adm-btn adm-secondary adm-danger-text"
                disabled={dangLuuId !== null}
              >
                Bỏ phân công
              </button>
            </form>
          </li>
        ))}
      </ul>
    </section>
  )
}
