import NutBam from '../../components/giao-dien/NutBam.jsx'
export default function BieuMauBieuQuyet({
  banSua,
  xuLyTao,
  dangLuu,
  cuocHopIdDuocChon,
  cuocHopDangChon,
  setNghiQuyetId,
  setNghiQuyet,
  setPhuongAnNhap,
  PHUONG_AN_TRONG,
  setCuocHopDangChon,
  LOP_TRUONG,
  cuocHop,
  loiNghiQuyet,
  nghiQuyetGoc,
  nghiQuyet,
  nghiQuyetId,
  nghiQuyetDaChon,
  phuongThuc,
  setPhuongThuc,
  phuongAnNhap,
  mocPhut,
  setMocPhut,
  CAC_MOC_PHUT,
  phutTuyChinh,
  setPhutTuyChinh,
  cuocHopHienTai,
  loiThanhVien,
  thanhVien,
  setNguoiDuocBieuQuyetIds,
  nguoiDuocBieuQuyetIds,
  loiLuu,
  dongForm,
}) {
  return (
    <section className="em-vote-editor" aria-labelledby="em-vote-heading">
      <h2 id="em-vote-heading">{banSua ? 'Cập nhật biểu quyết' : 'Tạo phiếu biểu quyết'}</h2>
      <form key={banSua?.bieuQuyetId ?? 'tao'} onSubmit={xuLyTao} className="space-y-4">
        <fieldset disabled={dangLuu} className="space-y-4 text-sm">
          {cuocHopIdDuocChon ? (
            <input type="hidden" name="cuocHopId" value={cuocHopIdDuocChon} />
          ) : (
            <label className="block font-medium">
              Cuộc họp
              <select
                name="cuocHopId"
                value={cuocHopDangChon}
                disabled={Boolean(banSua)}
                onChange={(event) => {
                  setNghiQuyetId('')
                  setNghiQuyet([])
                  setPhuongAnNhap(PHUONG_AN_TRONG)
                  setCuocHopDangChon(event.target.value)
                }}
                required
                className={LOP_TRUONG}
              >
                <option value="">Chọn cuộc họp</option>
                {cuocHop.map((muc) => (
                  <option key={muc.cuocHopId} value={muc.cuocHopId}>
                    {muc.maCuocHop || `#${muc.cuocHopId}`} · {muc.tieuDe}
                  </option>
                ))}
              </select>
            </label>
          )}

          {loiNghiQuyet && (
            <p role="alert" className="text-red-800 phong-toi:text-phong-do">
              {loiNghiQuyet}
            </p>
          )}
          {!banSua && !nghiQuyetGoc && nghiQuyet.length > 0 && (
            <label className="block font-medium">
              Nghị quyết đưa ra biểu quyết
              <select
                value={nghiQuyetId}
                onChange={(event) => setNghiQuyetId(event.target.value)}
                className={LOP_TRUONG}
              >
                <option value="">Biểu quyết nội dung khác</option>
                {nghiQuyet.map((muc) => (
                  <option key={muc.nghiQuyetId} value={muc.nghiQuyetId}>
                    {muc.tieuDe} (cấp {muc.cap})
                  </option>
                ))}
              </select>
            </label>
          )}
          {nghiQuyetDaChon ? (
            <div className="space-y-2 rounded-lg bg-slate-50 phong-toi:bg-phong-mat-noi p-3">
              <p className="font-semibold">{nghiQuyetDaChon.tieuDe}</p>
              <p className="whitespace-pre-wrap break-words">{nghiQuyetDaChon.noiDung}</p>
              <p>
                {phuongThuc === 'TAN_THANH'
                  ? 'Nghị quyết thông qua khi trên một nửa số người có quyền bỏ phiếu chọn Đồng ý.'
                  : 'Phương án dẫn đầu phải duy nhất và được hơn một nửa số người có quyền bỏ phiếu chọn.'}
              </p>
            </div>
          ) : (
            <>
              <label className="block font-medium">
                Tiêu đề biểu quyết
                <input
                  name="tieuDe"
                  defaultValue={banSua?.tieuDe}
                  maxLength={255}
                  required
                  className={LOP_TRUONG}
                />
              </label>
              <label className="block font-medium">
                Nội dung cần biểu quyết
                <textarea
                  name="noiDung"
                  defaultValue={banSua?.noiDung ?? ''}
                  rows={3}
                  className={LOP_TRUONG}
                />
              </label>
            </>
          )}

          <label className="block font-medium">
            Phương thức biểu quyết
            <select
              name="phuongThuc"
              className={LOP_TRUONG}
              value={phuongThuc}
              onChange={(event) => setPhuongThuc(event.target.value)}
            >
              <option value="TAN_THANH">Đồng ý / Không đồng ý / Phiếu trắng</option>
              <option value="CHON_MOT">Chọn một phương án</option>
            </select>
          </label>
          {phuongThuc === 'CHON_MOT' && (
            <fieldset className="space-y-3 rounded-lg border border-slate-300 p-3 phong-toi:border-phong-vien">
              <legend className="px-1 font-semibold">Phương án để bỏ phiếu</legend>
              <p className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">
                Nhập ít nhất hai phương án. Mỗi người chỉ chọn một phương án.
              </p>
              {phuongAnNhap.map(({ id, noiDung }, index) => (
                <div key={id} className="flex flex-wrap items-end gap-2">
                  <label className="block min-w-0 flex-1 basis-56 font-medium">
                    Phương án {index + 1}
                    <input
                      name="phuongAn"
                      className={LOP_TRUONG}
                      required
                      maxLength={255}
                      placeholder={`Cách làm ${String.fromCharCode(65 + index)}`}
                      value={noiDung}
                      onChange={(event) => {
                        const giaTri = event.target.value
                        setPhuongAnNhap((cacMuc) =>
                          cacMuc.map((muc) => (muc.id === id ? { ...muc, noiDung: giaTri } : muc)),
                        )
                      }}
                    />
                  </label>
                  <NutBam
                    type="button"
                    kieu="phu"
                    disabled={phuongAnNhap.length <= 2}
                    aria-label={`Bỏ phương án ${index + 1}`}
                    onClick={() =>
                      setPhuongAnNhap((cacMuc) => cacMuc.filter((muc) => muc.id !== id))
                    }
                  >
                    Bỏ phương án
                  </NutBam>
                </div>
              ))}
              <NutBam
                type="button"
                kieu="phu"
                disabled={phuongAnNhap.length >= 20}
                onClick={() =>
                  setPhuongAnNhap((cacMuc) => [
                    ...cacMuc,
                    { id: cacMuc.at(-1).id + 1, noiDung: '' },
                  ])
                }
              >
                Thêm phương án
              </NutBam>
            </fieldset>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block font-medium">
              Hình thức bỏ phiếu
              <select
                name="cheDoBieuQuyet"
                className={LOP_TRUONG}
                defaultValue={banSua?.cheDoBieuQuyet ?? 'CONG_KHAI'}
              >
                <option value="CONG_KHAI">Công khai</option>
                <option value="AN_DANH">Bỏ phiếu kín (ẩn danh)</option>
              </select>
            </label>

            <div>
              <label className="block font-medium">
                Thời lượng
                <select
                  name="mocPhut"
                  value={mocPhut}
                  className={LOP_TRUONG}
                  onChange={(event) => setMocPhut(event.target.value)}
                >
                  {CAC_MOC_PHUT.map((phut) => (
                    <option key={phut} value={phut}>
                      {phut} phút
                    </option>
                  ))}
                  <option value="tuy-chinh">Tự nhập</option>
                </select>
              </label>
              {mocPhut === 'tuy-chinh' && (
                <label className="mt-2 block font-medium">
                  Số phút
                  <input
                    type="number"
                    name="thoiLuongPhut"
                    min="1"
                    max="2147483647"
                    step="1"
                    required
                    className={LOP_TRUONG}
                    value={phutTuyChinh}
                    onChange={(event) => setPhutTuyChinh(event.target.value)}
                  />
                </label>
              )}
              <p className="mt-2 text-xs text-slate-600 phong-toi:text-phong-chu-phu">
                Thời lượng tính từ lúc mở biểu quyết.
              </p>
            </div>
          </div>

          <label className="block font-medium">
            Tỷ lệ cử tri gửi phiếu tối thiểu (%)
            <input
              type="number"
              required
              min="0"
              max="100"
              step="0.01"
              name="tyLeThamGiaToiThieu"
              defaultValue={banSua ? (banSua.tyLeThamGiaToiThieu ?? 0) : 50}
              className={LOP_TRUONG}
            />
            <span className="mt-1 block text-xs text-slate-600">
              Tính trên danh sách cử tri đã chốt khi mở. 0% là không đặt ngưỡng; ngưỡng này khác tỷ
              lệ đồng ý thông qua.
            </span>
          </label>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              name="choPhepSuaPhieu"
              defaultChecked={Boolean(banSua?.choPhepSuaPhieu)}
            />
            Cho phép thành viên sửa phiếu của chính mình khi phiên đang mở
          </label>

          {cuocHopHienTai && (
            <fieldset className="space-y-2 rounded-lg border border-slate-200 phong-toi:border-phong-vien p-3">
              <legend className="px-1 font-semibold">Người có quyền bỏ phiếu</legend>
              <p className="text-xs text-slate-600 phong-toi:text-phong-chu-phu">
                Chọn thành viên được bỏ phiếu. Khi mở biểu quyết, chỉ người có mặt mới được tham
                gia.
              </p>
              {loiThanhVien && (
                <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">
                  {loiThanhVien}
                </p>
              )}
              {thanhVien === null && !loiThanhVien && (
                <p role="status" className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">
                  Đang tải thành viên…
                </p>
              )}
              {thanhVien?.length === 0 && (
                <p className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">
                  Cuộc họp chưa có thành viên để chọn.
                </p>
              )}
              {thanhVien?.length > 0 && (
                <>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={dangLuu}
                      onClick={() =>
                        setNguoiDuocBieuQuyetIds(thanhVien.map((nguoi) => nguoi.nguoiDungId))
                      }
                      className="rounded border border-slate-300 phong-toi:border-phong-vien px-2 py-1 text-xs font-medium"
                    >
                      Chọn tất cả
                    </button>
                    <button
                      type="button"
                      disabled={dangLuu}
                      onClick={() => setNguoiDuocBieuQuyetIds([])}
                      className="rounded border border-slate-300 phong-toi:border-phong-vien px-2 py-1 text-xs font-medium"
                    >
                      Bỏ chọn
                    </button>
                    <span className="self-center text-xs text-slate-600 phong-toi:text-phong-chu-phu">
                      Đã chọn {nguoiDuocBieuQuyetIds.length}/{thanhVien.length}
                    </span>
                  </div>
                  <ul className="max-h-64 space-y-2 overflow-y-auto">
                    {thanhVien.map((nguoi) => (
                      <li key={nguoi.nguoiDungId}>
                        <label className="flex cursor-pointer items-start gap-2 rounded-md p-2 hover:bg-slate-50 phong-toi:hover:bg-phong-mat-noi">
                          <input
                            type="checkbox"
                            checked={nguoiDuocBieuQuyetIds.includes(nguoi.nguoiDungId)}
                            onChange={(event) =>
                              setNguoiDuocBieuQuyetIds((hienTai) =>
                                event.target.checked
                                  ? [...hienTai, nguoi.nguoiDungId]
                                  : hienTai.filter((id) => id !== nguoi.nguoiDungId),
                              )
                            }
                            className="mt-1"
                          />
                          <span className="min-w-0 text-sm">
                            <span className="block font-medium">{nguoi.hoTen}</span>
                            <span className="block text-xs text-slate-600 phong-toi:text-phong-chu-phu">
                              {nguoi.tenPhongBan || 'Chưa có phòng ban'} ·{' '}
                              {nguoi.chucVu || 'Chưa có chức vụ'}
                              {' · Vai trò: '}
                              {nguoi.vaiTroTaiCuocHop || 'Thành viên'}
                            </span>
                            <span className="block text-xs text-slate-500 phong-toi:text-phong-chu-phu">
                              {nguoi.trangThaiMoi} · Điểm danh: {nguoi.trangThaiThamDu}
                            </span>
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </fieldset>
          )}
        </fieldset>

        {loiLuu && (
          <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">
            {loiLuu}
          </p>
        )}
        <fieldset
          disabled={
            dangLuu ||
            !cuocHopHienTai ||
            thanhVien === null ||
            Boolean(loiThanhVien) ||
            nguoiDuocBieuQuyetIds.length === 0
          }
          className="flex flex-wrap gap-2"
        >
          <NutBam type="submit" value="nhap" kieu="phu">
            {dangLuu ? 'Đang lưu…' : banSua ? 'Lưu cập nhật' : 'Lưu nháp'}
          </NutBam>
          {!banSua && cuocHopHienTai?.trangThai === 'DANG_DIEN_RA' && (
            <NutBam type="submit" value="mo" kieu="chinh">
              Tạo và mở
            </NutBam>
          )}
        </fieldset>
        <NutBam kieu="phu" type="button" onClick={dongForm} disabled={dangLuu}>
          Hủy
        </NutBam>
      </form>
    </section>
  )
}
