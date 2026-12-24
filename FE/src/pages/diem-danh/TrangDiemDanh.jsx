import { useEffect, useMemo, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import {
  diemDanhThanhVienCuocHop,
  ghiNhanRoiSom,
  ghiNhanQuayLai,
  layThanhVienCuocHop,
} from '../../api/thanhVienCuocHopApi.js'
import { layDieuKienBatDau } from '../../api/cuocHopApi.js'
import { danhSachDiemDanh, tongHopDiemDanh, mocDenMuon, daDenMuon } from '../thamdu/dieuHanh.js'
import { NhatKyThamDuNoiBo } from '../phong-hop/DieuHanhTrucTiep.jsx'

const TRANG_THAI = {
  CHUA_DIEM_DANH: [
    'Chưa tham gia',
    'bg-slate-100 text-slate-700 phong-toi:bg-phong-mat-noi phong-toi:text-phong-chu-phu',
  ],
  CO_MAT: [
    'Có mặt',
    'bg-emerald-50 text-emerald-800 phong-toi:bg-phong-nhan-xanh phong-toi:text-phong-xanh',
  ],
  VANG_MAT: [
    'Vắng mặt',
    'bg-rose-50 text-rose-800 phong-toi:bg-phong-nhan-do phong-toi:text-phong-do',
  ],
  DA_ROI: [
    'Đã rời họp',
    'bg-amber-50 text-amber-800 phong-toi:bg-phong-nhan-vang phong-toi:text-phong-vang',
  ],
}
const LOAI = {
  THONG_THUONG: 'Khách thông thường',
  DU_THINH: 'Dự thính',
  BAT_BUOC: 'Bắt buộc tham dự',
  NAM_THONG_TIN: 'Nắm thông tin',
  CHUA_PHAN_LOAI: 'Chưa phân loại',
}
const NUT =
  'rounded-lg border px-3 py-2 text-xs font-semibold disabled:opacity-45 phong-toi:hover:bg-phong-mat-noi'
const VIEN = 'border-slate-200 phong-toi:border-phong-vien'
const PHU = 'text-xs leading-relaxed text-slate-500 phong-toi:text-phong-chu-phu'
const TIM = (s) =>
  (s || '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('vi')
    .replaceAll('đ', 'd')
    .trim()

function dinhDangGio(thoiGian) {
  if (!thoiGian) return '—'
  const ngay = new Date(thoiGian)
  return Number.isNaN(ngay.getTime())
    ? '—'
    : ngay.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
}

export default function DiemDanhThuKy({
  hienTieuDe = true,
  cuocHopId,
  token,
  readOnly = false,
  nguonPhong,
  onCapNhat,
}) {
  const phienDongBo = useDongBoDuLieu()
  const [nguon, setNguon] = useState(null)
  const [loiTai, setLoiTai] = useState('')
  const [loiDiemDanh, setLoiDiemDanh] = useState('')
  const [dangLuuId, setDangLuuId] = useState(null)
  const [lanTai, setLanTai] = useState(0)
  const [tuKhoa, setTuKhoa] = useState('')
  const [loc, setLoc] = useState('tat-ca')
  const [moNhatKy, setMoNhatKy] = useState(false)
  const dungNguonPhong = Boolean(nguonPhong)
  useEffect(() => {
    if (dungNguonPhong) return
    const controller = new AbortController()
    setLoiTai('')
    Promise.all([
      layThanhVienCuocHop(cuocHopId, token, controller.signal),
      layDieuKienBatDau(cuocHopId, token, controller.signal),
    ])
      .then(([danhSach, baoCao]) => {
        if (!controller.signal.aborted) setNguon({ cuocHopId, danhSach, baoCao })
      })
      .catch((loi) => {
        if (!controller.signal.aborted) {
          setLoiTai(loi.message)
          setNguon(null)
        }
      })
    return () => controller.abort()
  }, [cuocHopId, token, lanTai, phienDongBo, dungNguonPhong])
  const duLieu = dungNguonPhong ? nguonPhong : nguon?.cuocHopId === cuocHopId ? nguon : null
  const ketQua = useMemo(
    () =>
      Array.isArray(duLieu?.danhSach) ? danhSachDiemDanh(duLieu.baoCao, duLieu.danhSach) : null,
    [duLieu?.baoCao, duLieu?.danhSach],
  )
  const ds = ketQua?.hienHanh || []
  const thongKe = tongHopDiemDanh(ds)
  const baoCao = duLieu?.baoCao
  const moc = mocDenMuon(baoCao?.batDauDuKien, baoCao?.batDauThucTe)
  const dangLoiTai = loiTai || nguonPhong?.loi
  const dsLoc = ds.filter(
    (tv) =>
      (loc === 'tat-ca' ||
        (loc === 'can-doi-chieu'
          ? tv.coTheDiemDanh && tv.thoiGianTuDiemDanh && !tv.thoiGianDoiChieuDiemDanh
          : tv.trangThaiHienDien === loc)) &&
      TIM(
        [tv.hoTen, tv.tenPhongBan, tv.chucVu, tv.vaiTroHienHanh, LOAI[tv.loaiThamDu]]
          .filter(Boolean)
          .join(' '),
      ).includes(TIM(tuKhoa)),
  )
  function taiLai() {
    if (dungNguonPhong) onCapNhat?.()
    else setLanTai((n) => n + 1)
  }
  async function xuLy(tv, hanhDong) {
    if (dangLuuId !== null || readOnly || !tv.coTheDiemDanh || dangLoiTai) return
    setDangLuuId(tv.nguoiDungId)
    setLoiDiemDanh('')
    try {
      if (hanhDong === 'roi') await ghiNhanRoiSom(cuocHopId, tv.nguoiDungId, token)
      else if (hanhDong === 'quay-lai') await ghiNhanQuayLai(cuocHopId, tv.nguoiDungId, token)
      else await diemDanhThanhVienCuocHop(cuocHopId, tv.nguoiDungId, hanhDong === 'co-mat', token)
      taiLai()
    } catch (loi) {
      setLoiDiemDanh(loi.message)
      taiLai()
    } finally {
      setDangLuuId(null)
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {hienTieuDe && <h2 className="text-lg font-bold">Điểm danh nội bộ</h2>}
          <p className="text-sm font-medium">Thành viên nội bộ{readOnly ? ' · Chỉ xem' : ''}</p>
          <p className={PHU + ' mt-1'}>
            Lịch: {dinhDangGio(baoCao?.batDauDuKien)} · Bắt đầu thực tế:{' '}
            {dinhDangGio(baoCao?.batDauThucTe)}.
          </p>
          <p className={PHU}>
            Đến muộn sau mốc {moc == null ? 'chưa xác định' : dinhDangGio(moc)} (giờ muộn hơn giữa
            lịch và giờ bắt đầu thực tế).
          </p>
        </div>
        <button type="button" onClick={taiLai} className={NUT + ' ' + VIEN}>
          Làm mới
        </button>
      </div>
      {(dangLoiTai || loiDiemDanh) && (
        <p
          role="alert"
          className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800 phong-toi:bg-phong-nhan-do phong-toi:text-phong-do"
        >
          {[dangLoiTai, loiDiemDanh].filter(Boolean).join(' · ')}
        </p>
      )}
      {!ketQua && !dangLoiTai && (
        <p role="status" className="text-sm">
          Đang tải thành phần tham dự hợp lệ…
        </p>
      )}
      {ketQua && (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
            {[
              ['Thành phần nội bộ', thongKe.tong, ''],
              ['Có mặt', thongKe.coMat, 'text-emerald-700 phong-toi:text-phong-xanh'],
              ['Chưa tham gia', thongKe.chuaThamGia, ''],
              ['Vắng mặt', thongKe.vangMat, 'text-rose-700 phong-toi:text-phong-do'],
              ['Đã rời họp', thongKe.roiSom, 'text-amber-700 phong-toi:text-phong-vang'],
            ].map(([ten, so, mau]) => (
              <div key={ten} className={'rounded-xl border p-3 ' + VIEN}>
                <strong className={'block text-xl tabular-nums ' + mau}>{so}</strong>
                <span className={PHU}>{ten}</span>
              </div>
            ))}
          </div>
          {thongKe.canDoiChieu > 0 && (
            <p
              role="status"
              className="rounded-lg bg-amber-50 p-2 text-sm text-amber-900 phong-toi:bg-phong-nhan-vang phong-toi:text-phong-vang"
            >
              {thongKe.canDoiChieu} người đã tự điểm danh, chưa được thư ký đối chiếu.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <input
              aria-label="Tìm thành viên"
              placeholder="Tìm tên, đơn vị, vai trò…"
              value={tuKhoa}
              onChange={(e) => setTuKhoa(e.target.value)}
              className={
                'min-w-48 flex-1 rounded-lg border px-3 py-2 text-sm phong-toi:truong-phong-hop ' +
                VIEN
              }
            />
            <select
              aria-label="Lọc trạng thái điểm danh"
              value={loc}
              onChange={(e) => setLoc(e.target.value)}
              className={'rounded-lg border px-3 py-2 text-sm phong-toi:truong-phong-hop ' + VIEN}
            >
              <option value="tat-ca">Tất cả trạng thái</option>
              <option value="can-doi-chieu">Chờ đối chiếu</option>
              {Object.entries(TRANG_THAI).map(([k, [ten]]) => (
                <option key={k} value={k}>
                  {ten}
                </option>
              ))}
            </select>
            <span className={PHU}>
              Hiển thị {dsLoc.length}/{ds.length}
            </span>
          </div>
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
                          className={
                            'inline-flex rounded-full px-2 py-1 text-xs font-semibold ' + mau
                          }
                        >
                          {ten}
                        </span>
                        {daDenMuon(tv, moc) && (
                          <p className="mt-1 text-xs font-medium text-amber-700 phong-toi:text-phong-vang">
                            Đến muộn
                          </p>
                        )}
                        {daRoi && (
                          <p className={PHU}>Rời lúc {dinhDangGio(tv.thoiGianRoiCuocHop)}</p>
                        )}
                      </td>
                      <td className={'px-3 py-3 ' + PHU}>
                        <p>Tự điểm danh: {dinhDangGio(tv.thoiGianTuDiemDanh)}</p>
                        <p>
                          Thư ký:{' '}
                          {doiChieu ? dinhDangGio(tv.thoiGianDoiChieuDiemDanh) : 'Chưa đối chiếu'}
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
                                  NUT +
                                  ' border-emerald-200 text-emerald-800 phong-toi:text-phong-xanh'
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
                                      NUT +
                                      ' border-amber-200 text-amber-800 phong-toi:text-phong-vang'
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
          {!dungNguonPhong && (
            <details
              className={'rounded-lg border p-3 ' + VIEN}
              onToggle={(event) => setMoNhatKy(event.currentTarget.open)}
            >
              <summary className="cursor-pointer text-sm font-medium">Nhật ký tham dự</summary>
              {moNhatKy && (
                <div className="mt-3 text-xs">
                  <NhatKyThamDuNoiBo
                    danhSach={ds}
                    cuocHopId={cuocHopId}
                    token={token}
                    phienDongBo={phienDongBo}
                    lanTai={lanTai}
                  />
                </div>
              )}
            </details>
          )}
          {ketQua.ngoaiThanhPhan.length > 0 && (
            <details className={'rounded-lg border p-3 ' + VIEN}>
              <summary className="cursor-pointer text-sm font-medium">
                Bản ghi ngoài thành phần hiện hành ({ketQua.ngoaiThanhPhan.length})
              </summary>
              <p className={PHU + ' mt-2'}>
                Các bản ghi đã thu hồi hoặc không còn phân công hiện hành, lưu để tra cứu, không
                tính tỷ lệ và không điểm danh.
              </p>
              <ul className="mt-2 space-y-1">
                {ketQua.ngoaiThanhPhan.map((tv) => (
                  <li key={tv.nguoiDungId} className="text-sm">
                    {tv.hoTen}{' '}
                    <span className={PHU}>
                      ·{' '}
                      {tv.trangThaiMoi === 'DA_HUY'
                        ? 'Đã thu hồi'
                        : 'Không thuộc thành phần hiện hành'}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </section>
  )
}
