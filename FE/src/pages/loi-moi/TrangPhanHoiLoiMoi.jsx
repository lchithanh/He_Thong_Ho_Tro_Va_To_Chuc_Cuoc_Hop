import NutBam from '../../components/giao-dien/NutBam.jsx'
import PhanHoiThamDu from './PhanHoiThamDu.jsx'
import DanhSachLoiMoi from './DanhSachLoiMoi.jsx'

import LienKetDeXuat from '../../components/LienKetDeXuat.jsx'
import { useEffect, useRef, useState } from 'react'
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left.mjs'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'

import FileText from 'lucide-react/dist/esm/icons/file-text.mjs'
import Mail from 'lucide-react/dist/esm/icons/mail.mjs'

import { NhanHoSo, TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import {
  khopTuKhoa,
  LOP_CHU_PHU,
  LOP_NOI,
  LOP_NUT_PHU,
  LOP_THE,
} from '../../components/giaoDienPhongHop.js'
import {
  layChiTietLoiMoi,
  layDanhSachLoiMoi,
  phanHoiLoiMoiCuocHop,
} from '../../api/thanhVienCuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import {
  trangThaiHienThi,
  khopLocLoiMoi,
  tenLoaiThamDu,
  coTheDoiPhanHoiLoiMoi,
} from '../../utils/trangThaiLichMoi.js'
import { dinhDangNgayGio, khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'
import { TheTepHoSo } from '../phong-hop/HoSoTaiLieuPhongHop.jsx'

const TRANG_THAI = {
  CHO_PHAN_HOI: { ten: 'Chờ phản hồi', mau: 'vang' },
  DA_XAC_NHAN: { ten: 'Đã xác nhận', mau: 'luc' },
  TU_CHOI: { ten: 'Đã từ chối', mau: 'do' },
  XIN_VANG: { ten: 'Đã báo xin vắng', mau: 'vang' },
  DA_HUY: { ten: 'Đã thu hồi', mau: 'do' },
  LICH_DA_HUY: { ten: 'Lịch đã hủy · Chờ lịch mới', mau: 'do' },
  CUOC_HOP_DA_HUY: { ten: 'Cuộc họp đã hủy', mau: 'do' },
  TAM_DUNG: { ten: 'Tạm dừng phản hồi', mau: 'vang' },
}
const HINH_THUC = { TRUC_TIEP: 'Trực tiếp', TRUC_TUYEN: 'Trực tuyến', KET_HOP: 'Kết hợp' }
const PHAM_VI = {
  NOI_BO: 'Nội bộ',
  LIEN_PHONG_BAN: 'Liên phòng ban',
  TOAN_CO_QUAN: 'Toàn cơ quan',
  BEN_NGOAI: 'Có khách bên ngoài',
}
const LOP_LOI = 'rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900'
const LOP_THAO_TAC = 'flex flex-wrap items-center gap-2'
const CAC_LOC = ['CHO_PHAN_HOI', 'DA_XAC_NHAN', 'TU_CHOI', 'TAM_DUNG', 'DA_HUY', 'tat-ca']
const DINH_DANG_GIO = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function CanhBaoHuyLich({ loiMoi }) {
  if (loiMoi.trangThaiCuocHop !== 'DA_HUY' && loiMoi.trangThaiLich !== 'DA_HUY') return null
  return (
    <div className="em-cancelled-notice" role="status">
      <strong>
        {loiMoi.trangThaiCuocHop === 'DA_HUY'
          ? 'Cuộc họp đã bị hủy.'
          : 'Lịch họp đã bị hủy. Vui lòng chờ lịch mới.'}
      </strong>
      {loiMoi.lyDoHuyLich && (
        <p className="whitespace-pre-wrap wrap-anywhere">Lý do: {loiMoi.lyDoHuyLich}</p>
      )}
      {loiMoi.thoiGianBatDau && <p>Lịch đã hủy: {moTaLich(loiMoi)}</p>}
    </div>
  )
}

function NhanLoiMoi({ trangThai, loaiPhanHoi }) {
  const nhan =
    TRANG_THAI[trangThai === 'TU_CHOI' && loaiPhanHoi === 'XIN_VANG' ? 'XIN_VANG' : trangThai]
  return nhan && <NhanHoSo mau={nhan.mau}>{nhan.ten}</NhanHoSo>
}

function NhanLoaiThamDu({ loai, chiTiet = false }) {
  const batBuoc = loai === 'BAT_BUOC'
  const namThongTin = loai === 'NAM_THONG_TIN'
  const ten = tenLoaiThamDu(loai)
  return (
    <div className={chiTiet ? 'rounded-xl border border-slate-200 p-3' : ''}>
      <NhanHoSo mau={batBuoc ? 'vang' : namThongTin ? 'xanh' : undefined}>{ten}</NhanHoSo>
      {chiTiet && (
        <p className={LOP_CHU_PHU + ' mt-2'}>
          {batBuoc
            ? 'Bạn là thành phần bắt buộc của cuộc họp. Nếu không thể tham dự, cần báo lý do cho thư ký và chủ trì.'
            : namThongTin
              ? 'Bạn được mời để nắm thông tin. Vui lòng xác nhận khả năng tham dự để thư ký chuẩn bị.'
              : 'Lời mời cũ chưa xác định được loại tham dự. Hãy liên hệ thư ký nếu cần làm rõ.'}
        </p>
      )}
    </div>
  )
}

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

function moTaLich(loiMoi) {
  const { thoiGianBatDau, thoiGianKetThuc } = loiMoi
  if (!thoiGianBatDau) return 'Chưa có lịch xác nhận'
  if (!thoiGianKetThuc) return dinhDangNgayGio(thoiGianBatDau)
  const cungNgay = thoiGianBatDau.slice(0, 10) === thoiGianKetThuc.slice(0, 10)
  const ketThuc = cungNgay
    ? DINH_DANG_GIO.format(new Date(thoiGianKetThuc))
    : dinhDangNgayGio(thoiGianKetThuc)
  return `${dinhDangNgayGio(thoiGianBatDau)} – ${ketThuc}`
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

export default function PhanHoiLoiMoi({ token, dichThongBao }) {
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [dangDoi, setDangDoi] = useState(null)
  const [loiDoi, setLoiDoi] = useState('')
  const [locLoai, setLocLoai] = useState('')
  const [loi, setLoi] = useState('')
  const [lanTai, setLanTai] = useState(0)
  const [boLoc, setBoLoc] = useState(dichThongBao?.cuocHopId != null ? 'tat-ca' : 'CHO_PHAN_HOI')
  const [dangXem, setDangXem] = useState(null)
  const daMoDichThongBao = useRef(false)
  const [tuKhoa, setTuKhoa] = useState('')
  const [khoangNgay, setKhoangNgay] = useState({})
  const [thongBao, setThongBao] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    layDanhSachLoiMoi(token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setDanhSach(duLieu)
        setLoi('')
        if (!daMoDichThongBao.current && dichThongBao?.cuocHopId != null) {
          daMoDichThongBao.current = true
          const muc = duLieu.find(
            (item) => String(item.cuocHopId) === String(dichThongBao.cuocHopId),
          )
          if (muc?.coTheXemChiTiet && !dichThongBao.daHuy) setDangXem({ loai: 'loi-moi', muc })
          else if (muc) setBoLoc('tat-ca')
          else if (!dichThongBao.daHuy)
            setThongBao('Lời mời này không còn hiệu lực hoặc không dành cho tài khoản của bạn.')
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoi(error.message)
      })
    return () => controller.abort()
  }, [token, phienDongBo, lanTai, dichThongBao?.cuocHopId])

  function moTrang(muc) {
    setDangXem(muc)
    setThongBao('')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  function daPhanHoi(cuocHopId, thamDu, truoc) {
    const trangThaiMoi = thamDu ? 'DA_XAC_NHAN' : 'TU_CHOI'
    setDanhSach((ds) =>
      ds?.map((muc) =>
        muc.cuocHopId === cuocHopId ? { ...muc, trangThaiMoi, coTheXemChiTiet: thamDu } : muc,
      ),
    )
    setBoLoc(trangThaiMoi)
    setThongBao(
      thamDu
        ? 'Đã xác nhận tham gia cuộc họp.'
        : truoc === 'DA_XAC_NHAN'
          ? 'Đã báo xin vắng cho thư ký và chủ trì.'
          : 'Đã từ chối lời mời và gửi lý do.',
    )
    if (!thamDu) setDangXem(null)
    window.scrollTo({ top: 0, behavior: 'instant' })
    setLanTai((lan) => lan + 1)
  }

  async function xacNhanLai(muc) {
    if (dangDoi != null || !window.confirm('Xác nhận bạn có thể tham dự cuộc họp này?')) return
    setDangDoi(muc.cuocHopId)
    setLoiDoi('')
    try {
      await phanHoiLoiMoiCuocHop(muc.cuocHopId, true, token, null, muc.phienBanLoiMoi)
      daPhanHoi(muc.cuocHopId, true, 'TU_CHOI')
    } catch (err) {
      setLoiDoi(err.message)
      setLanTai((lan) => lan + 1)
    } finally {
      setDangDoi(null)
    }
  }

  const thongBaoPhanHoi = thongBao && (
    <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-900">
      {thongBao}
    </p>
  )
  if (dangXem?.loai === 'loi-moi') {
    return (
      <div className="space-y-4">
        {thongBaoPhanHoi}
        <ChiTietLoiMoi
          key={dangXem.muc.cuocHopId}
          loiMoiBanDau={
            danhSach?.find((muc) => muc.cuocHopId === dangXem.muc.cuocHopId) ?? dangXem.muc
          }
          token={token}
          phienDongBo={phienDongBo}
          onPhanHoi={daPhanHoi}
          onQuayLai={() => moTrang(null)}
        />
      </div>
    )
  }
  const daLoc = danhSach?.filter(
    (muc) =>
      khopLocLoiMoi(muc, boLoc) &&
      (!locLoai || (muc.loaiThamDu ?? 'CHUA_PHAN_LOAI') === locLoai) &&
      khopTuKhoa(muc.tieuDe, tuKhoa) &&
      khopKhoangNgay(muc.thoiGianBatDau, khoangNgay),
  )
  return (
    <div className="space-y-4">
      {thongBaoPhanHoi}
      {dichThongBao?.daHuy && (
        <div role="status" className="em-cancelled-notice whitespace-pre-wrap wrap-anywhere">
          <strong>Thông báo thay đổi lịch</strong>
          <p>{dichThongBao.noiDung}</p>
        </div>
      )}
      <DanhSachLoiMoi
        setLanTai={setLanTai}
        CAC_LOC={CAC_LOC}
        boLoc={boLoc}
        setBoLoc={setBoLoc}
        TRANG_THAI={TRANG_THAI}
        danhSach={danhSach}
        tuKhoa={tuKhoa}
        setTuKhoa={setTuKhoa}
        locLoai={locLoai}
        setLocLoai={setLocLoai}
        khoangNgay={khoangNgay}
        setKhoangNgay={setKhoangNgay}
        loi={loi}
        LOP_LOI={LOP_LOI}
        loiDoi={loiDoi}
        daLoc={daLoc}
        dichThongBao={dichThongBao}
        NhanLoiMoi={NhanLoiMoi}
        NhanLoaiThamDu={NhanLoaiThamDu}
        LichSuPhanHoi={LichSuPhanHoi}
        CanhBaoHuyLich={CanhBaoHuyLich}
        moTaLich={moTaLich}
        HINH_THUC={HINH_THUC}
        dangDoi={dangDoi}
        xacNhanLai={xacNhanLai}
        moTrang={moTrang}
      />
    </div>
  )
}
