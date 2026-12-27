import NutBam from '../../components/giao-dien/NutBam.jsx'
import TepHoSo from '../../components/TepHoSo.jsx'
import { FormDoiLich } from './LichCuaHoSo.jsx'
import { canhBaoPhongLich } from '../../lich-hop/lichHopHienThi.js'
import DeXuatGoc from '../ho-so/DeXuatGoc.jsx'
import { duongDanTepKeHoach } from '../../api/taiLieuKeHoachApi.js'
import ThanhVienCuocHopThuKy from '../loi-moi/ThanhVienCuocHop.jsx'

export default function NoiDungChiTietLich({
  chiTiet,
  onMoHoSo,
  lich,
  loi,
  thongBao,
  TRANG_THAI_PHONG,
  yeuCauId,
  loiTep,
  tep,
  token,
  setFormSua,
  formSua,
  xuLy,
  LOP_TRUONG,
  lyDo,
  setLyDo,
  dangLuu,
  setThongBao,
  onDaXuLy,
  loiTienDo,
  tienDo,
  daHuyCuocHop,
}) {
  return (
    <section className="space-y-4 rounded-xl border border-slate-200 p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-bold">Chi tiết cuộc họp</h4>
        {chiTiet && onMoHoSo && (
          <NutBam type="button" kieu="phu" onClick={() => onMoHoSo(lich.cuocHopId)}>
            Mở lịch và kế hoạch
          </NutBam>
        )}
      </div>
      {loi && (
        <p role="alert" className="text-red-800">
          {loi}
        </p>
      )}
      {thongBao && (
        <p role="status" className="text-emerald-800">
          {thongBao}
        </p>
      )}
      {!chiTiet && !loi && <p role="status">Đang tải chi tiết…</p>}
      {chiTiet && (
        <>
          {canhBaoPhongLich(chiTiet.lich) && (
            <p
              role="status"
              className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-950"
            >
              {canhBaoPhongLich(chiTiet.lich)}. Cần đổi phòng hoặc dời lịch trước khi tổ chức.
            </p>
          )}
          <dl className="grid gap-3 sm:grid-cols-2">
            {[
              ['Phòng họp', chiTiet.phong?.tenPhongHop || 'Trực tuyến'],
              ['Vị trí', chiTiet.phong?.viTri],
              ['Sức chứa', chiTiet.phong?.sucChua],
              [
                'Trạng thái phòng',
                TRANG_THAI_PHONG[chiTiet.phong?.trangThai] ?? chiTiet.phong?.trangThai,
              ],
              ['Mô tả phòng', chiTiet.phong?.moTa],
              ['Mục tiêu', chiTiet.mucTieu],
              ['Nội dung kế hoạch', chiTiet.noiDungDuKien],
              ['Ghi chú trình', chiTiet.ghiChuTrinh],
              ['Lý do xử lý lịch', lich.lyDoThayDoi],
            ]
              .filter(([, giaTri]) => giaTri != null && giaTri !== '')
              .map(([nhan, giaTri]) => (
                <div key={nhan}>
                  <dt className="font-semibold">{nhan}</dt>
                  <dd className="whitespace-pre-wrap break-words">{giaTri}</dd>
                </div>
              ))}
          </dl>
          {yeuCauId != null && (
            <div className="space-y-2 border-t border-slate-100 pt-3">
              <p className="font-semibold">Tài liệu đã trình</p>
              {loiTep ? (
                <p role="alert" className="text-red-800">
                  {loiTep}
                </p>
              ) : tep === null ? (
                <p role="status">Đang tải tài liệu…</p>
              ) : (
                !tep.length && <p>Không có tệp gửi kèm.</p>
              )}
              <ul className="space-y-2">
                {tep?.map((muc) => (
                  <li key={muc.taiLieuId}>
                    <TepHoSo
                      token={token}
                      ten={muc.tenFileGoc || muc.tenTaiLieu}
                      dinhDang={muc.dinhDangFile}
                      tomTat={
                        <span className="break-words font-semibold">
                          {muc.tenFileGoc || muc.tenTaiLieu}
                        </span>
                      }
                      duongDan={duongDanTepKeHoach({ yeuCauId }, muc.taiLieuId, 'tai-xuong')}
                    />
                  </li>
                ))}
              </ul>
            </div>
          )}
          {(chiTiet.duocSuaLich || chiTiet.duocDoiLich || chiTiet.duocHuyLich) && (
            <div className="space-y-2 border-t border-slate-200 pt-3">
              <div className="flex flex-wrap gap-2">
                {chiTiet.duocSuaLich && (
                  <NutBam type="button" kieu="chinh" onClick={() => setFormSua('sua')}>
                    {lich.trangThai === 'DA_HUY' ? 'Đề xuất lịch mới' : 'Sửa lịch đề xuất'}
                  </NutBam>
                )}
                {chiTiet.duocDoiLich && (
                  <NutBam type="button" kieu="chinh" onClick={() => setFormSua('doi')}>
                    Đổi phòng / dời lịch
                  </NutBam>
                )}
                {chiTiet.duocHuyLich && (
                  <NutBam
                    type="button"
                    kieu="phu"
                    onClick={() => setFormSua((hienTai) => (hienTai === 'bo' ? null : 'bo'))}
                  >
                    {lich.trangThai === 'DA_HUY' ? 'Mở lại kế hoạch' : 'Hủy lịch'}
                  </NutBam>
                )}
              </div>
              {formSua === 'bo' && (
                <form
                  className="space-y-2"
                  onSubmit={(event) => {
                    event.preventDefault()
                    xuLy('bo-lich')
                  }}
                >
                  {lich.trangThai !== 'DA_HUY' && (
                    <p className="em-cancelled-notice">
                      Thông báo sẽ được tạo cho{' '}
                      {lich.trangThai === 'DA_XAC_NHAN'
                        ? 'người được mời còn hiệu lực, người tổ chức và người phụ trách. Cuộc họp vẫn còn và cần lịch mới.'
                        : 'người phụ trách lịch đề xuất.'}
                    </p>
                  )}
                  <label className="block font-medium">
                    Lý do hủy lịch
                    <textarea
                      className={LOP_TRUONG}
                      value={lyDo}
                      onChange={(event) => setLyDo(event.target.value)}
                      rows={2}
                      maxLength={500}
                      required
                    />
                  </label>
                  <NutBam type="submit" kieu="phu" disabled={dangLuu}>
                    Xác nhận bỏ lịch
                  </NutBam>
                </form>
              )}
              {(formSua === 'sua' || formSua === 'doi') && (
                <FormDoiLich
                  lich={lich}
                  token={token}
                  loaiHinh={chiTiet.loaiHinh ?? (lich.phongHopId ? 'TRUC_TIEP' : 'TRUC_TUYEN')}
                  laSuaLich={formSua === 'sua'}
                  onDong={() => setFormSua(null)}
                  onDaGui={(ketQua) => {
                    setFormSua(null)
                    setThongBao(
                      formSua === 'sua'
                        ? 'Đã lưu lịch. Mở Lịch và kế hoạch để trình lại.'
                        : 'Đã gửi đề xuất dời lịch.',
                    )
                    onDaXuLy(ketQua)
                  }}
                />
              )}
            </div>
          )}
          <details className="border-t border-slate-100 pt-3">
            <summary className="cursor-pointer font-semibold">Đối chiếu đề xuất gốc</summary>
            <DeXuatGoc key={lich.cuocHopId} cuocHopId={lich.cuocHopId} token={token} />
          </details>
          {loiTienDo && (
            <p role="alert" className="text-rose-800">
              {loiTienDo}
            </p>
          )}
          {tienDo && lich.trangThai === 'DE_XUAT' && !daHuyCuocHop && (
            <p className="rounded-lg bg-blue-50 p-3">
              Đồng ý {tienDo.dongY}/{tienDo.tong} · Không đồng ý {tienDo.tuChoi} · Chưa trả lời{' '}
              {tienDo.tong - tienDo.dongY - tienDo.tuChoi}
              {tienDo.tong > 0 && !tienDo.duocChot && ' · Chưa đủ điều kiện chốt lịch mới.'}
            </p>
          )}
          {!daHuyCuocHop &&
            (chiTiet.duocXacNhan ||
              (lich.laLichDoi &&
                (chiTiet.duocHuyCuocHop ||
                  chiTiet.duocGiuLichCu ||
                  chiTiet.duocDeXuatLaiDoiLich))) &&
            lich.trangThai === 'DE_XUAT' && (
              <div className="space-y-3 border-t border-slate-100 pt-3">
                <label className="block font-semibold">
                  Lý do xử lý
                  <textarea
                    className={LOP_TRUONG}
                    rows={2}
                    maxLength={500}
                    value={lyDo}
                    onChange={(event) => setLyDo(event.target.value)}
                  />
                </label>
                <div className="flex flex-wrap gap-2">
                  {(lich.laLichDoi
                    ? [
                        ...(chiTiet.duocXacNhan ? [['xac-nhan', 'Chốt lịch mới']] : []),
                        ...(chiTiet.duocGiuLichCu ? [['tu-choi', 'Giữ lịch cũ']] : []),
                        ...(chiTiet.duocDeXuatLaiDoiLich
                          ? [['tra-lai', 'Yêu cầu đề xuất lại']]
                          : []),
                        ...(chiTiet.duocHuyCuocHop ? [['huy-cuoc-hop', 'Hủy cuộc họp']] : []),
                      ]
                    : [
                        ['xac-nhan', 'Xác nhận lịch'],
                        ['tu-choi', 'Từ chối lịch'],
                        ['tra-lai', 'Trả lại để chỉnh lịch'],
                      ]
                  ).map(([ma, ten]) => (
                    <button
                      key={ma}
                      type="button"
                      disabled={
                        dangLuu ||
                        (ma === 'xac-nhan' &&
                          (Boolean(canhBaoPhongLich(chiTiet.lich)) ||
                            (lich.laLichDoi && tienDo?.duocChot !== true)))
                      }
                      onClick={() => xuLy(ma)}
                      className={`rounded-lg border px-3 py-2 font-semibold disabled:opacity-60 ${ma === 'xac-nhan' ? 'bg-emerald-800 text-white' : 'border-slate-200'}`}
                    >
                      {ten}
                    </button>
                  ))}
                </div>
              </div>
            )}
          {chiTiet.duocXemThanhVien && (
            <ThanhVienCuocHopThuKy cuocHopId={lich.cuocHopId} token={token} choPhepMoi={false} />
          )}
        </>
      )}
    </section>
  )
}
