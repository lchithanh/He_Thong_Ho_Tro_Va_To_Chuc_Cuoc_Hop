import CongCuHoSo from '../sau-hop/CongCuHoSo.jsx'
import { TRANG_THAI, LOAI } from './hienThiDiemDanh.js'
import { NUT, VIEN } from './hienThiDiemDanh.js'
import { PHU, dinhDangGio } from './hienThiDiemDanh.js'
import { BangDiemDanh } from './BangDiemDanh.jsx'
import { useEffect, useMemo, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import {
  xacNhanTuDiemDanh,
  diemDanhThanhVienCuocHop,
  ghiNhanRoiSom,
  ghiNhanQuayLai,
  layThanhVienCuocHop,
} from '../../api/thanhVienCuocHopApi.js'
import { layDieuKienBatDau } from '../../api/dieuHanhApi.js'
import { danhSachDiemDanh, tongHopDiemDanh, mocDenMuon } from '../tham-du/dieuHanh.js'
import { NhatKyThamDuNoiBo } from '../phong-hop/DieuHanhTrucTiep.jsx'

const TIM = (s) =>
  (s || '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('vi')
    .replaceAll('đ', 'd')
    .trim()

export default function DiemDanhThuKy({
  hienTieuDe = true,
  duocXuatExcel = false,
  tieuDeCuocHop,
  cuocHopId,
  token,
  readOnly = false,
  nguonPhong,
  onCapNhat,
}) {
  const phienDongBo = useDongBoDuLieu()
  const [nguon, setNguon] = useState(null)
  const [loiTai, setLoiTai] = useState('')
  const [ketQuaDoiChieu, setKetQuaDoiChieu] = useState('')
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
  const baoCao = duLieu?.baoCao
  const danhSach = duLieu?.danhSach
  const ketQua = useMemo(
    () => (Array.isArray(danhSach) ? danhSachDiemDanh(baoCao, danhSach) : null),
    [baoCao, danhSach],
  )
  const ds = ketQua?.hienHanh || []
  const thongKe = tongHopDiemDanh(ds)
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
  const choXacNhan = ds.filter((tv) => tv.coTheDiemDanh && tv.thoiGianTuDiemDanh &&
    !tv.thoiGianDoiChieuDiemDanh && !tv.thoiGianRoiCuocHop && tv.trangThaiThamDu === 'CO_MAT')

  async function xacNhanTatCa() {
    if (readOnly || dangLuuId !== null || dangLoiTai) return
    const ids = choXacNhan.map((tv) => tv.nguoiDungId)
    if (!ids.length || !window.confirm('Xác nhận có mặt cho ' + ids.length + ' người đã tự điểm danh?')) return
    setDangLuuId('tat-ca')
    setLoiDiemDanh('')
    setKetQuaDoiChieu('')
    try {
      const so = await xacNhanTuDiemDanh(cuocHopId, ids, token)
      setKetQuaDoiChieu('Đã xác nhận ' + so + '/' + ids.length + ' người. Các lượt đã thay đổi được bỏ qua.')
    } catch (e) {
      setLoiDiemDanh(e.message)
    } finally {
      setDangLuuId(null)
      taiLai()
    }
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
        {duocXuatExcel && (
          <CongCuHoSo chiExcel token={token}
            hop={{ id: cuocHopId, tieuDe: tieuDeCuocHop, dieuHanh: duocXuatExcel }} />
        )}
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
          {ketQuaDoiChieu && <p role="status">{ketQuaDoiChieu}</p>}
          {!readOnly && choXacNhan.length > 0 && (
            <button type="button" className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white"
              disabled={dangLuuId !== null || !!dangLoiTai} onClick={xacNhanTatCa}>
              {dangLuuId === 'tat-ca' ? 'Đang xác nhận…' : 'Xác nhận tất cả người đã tự điểm danh'}
            </button>
          )}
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
          <BangDiemDanh
            readOnly={readOnly}
            dsLoc={dsLoc}
            dangLoiTai={dangLoiTai}
            moc={moc}
            dangLuuId={dangLuuId}
            xuLy={xuLy}
          />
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
