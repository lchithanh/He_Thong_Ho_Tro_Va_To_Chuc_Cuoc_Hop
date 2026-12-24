import Pencil from 'lucide-react/dist/esm/icons/pencil.mjs'
import { TimKiem, TrangThai } from './GiaoDienQuanTri.jsx'

export default function BangDanhMuc({
  danhTu,
  tuKhoa,
  setTuKhoa,
  loc,
  setLoc,
  trangThai,
  loai,
  lienQuan,
  locPhongHop,
  setLocPhongHop,
  ketQua,
  danhSach,
  ten,
  cot,
  khoaTrangThai,
  khoa,
  tenChinh,
  truongPhu,
  onXemThietBi,
  moForm,
}) {
  return (
    <section
      className="adm-surface min-w-0 rounded-[14px] border border-[var(--adm-line)] bg-[var(--adm-surface)]"
      aria-label={`Danh sách ${danhTu}`}
    >
      <div className="adm-toolbar">
        <TimKiem tuKhoa={tuKhoa} onDoi={setTuKhoa} nhan={`Tìm ${danhTu}`} />
        <select
          className="adm-input adm-filter"
          aria-label="Lọc theo trạng thái"
          value={loc}
          onChange={(event) => setLoc(event.target.value)}
        >
          <option value="">Tất cả trạng thái</option>
          {Object.entries(trangThai).map(([ma, [nhan]]) => (
            <option key={ma} value={ma}>
              {nhan}
            </option>
          ))}
        </select>
        {loai === 'equipment' && lienQuan && (
          <select
            className="adm-input adm-filter"
            aria-label="Lọc thiết bị theo phòng họp"
            value={locPhongHop}
            onChange={(event) => setLocPhongHop(event.target.value)}
          >
            <option value="">Tất cả phòng họp</option>
            {lienQuan.map((phong) => (
              <option key={phong.phongHopId} value={phong.phongHopId}>
                {phong.tenPhongHop}
              </option>
            ))}
          </select>
        )}
        <p className="adm-result" aria-live="polite">
          {ketQua.length} / {danhSach.length} {danhTu}
        </p>
      </div>
      {ketQua.length ? (
        <div className="adm-table-scroll" tabIndex={0} role="region" aria-label={`Bảng ${danhTu}`}>
          <table className="adm-table">
            <thead>
              <tr>
                <th scope="col">{ten}</th>
                {cot.map(([nhan, key]) => (
                  <th key={key} scope="col">
                    {nhan}
                  </th>
                ))}
                <th scope="col">Trạng thái</th>
                <th scope="col" className="adm-actions">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {ketQua.map((muc) => {
                const [nhan, mau] = trangThai[muc[khoaTrangThai]] ?? [
                  muc[khoaTrangThai] || 'Chưa cập nhật',
                ]
                return (
                  <tr key={muc[khoa]}>
                    <th scope="row">
                      <strong>{muc[tenChinh]}</strong>
                      <small>{muc.email || muc[truongPhu]}</small>
                    </th>
                    {cot.map(([, key]) => (
                      <td key={key}>
                        {muc[key] ??
                          (key === 'tenTruongPhong' && muc.truongPhongId
                            ? `#${muc.truongPhongId}`
                            : '—')}
                      </td>
                    ))}
                    <td>
                      <TrangThai ten={nhan} mau={mau} />
                    </td>
                    <td className="adm-actions">
                      <div className="adm-form-actions flex flex-wrap justify-end gap-[7px]">
                        {loai === 'meeting-rooms' && (
                          <button
                            type="button"
                            className="adm-btn adm-edit"
                            aria-label={`Thiết bị trong ${muc.tenPhongHop}`}
                            onClick={() => onXemThietBi(muc.phongHopId)}
                          >
                            Thiết bị
                          </button>
                        )}
                        <button
                          type="button"
                          className="adm-btn adm-edit"
                          aria-label={`Chỉnh sửa ${muc[tenChinh]}`}
                          onClick={() => moForm(muc)}
                        >
                          <Pencil size={15} aria-hidden="true" /> Sửa
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="adm-empty">
          {danhSach.length ? 'Không có kết quả phù hợp.' : `Chưa có ${danhTu}.`}
        </p>
      )}
    </section>
  )
}
