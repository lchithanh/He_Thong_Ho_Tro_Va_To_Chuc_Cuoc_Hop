import { HINH_THUC, PHAM_VI } from './hienThiLoiMoi.js'
import { LOP_LOI, LOP_THAO_TAC } from './hienThiLoiMoi.js'
import { CanhBaoHuyLich, NhanLoiMoi } from './NhanLoiMoi.jsx'
import { NhanLoaiThamDu } from './NhanLoiMoi.jsx'
import NutBam from '../../components/giao-dien/NutBam.jsx'
import PhanHoiThamDu from './PhanHoiThamDu.jsx'
import LienKetDeXuat from '../../components/LienKetDeXuat.jsx'
import { useEffect, useState } from 'react'
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left.mjs'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import FileText from 'lucide-react/dist/esm/icons/file-text.mjs'
import Mail from 'lucide-react/dist/esm/icons/mail.mjs'
import { TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_CHU_PHU, LOP_NOI, LOP_NUT_PHU, LOP_THE } from '../../components/giaoDienPhongHop.js'
import { layChiTietLoiMoi, phanHoiLoiMoiCuocHop } from '../../api/thanhVienCuocHopApi.js'
import { trangThaiHienThi, coTheDoiPhanHoiLoiMoi } from '../../utils/trangThaiLichMoi.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { TheTepHoSo } from '../phong-hop/HoSoTaiLieuPhongHop.jsx'

function LichSuPhanHoi({ loiMoi }) {
  if (!loiMoi.thoiGianPhanHoi && !loiMoi.lyDoPhanHoi) return null
  return (
    <div className="rounded-lg bg-slate-50 p-3 text-sm phong-toi:bg-phong-mat-noi">
      {loiMoi.thoiGianPhanHoi && (
        <p className={LOP_CHU_PHU}>Phản hồi gần nhất: {dinhDangNgayGio(loiMoi.thoiGianPhanHoi)}</p>
      )}
      {loiMoi.lyDoPhanHoi && (
        <p className="mt-1 whitespace-pre-wrap wrap-anywhere">
          <strong>Lý do {loiMoi.loaiPhanHoi === 'XIN_VANG' ? 'xin vắng' : 'từ chối'}:</strong>{' '}
          {loiMoi.lyDoPhanHoi}
        </p>
      )}
    </div>
  )
}

function ThongTin({ danhSach }) {
  return (
    <dl className="grid gap-2 sm:grid-cols-2">
      {danhSach.map(([ten, giaTri]) => (
        <div key={ten} className={LOP_NOI}>
          <dt className="text-xs font-medium text-slate-600">{ten}</dt>
          <dd className="mt-1 wrap-anywhere text-sm font-semibold">
            {giaTri || 'Chưa có thông tin'}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function NhomTep({ ten, danhSach, token }) {
  return (
    <section className={LOP_THE + ' space-y-3'}>
      <TieuDeHoSo Icon={FileText}>{ten}</TieuDeHoSo>
      {danhSach.length === 0 && <p className={LOP_CHU_PHU}>Chưa có tệp đính kèm.</p>}
      <ul className="space-y-2">
        {danhSach.map((tep) => (
          <li key={tep.taiLieuId} className={LOP_THE}>
            <TheTepHoSo tep={tep} token={token} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function ChiTietLoiMoi({ loiMoiBanDau, token, phienDongBo, onPhanHoi, onQuayLai }) {
  const [chiTiet, setChiTiet] = useState(null)
  const [loi, setLoi] = useState('')
  const [loiGui, setLoiGui] = useState('')
  const [lanTai, setLanTai] = useState(0)
  const [dangGui, setDangGui] = useState(false)
  const [xacNhanTuChoi, setXacNhanTuChoi] = useState(false)
  const [lyDo, setLyDo] = useState('')
  const { cuocHopId } = loiMoiBanDau

  useEffect(() => {
    const controller = new AbortController()
    layChiTietLoiMoi(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setChiTiet(duLieu)
        setLoi('')
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        setChiTiet(null)
        setLoi(error.message)
      })
    return () => controller.abort()
  }, [cuocHopId, token, phienDongBo, lanTai])

  async function gui(thamDu) {
    if (dangGui || !coTheDoiPhanHoiLoiMoi(chiTiet?.loiMoi) || (!thamDu && !lyDo.trim())) return
    setDangGui(true)
    setLoiGui('')
    try {
      await phanHoiLoiMoiCuocHop(
        cuocHopId,
        thamDu,
        token,
        thamDu ? null : lyDo.trim(),
        chiTiet.loiMoi.phienBanLoiMoi,
      )
      if (thamDu) {
        setChiTiet(
          (duLieu) =>
            duLieu && {
              ...duLieu,
              loiMoi: {
                ...duLieu.loiMoi,
                trangThaiMoi: 'DA_XAC_NHAN',
                loaiPhanHoi: 'XAC_NHAN',
                lyDoPhanHoi: null,
                phienBanLoiMoi: (duLieu.loiMoi.phienBanLoiMoi ?? 0) + 1,
              },
            },
        )
      }
      setXacNhanTuChoi(false)
      setLyDo('')
      setLanTai((lan) => lan + 1)
      onPhanHoi(cuocHopId, thamDu, chiTiet.loiMoi.trangThaiMoi)
    } catch (error) {
      setLoiGui(error.message)
      setLanTai((lan) => lan + 1)
    } finally {
      setDangGui(false)
    }
  }

  const loiMoi = chiTiet?.loiMoi ?? loiMoiBanDau
  const choPhanHoi = coTheDoiPhanHoiLoiMoi(chiTiet?.loiMoi)
  const daXacNhan = loiMoi.trangThaiMoi === 'DA_XAC_NHAN'

  return (
    <div className="space-y-4">
      <NutBam type="button" disabled={dangGui} onClick={onQuayLai} kieu="phu">
        <ArrowLeft size={16} aria-hidden="true" /> Về danh sách lời mời
      </NutBam>
      <section className={LOP_THE + ' space-y-4'}>
        <TieuDeHoSo
          Icon={Mail}
          cap="h2"
          phu={[loiMoi.tieuDe ? 'Họp theo lời mời' : null, loiMoi.maCuocHop]
            .filter(Boolean)
            .join(' · ')}
          thaoTac={
            <NhanLoiMoi trangThai={trangThaiHienThi(loiMoi)} loaiPhanHoi={loiMoi.loaiPhanHoi} />
          }
        >
          {loiMoi.tieuDe}
        </TieuDeHoSo>
        {loiMoi.ngayMoi && (
          <p className={LOP_CHU_PHU}>Được mời lúc {dinhDangNgayGio(loiMoi.ngayMoi)}</p>
        )}
        <NhanLoaiThamDu loai={loiMoi.loaiThamDu} chiTiet />
        <LichSuPhanHoi loiMoi={loiMoi} />
        <CanhBaoHuyLich loiMoi={loiMoi} />
      </section>
      {loi && (
        <div role="alert" className={LOP_LOI}>
          <p>{loi}</p>
          <button
            type="button"
            className={LOP_NUT_PHU + ' mt-2'}
            onClick={() => {
              setLoi('')
              setLanTai((lan) => lan + 1)
            }}
          >
            Tải lại chi tiết
          </button>
        </div>
      )}
      {!loi && !chiTiet && (
        <p role="status" className={LOP_CHU_PHU}>
          Đang tải chi tiết lời mời…
        </p>
      )}
      {chiTiet && (
        <>
          <section className={LOP_THE + ' space-y-3'}>
            <TieuDeHoSo Icon={CalendarDays}>Lịch và thông tin tổ chức</TieuDeHoSo>
            {chiTiet.dangChoDoiLich && (
              <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                Đang chờ xác nhận lịch mới. Lịch dưới đây là lịch đã xác nhận gần nhất.
              </p>
            )}
            <ThongTin
              danhSach={[
                ['Bắt đầu', loiMoi.thoiGianBatDau && dinhDangNgayGio(loiMoi.thoiGianBatDau)],
                ['Kết thúc', loiMoi.thoiGianKetThuc && dinhDangNgayGio(loiMoi.thoiGianKetThuc)],
                ['Địa điểm', loiMoi.tenPhongHop],
                ['Hình thức', HINH_THUC[loiMoi.loaiHinh]],
                ['Chủ trì', loiMoi.tenNguoiChuTri],
                ...(chiTiet.tenThuKyCuocHop ? [['Thư ký cuộc họp', chiTiet.tenThuKyCuocHop]] : []),
                ['Đơn vị chủ trì', chiTiet.phongBanChuTri],
              ]}
            />
          </section>
          <section className={LOP_THE + ' space-y-3'}>
            <TieuDeHoSo Icon={FileText}>Đề xuất cuộc họp</TieuDeHoSo>
            <ThongTin
              danhSach={[
                ['Người đề xuất', chiTiet.tenNguoiDeXuat],
                ['Phạm vi', PHAM_VI[chiTiet.phamVi]],
              ]}
            />
            <dl className="space-y-3">
              {[
                ['Mục đích', chiTiet.mucTieu],
                ['Kết quả kỳ vọng', chiTiet.ketQuaKyVong],
                ['Chương trình dự kiến', chiTiet.noiDungDuKien],
                ['Yêu cầu chuẩn bị trước', chiTiet.yeuCauChuanBi],
                ['Liên kết tài liệu', chiTiet.lienKetTaiLieu, true],
              ]
                .filter(([, noiDung]) => noiDung)
                .map(([ten, noiDung, laLienKet]) => (
                  <div key={ten}>
                    <dt className="text-sm font-semibold">{ten}</dt>
                    <dd className={LOP_CHU_PHU + ' mt-1 whitespace-pre-wrap wrap-anywhere'}>
                      {laLienKet ? <LienKetDeXuat noiDung={noiDung} /> : noiDung}
                    </dd>
                  </div>
                ))}
            </dl>
          </section>
          <div className="grid items-start gap-4 xl:grid-cols-2">
            <NhomTep ten="Tài liệu đề xuất" danhSach={chiTiet.deXuat} token={token} />
            <NhomTep ten="Tài liệu kế hoạch đã duyệt" danhSach={chiTiet.keHoach} token={token} />
          </div>
        </>
      )}
      {loiGui && (
        <p role="alert" className={LOP_LOI}>
          {loiGui}
        </p>
      )}
      {choPhanHoi && (
        <PhanHoiThamDu
          daXacNhan={daXacNhan}
          xacNhanTuChoi={xacNhanTuChoi}
          loiMoi={loiMoi}
          lyDo={lyDo}
          setLyDo={setLyDo}
          dangGui={dangGui}
          LOP_THAO_TAC={LOP_THAO_TAC}
          setXacNhanTuChoi={setXacNhanTuChoi}
          gui={gui}
        />
      )}
    </div>
  )
}

export { LichSuPhanHoi, ChiTietLoiMoi }
