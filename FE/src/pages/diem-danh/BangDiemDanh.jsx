import { TRANG_THAI, LOAI } from './hienThiDiemDanh.js'
import { NUT, VIEN } from './hienThiDiemDanh.js'
import { PHU, dinhDangGio } from './hienThiDiemDanh.js'
import { daDenMuon } from '../tham-du/dieuHanh.js'

export function BangDiemDanh({ readOnly, dsLoc, dangLoiTai, moc, dangLuuId, xuLy }) {
  return (
    <div className={'overflow-x-auto rounded-xl border ' + VIEN}>
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-slate-50 text-xs font-semibold text-slate-600 phong-toi:bg-phong-mat-noi phong-toi:text-phong-chu-phu">
          <tr>
            <th scope="col" className="px-3 py-3">
              Thành viên / Vai trò
            </th>
            <th scope="col" className="px-3 py-3">
              Hiện diện
            </th>
            <th scope="col" className="px-3 py-3">
              Điểm danh / Đối chiếu
            </th>
            {!readOnly && (
              <th scope="col" className="px-3 py-3">
                Thao tác
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 phong-toi:divide-phong-vien">
          {dsLoc.map((tv) => {
            const [ten, mau] = TRANG_THAI[tv.trangThaiHienDien] || TRANG_THAI.CHUA_DIEM_DANH
            const daRoi = tv.trangThaiHienDien === 'DA_ROI'
            const coMat = tv.trangThaiHienDien === 'CO_MAT'
            const vang = tv.trangThaiHienDien === 'VANG_MAT'
            const doiChieu = Boolean(tv.thoiGianDoiChieuDiemDanh)
            const phanCong = tv.trangThaiMoi === 'PHAN_CONG'
            const choPhep = !readOnly && tv.coTheDiemDanh && !dangLoiTai
            return (
              <tr key={tv.nguoiDungId} className="align-top">
                <td className="px-3 py-3">
                  <p className="font-semibold">{tv.hoTen}</p>
                  <p className={PHU}>
                    {tv.vaiTroHienHanh}
                    {tv.tenPhongBan ? ' · ' + tv.tenPhongBan : ''}
                  </p>
                  {!phanCong && (
                    <p className={'mt-1 font-medium ' + PHU}>
                      {LOAI[tv.loaiThamDu] || 'Chưa phân loại'}
                      {['NAM_THONG_TIN', 'THONG_THUONG', 'DU_THINH'].includes(tv.loaiThamDu)
                        ? ' · Không tính ngưỡng'
                        : ''}
                    </p>
                  )}
                  {tv.trangThaiMoi === 'TU_CHOI' && (
                    <p className={PHU}>
                      {tv.loaiPhanHoi === 'XIN_VANG' ? 'Đã xin vắng' : 'Đã từ chối lời mời'}
                      {tv.lyDoPhanHoi ? ' · ' + tv.lyDoPhanHoi : ''}
                    </p>
                  )}
                  {!tv.hoatDong && <p className={PHU}>Tài khoản không hoạt động</p>}
                </td>
                <td className="px-3 py-3">
                  <span
                    className={'inline-flex rounded-full px-2 py-1 text-xs font-semibold ' + mau}
                  >
                    {ten}
                  </span>
                  {daDenMuon(tv, moc) && (
                    <p className="mt-1 text-xs font-medium text-amber-700 phong-toi:text-phong-vang">
                      Đến muộn
                    </p>
                  )}
                  {daRoi && <p className={PHU}>Rời lúc {dinhDangGio(tv.thoiGianRoiCuocHop)}</p>}
                </td>
                <td className={'px-3 py-3 ' + PHU}>
                  <p>Tự điểm danh: {dinhDangGio(tv.thoiGianTuDiemDanh)}</p>
                  <p>
                    Thư ký: {doiChieu ? dinhDangGio(tv.thoiGianDoiChieuDiemDanh) : 'Chưa đối chiếu'}
                  </p>
                  {tv.thoiGianTuDiemDanh && vang && (
                    <p className="text-rose-700 phong-toi:text-phong-do">
                      Tự điểm danh, thư ký ghi vắng
                    </p>
                  )}
                </td>
                {!readOnly && (
                  <td className="px-3 py-3">
                    <div className="flex max-w-xs flex-wrap gap-1.5">
                      {choPhep && daRoi && (
                        <button
                          disabled={dangLuuId !== null}
                          className={
                            NUT + ' border-emerald-200 text-emerald-800 phong-toi:text-phong-xanh'
                          }
                          onClick={() => xuLy(tv, 'quay-lai')}
                        >
                          Ghi nhận quay lại
                        </button>
                      )}
                      {choPhep && !daRoi && (
                        <>
                          {(!coMat || !doiChieu) && (
                            <button
                              disabled={dangLuuId !== null}
                              className={
                                NUT +
                                ' border-emerald-200 text-emerald-800 phong-toi:text-phong-xanh'
                              }
                              onClick={() => xuLy(tv, 'co-mat')}
                            >
                              Xác nhận có mặt
                            </button>
                          )}
                          {(!vang || !doiChieu) && (
                            <button
                              disabled={dangLuuId !== null}
                              className={
                                NUT + ' border-rose-200 text-rose-800 phong-toi:text-phong-do'
                              }
                              onClick={() => xuLy(tv, 'vang')}
                            >
                              Ghi vắng
                            </button>
                          )}
                          {coMat && (
                            <button
                              disabled={dangLuuId !== null}
                              className={
                                NUT + ' border-amber-200 text-amber-800 phong-toi:text-phong-vang'
                              }
                              onClick={() => xuLy(tv, 'roi')}
                            >
                              Rời sớm
                            </button>
                          )}
                        </>
                      )}
                      {!choPhep && <span className={PHU}>Không thao tác</span>}
                      {dangLuuId === tv.nguoiDungId && (
                        <span role="status" className={PHU}>
                          Đang lưu…
                        </span>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            )
          })}
          {!dsLoc.length && (
            <tr>
              <td colSpan={readOnly ? 3 : 4} className="p-5 text-center text-sm">
                Không có thành viên phù hợp.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
