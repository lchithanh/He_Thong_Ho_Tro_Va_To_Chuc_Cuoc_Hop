import NutBam from '../../components/giao-dien/NutBam.jsx'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import { HopThoaiHoSo, NhanHoSo } from '../../components/GiaoDienPhongHop.jsx'
import {
  LOP_CHU_PHU,
  LOP_NUT_CHINH,
  LOP_NUT_XOA,
  LOP_THE,
  LOP_TRUONG,
} from '../../components/giaoDienPhongHop.js'

export default function TienDoDoiLich({
  daXuLy,
  tienDo,
  KhungGio,
  lichCu,
  loaiHinh,
  lich,
  dinhDangThoiGian,
  dangChoXuLy,
  quanLyEmail,
  EmailDoiLich,
  lichHopId,
  token,
  loiTai,
  setLanTai,
  quyen,
  coTheChot,
  moThaoTac,
  thaoTac,
  THAO_TAC_DOI_LICH,
  setThaoTac,
  dangLuu,
  xuLy,
  loiXuLy,
  coTheXuLy,
}) {
  return (
    <section aria-label="Tiến độ dời lịch" className={LOP_THE + ' space-y-3'}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Đề xuất dời lịch</h3>
        <NhanHoSo mau={daXuLy ? 'luc' : 'vang'}>
          {daXuLy
            ? 'Đã xử lý'
            : tienDo?.conHan === false
              ? 'Hết hạn phản hồi · Chờ xử lý'
              : 'Chờ chốt'}
        </NhanHoSo>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <KhungGio nhan="Lịch hiện tại" lich={lichCu} loaiHinh={loaiHinh} />
        <KhungGio nhan="Lịch đề xuất" lich={lich} loaiHinh={loaiHinh} />
      </div>
      {lich.lyDoThayDoi && (
        <p className="whitespace-pre-wrap break-words">
          <strong>Lý do</strong> · {lich.lyDoThayDoi}
        </p>
      )}
      {tienDo && !daXuLy && (
        <div role="status" className="space-y-2">
          {tienDo.tong > 0 ? (
            <div className="flex flex-wrap gap-2">
              <NhanHoSo mau="luc">
                {tienDo.dongY}/{tienDo.tong} đồng ý
              </NhanHoSo>
              <NhanHoSo mau="do">{tienDo.tuChoi} không đồng ý</NhanHoSo>
              <NhanHoSo>{tienDo.tong - tienDo.dongY - tienDo.tuChoi} chưa phản hồi</NhanHoSo>
              {!!tienDo.chiThongBao?.length && (
                <NhanHoSo mau="xanh">{tienDo.chiThongBao.length} chỉ nắm thông tin</NhanHoSo>
              )}
            </div>
          ) : (
            <p className={LOP_CHU_PHU}>Không có người cần phản hồi.</p>
          )}
          <p className={LOP_CHU_PHU}>Hạn phản hồi {dinhDangThoiGian(tienDo.hanPhanHoi)}.</p>
          {!tienDo.conHan && dangChoXuLy && (
            <p className={LOP_CHU_PHU}>
              Đã hết hạn phản hồi. Kiểm tra các thao tác đang có để quyết định lịch họp.
            </p>
          )}
          {!tienDo.duocChot && (
            <p className={LOP_CHU_PHU}>
              {tienDo.tuChoi > 0
                ? 'Có người bắt buộc không đồng ý với lịch mới.'
                : tienDo.dongY < tienDo.tong
                  ? 'Đang thiếu phản hồi đồng ý của người bắt buộc.'
                  : 'Lịch mới đã qua giờ bắt đầu.'}
            </p>
          )}
          {!!tienDo.chiThongBao?.length && (
            <details className="rounded-lg border border-slate-200 p-3 phong-toi:border-phong-vien">
              <summary className="cursor-pointer font-semibold">
                Người chỉ nắm bắt thông tin ({tienDo.chiThongBao.length})
              </summary>
              <ul className="mt-2 divide-y divide-slate-200 text-sm phong-toi:divide-phong-vien">
                {tienDo.chiThongBao.map((muc) => (
                  <li
                    key={muc.nguoiDungId}
                    className="flex flex-wrap items-center justify-between gap-2 py-2"
                  >
                    <span>{muc.hoTen}</span>
                    <NhanHoSo mau="xanh">Không cần phản hồi</NhanHoSo>
                  </li>
                ))}
              </ul>
            </details>
          )}
          {tienDo.phanHoiBatBuoc?.length > 0 && (
            <details className="rounded-lg border border-slate-200 p-3">
              <summary className="cursor-pointer font-semibold">Người bắt buộc xác nhận</summary>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {[
                  ['Nội bộ', false],
                  ['Khách ngoài', true],
                ].map(([ten, laKhach]) => {
                  const danhSach = tienDo.phanHoiBatBuoc.filter(
                    (muc) => (muc.khachMoiCuocHopId != null) === laKhach,
                  )
                  return (
                    danhSach.length > 0 && (
                      <section key={ten}>
                        <h4 className="text-sm font-semibold">{ten}</h4>
                        <ul className="divide-y divide-slate-200 text-sm">
                          {danhSach.map((muc) => (
                            <li
                              key={muc.khachMoiCuocHopId ?? muc.nguoiDungId}
                              className="flex flex-wrap items-center justify-between gap-1 py-2"
                            >
                              <span>{muc.hoTen}</span>
                              <NhanHoSo
                                mau={
                                  muc.dongY === true ? 'luc' : muc.dongY === false ? 'do' : 'vang'
                                }
                              >
                                {muc.dongY === true
                                  ? 'Đồng ý'
                                  : muc.dongY === false
                                    ? 'Không đồng ý'
                                    : 'Chưa phản hồi'}
                              </NhanHoSo>
                            </li>
                          ))}
                        </ul>
                      </section>
                    )
                  )
                })}
              </div>
            </details>
          )}
        </div>
      )}
      {quanLyEmail && !daXuLy && <EmailDoiLich lichHopId={lichHopId} token={token} />}
      {loiTai && (
        <div className="flex flex-wrap items-center gap-2">
          <p role="alert" className="text-red-800 phong-toi:text-phong-do">
            {loiTai}
          </p>
          <NutBam type="button" kieu="phu" onClick={() => setLanTai((lan) => lan + 1)}>
            Tải lại
          </NutBam>
        </div>
      )}
      {dangChoXuLy &&
        !daXuLy &&
        !quyen.duocXacNhan &&
        !quyen.duocGiuLichCu &&
        !quyen.duocDeXuatLaiDoiLich &&
        !quyen.duocHuyCuocHop && (
          <p className={LOP_CHU_PHU}>Hồ sơ đang chờ người có thẩm quyền quyết định lịch họp.</p>
        )}
      {dangChoXuLy &&
        !daXuLy &&
        (quyen.duocXacNhan ||
          quyen.duocGiuLichCu ||
          quyen.duocDeXuatLaiDoiLich ||
          quyen.duocHuyCuocHop) && (
          <div className="flex flex-wrap gap-2">
            {quyen.duocXacNhan && (
              <NutBam
                type="button"
                kieu="chinh"
                disabled={!coTheChot}
                onClick={() => moThaoTac('chot')}
              >
                Chốt lịch mới
              </NutBam>
            )}
            {quyen.duocGiuLichCu && (
              <NutBam type="button" kieu="phu" onClick={() => moThaoTac('giu')}>
                Giữ lịch cũ
              </NutBam>
            )}
            {quyen.duocDeXuatLaiDoiLich && (
              <NutBam type="button" kieu="phu" onClick={() => moThaoTac('lamLai')}>
                Yêu cầu đề xuất lại
              </NutBam>
            )}
            {quyen.duocHuyCuocHop && (
              <NutBam type="button" kieu="nguyHiem" onClick={() => moThaoTac('huy')}>
                Hủy cuộc họp
              </NutBam>
            )}
          </div>
        )}
      {thaoTac && (
        <HopThoaiHoSo
          tieuDe={THAO_TAC_DOI_LICH[thaoTac].ten}
          Icon={CalendarDays}
          onDong={() => setThaoTac(null)}
          dangLuu={dangLuu}
        >
          <form onSubmit={xuLy} className="space-y-3">
            {thaoTac === 'chot' ? (
              <KhungGio nhan="Lịch sẽ áp dụng" lich={lich} loaiHinh={loaiHinh} />
            ) : (
              <>
                <p className={LOP_CHU_PHU}>
                  {thaoTac === 'giu'
                    ? 'Lịch hiện tại tiếp tục có hiệu lực.'
                    : thaoTac === 'lamLai'
                      ? 'Giữ hồ sơ cuộc họp, kết thúc đề xuất chưa chốt để thư ký bố trí lịch khác. Người liên quan sẽ nhận thông báo.'
                      : 'Cuộc họp và các lịch liên quan sẽ bị hủy. Người liên quan sẽ nhận thông báo kèm lý do.'}
                </p>
                <label className="block space-y-1 font-medium">
                  <span>Lý do</span>
                  <textarea
                    name="lyDo"
                    rows={2}
                    maxLength={500}
                    required
                    disabled={dangLuu}
                    className={LOP_TRUONG}
                  />
                </label>
              </>
            )}
            {loiXuLy && (
              <p role="alert" className="text-red-800 phong-toi:text-phong-do">
                {loiXuLy}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <NutBam type="button" disabled={dangLuu} kieu="phu" onClick={() => setThaoTac(null)}>
                Quay lại
              </NutBam>
              <button
                type="submit"
                disabled={dangLuu || !coTheXuLy[thaoTac]}
                className={thaoTac === 'huy' ? LOP_NUT_XOA : LOP_NUT_CHINH}
              >
                {dangLuu ? 'Đang xử lý…' : THAO_TAC_DOI_LICH[thaoTac].ten}
              </button>
            </div>
          </form>
        </HopThoaiHoSo>
      )}
    </section>
  )
}
