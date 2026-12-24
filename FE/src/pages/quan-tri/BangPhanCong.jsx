import { TimKiem, TrangThai } from './GiaoDienQuanTri.jsx'

export default function BangPhanCong({
  nhom,
  setNhom,
  lanhDao,
  truongPhong,
  tuKhoa,
  setTuKhoa,
  danhSach,
  tuTim,
  phanCongTheoId,
  chuSoHuuThuKy,
  thuKy,
  phongTheoId,
  luu,
  dangLuuId,
}) {
  return (
    <section
      className="adm-surface min-w-0 rounded-[14px] border border-[var(--adm-line)] bg-[var(--adm-surface)]"
      aria-label="Danh sách phân công"
    >
      <div className="adm-toolbar">
        <div className="adm-segments" role="group" aria-label="Nhóm được hỗ trợ">
          <button
            type="button"
            aria-pressed={nhom === 'lanh-dao'}
            onClick={() => setNhom('lanh-dao')}
          >
            Lãnh đạo <span>{lanhDao.length}</span>
          </button>
          <button
            type="button"
            aria-pressed={nhom === 'truong-phong'}
            onClick={() => setNhom('truong-phong')}
          >
            Trưởng phòng <span>{truongPhong.length}</span>
          </button>
        </div>
        <TimKiem tuKhoa={tuKhoa} onDoi={setTuKhoa} nhan="Tìm người hoặc phòng ban" />
      </div>
      {danhSach.length === 0 ? (
        <p className="adm-empty">
          {tuTim ? 'Không có kết quả phù hợp.' : 'Chưa có tài khoản phù hợp.'}
        </p>
      ) : (
        <ul className="adm-assign-list">
          {danhSach.map((muc) => {
            const id = muc.nguoiDungId
            const dangPhanCong = phanCongTheoId.get(id)
            const biDungChung = (chuSoHuuThuKy.get(dangPhanCong?.thuKyId)?.length ?? 0) > 1
            const coTheChon = thuKy.filter(
              (item) =>
                item.nguoiDungId !== id &&
                !(chuSoHuuThuKy.get(item.nguoiDungId) ?? []).some((nguoiId) => nguoiId !== id),
            )
            const thuKyDangChon = coTheChon.some(
              (item) => item.nguoiDungId === dangPhanCong?.thuKyId,
            )
              ? dangPhanCong.thuKyId
              : ''
            const phong = muc.tenPhongBan || phongTheoId.get(muc.phongBanId)?.tenPhongBan
            return (
              <li key={id}>
                <div className="adm-assignee">
                  <span className="adm-mini-avatar" aria-hidden="true">
                    {muc.hoTen?.trim().split(/\s+/).at(-1)?.[0]?.toLocaleUpperCase('vi')}
                  </span>
                  <div>
                    <strong>{muc.hoTen}</strong>
                    {phong && <small>{phong}</small>}
                    {biDungChung && (
                      <small className="adm-warning">
                        Thư ký này đang được gán cho nhiều người.
                      </small>
                    )}
                  </div>
                </div>
                <div className="adm-current">
                  <TrangThai
                    ten={dangPhanCong ? 'Đã phân công' : 'Chưa phân công'}
                    mau={dangPhanCong ? 'xanh' : 'xam'}
                  />
                  {dangPhanCong && <small>{dangPhanCong.tenThuKy}</small>}
                </div>
                <form
                  key={dangPhanCong?.thuKyId ?? 'chua-phan-cong'}
                  onSubmit={(event) => luu(event, id)}
                  className="adm-assign-form"
                >
                  <select
                    className="adm-input"
                    aria-label={`Thư ký cho ${muc.hoTen}`}
                    name="thuKyId"
                    defaultValue={thuKyDangChon}
                    required
                    disabled={coTheChon.length === 0 || dangLuuId !== null}
                  >
                    <option value="">
                      {coTheChon.length ? 'Chọn thư ký' : 'Hết thư ký khả dụng'}
                    </option>
                    {coTheChon.map((item) => (
                      <option key={item.nguoiDungId} value={item.nguoiDungId}>
                        {item.hoTen}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="adm-btn adm-primary"
                    disabled={coTheChon.length === 0 || dangLuuId !== null}
                  >
                    {dangLuuId === id ? 'Đang lưu…' : 'Lưu phân công'}
                  </button>
                  {dangPhanCong && (
                    <button
                      type="submit"
                      value="huy"
                      formNoValidate
                      disabled={dangLuuId !== null}
                      className="adm-btn adm-secondary adm-danger-text"
                    >
                      Bỏ phân công
                    </button>
                  )}
                </form>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
