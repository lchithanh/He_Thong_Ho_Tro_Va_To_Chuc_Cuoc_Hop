import { TEN_HINH_THUC } from '../../utils/nhanCuocHop.js'
import DauTrangPhongHop from './DauTrangPhongHop.jsx'
import DieuHuongPhongHop from './DieuHuongPhongHop.jsx'
import DieuHanhPhongHop from './DieuHanhPhongHop.jsx'
import NoiDungPhongHop from './NoiDungPhongHop.jsx'
import DieuHanhKhach from '../../components/DieuHanhKhach.jsx'

import { docNhap, khoaNhap } from '../../features/ghi-chu/nhapSoTay.js'
import TheoDoiThongBaoHop from './TheoDoiThongBaoHop.jsx'
import GiaHanCuocHop from './GiaHanCuocHop.jsx'
import { useTyLeHop } from '../thamdu/useTyLeHop.js'
import { danhSachDiemDanh, tongHopDiemDanh } from '../thamdu/dieuHanh.js'
import { TrinhChieu, TyLeTrucTiep } from './DieuHanhTrucTiep.jsx'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left.mjs'
import Award from 'lucide-react/dist/esm/icons/award.mjs'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import FileSignature from 'lucide-react/dist/esm/icons/file-signature.mjs'
import NotebookPen from 'lucide-react/dist/esm/icons/notebook-pen.mjs'

import Users from 'lucide-react/dist/esm/icons/users.mjs'
import Vote from 'lucide-react/dist/esm/icons/vote.mjs'
import { ketThucCuocHop, layDieuKienKetThuc } from '../../api/cuocHopApi.js'
import { layPhongHop, layThanhVienCuocHop, thamGiaCuocHop } from '../../api/thanhVienCuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'

import TheoDoiTyLeThamDu from '../loi-moi/TheoDoiTyLeThamDu.jsx'

const LOP_NUT =
  'rounded-lg bg-blue-800 phong-toi:bg-phong-nut px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 phong-toi:enabled:hover:bg-phong-nut-hover disabled:opacity-60'
const LOP_KHUNG =
  'min-w-0 overflow-hidden rounded-2xl border border-slate-200 phong-toi:border-phong-vien bg-white phong-toi:bg-phong-mat shadow-sm'
const LOP_FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 phong-toi:focus-visible:outline-phong-focus'
const LOP_NHAN =
  'inline-flex w-fit items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold'
const MAU_DIEM_DANH = {
  tot: 'bg-green-100 text-green-800',
  loi: 'bg-rose-100 text-rose-800',
  'chu-y': 'bg-amber-100 text-amber-900',
  thuong: 'bg-slate-100 text-slate-700',
}
const CAC_MUC = [
  { id: 'noi-dung', ten: 'Tổng quan', Icon: CalendarDays },
  { id: 'ghi-chu', ten: 'Sổ thư ký', Icon: NotebookPen },
  { id: 'diem-danh', ten: 'Điểm danh', tacVuChuTri: 'Xem điểm danh', Icon: Users },
  { id: 'bieu-quyet', ten: 'Biểu quyết', tacVuChuTri: 'Quản lý biểu quyết', Icon: Vote },
  { id: 'bau-chon', ten: 'Bầu chọn', tacVuChuTri: 'Quản lý bầu chọn', Icon: Award },
  { id: 'nghi-quyet', ten: 'Nghị quyết', tacVuChuTri: 'Quản lý nghị quyết', Icon: FileSignature },
  { id: 'tai-lieu', ten: 'Hồ sơ và tài liệu', Icon: FileSignature },
]

const TRANG_THAI_DIEM_DANH = {
  CO_MAT: { ten: 'Có mặt', mau: 'tot' },
  VANG_MAT: { ten: 'Vắng mặt', mau: 'loi' },
  DA_ROI: { ten: 'Đã rời họp', mau: 'chu-y' },
}
const VAI_TRO_TAI_HOP = { CHU_TRI: 'Chủ trì', THU_KY: 'Thư ký', THAM_DU: 'Thành viên' }

function TrangThaiThanhVien({ thongKe, moDanhSach }) {
  return (
    <aside
      className={LOP_KHUNG + ' min-[1050px]:sticky min-[1050px]:top-30'}
      aria-labelledby="trang-thai-thanh-vien"
    >
      <div className="flex items-start gap-3 border-b border-slate-200 phong-toi:border-phong-vien p-4">
        <Users
          size={21}
          className="mt-0.5 shrink-0 text-blue-800 phong-toi:text-phong-xanh"
          aria-hidden="true"
        />
        <div className="grow">
          <h3 id="trang-thai-thanh-vien" className="font-bold">
            Thành viên nội bộ
          </h3>
          <p className="mt-1 text-xs text-slate-600 phong-toi:text-phong-chu-phu">
            {thongKe.coMat}/{thongKe.tong} đang có mặt
          </p>
        </div>
        <button
          type="button"
          onClick={moDanhSach}
          className={`shrink-0 whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold text-blue-800 phong-toi:text-phong-xanh hover:underline ${LOP_FOCUS}`}
        >
          Điểm danh
        </button>
      </div>
      {thongKe.danhSach.length === 0 && (
        <p className="p-4 text-sm text-slate-600 phong-toi:text-phong-chu-phu">
          Chưa có thành viên tham dự.
        </p>
      )}
      <ul
        className="max-h-[29rem] divide-y overflow-y-auto [scrollbar-gutter:stable] divide-slate-200 phong-toi:divide-phong-vien"
        tabIndex={thongKe.danhSach.length > 7 ? 0 : undefined}
        aria-label="Danh sách điểm danh"
      >
        {thongKe.danhSach.map((thanhVien) => {
          const trangThai = TRANG_THAI_DIEM_DANH[thanhVien.trangThaiHienDien] ?? {
            ten: 'Chưa điểm danh',
            mau: 'thuong',
          }
          return (
            <li
              key={thanhVien.nguoiDungId}
              className="flex items-center justify-between gap-3 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="wrap-anywhere text-sm font-semibold">{thanhVien.hoTen}</p>
                <p className="mt-0.5 wrap-anywhere text-xs text-slate-600 phong-toi:text-phong-chu-phu">
                  {[
                    thanhVien.vaiTroHienHanh || VAI_TRO_TAI_HOP[thanhVien.vaiTroTaiCuocHop],
                    thanhVien.tenPhongBan,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              <span className={`${LOP_NHAN} shrink-0 ${MAU_DIEM_DANH[trangThai.mau]}`}>
                {trangThai.ten}
              </span>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}

/** Màn hình bao quanh các khu vực điều hành và tài liệu của một phòng họp. */
export default function PhongCuocHop({
  cuocHopId,
  nguoiDung,
  onQuayLai,
  onDaKetThuc,
  onMoHoSo,
  onMoThongBao,
  chiXemHoSo = false,
  mucBanDau,
  onChonMuc,
  soViec = {},
}) {
  const { token } = nguoiDung
  const phienDongBo = useDongBoDuLieu()
  const [hop, setHop] = useState(null)
  const [trinhChieu, setTrinhChieu] = useState(false)
  const [hienDieuHanh, setHienDieuHanh] = useState(false)
  const [loiTai, setLoiTai] = useState('')
  const [loiLuu, setLoiLuu] = useState('')
  const [baoCaoKetThuc, setBaoCaoKetThuc] = useState(null)
  const [loiTaiPhien, setLoiTaiPhien] = useState('')
  const [phienDangMo, setPhienDangMo] = useState(null)
  const [thaoTac, setThaoTac] = useState(null)
  const [xacNhanKetThuc, setXacNhanKetThuc] = useState(false)
  const [ghiChuChuaLuu, setGhiChuChuaLuu] = useState(
    () => !!docNhap(khoaNhap(nguoiDung.nguoiDungId, cuocHopId)),
  )
  const [lanKiemTra, setLanKiemTra] = useState(0)
  const khoaThaoTac = useRef(false)
  const [mucNoiBo, setMucNoiBo] = useState(mucBanDau ?? '')
  const muc = onChonMuc ? (mucBanDau ?? '') : mucNoiBo
  const [lanTai, setLanTai] = useState(0)
  const [thongKePhong, setThongKePhong] = useState(null)
  const [loiThanhVien, setLoiThanhVien] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    layPhongHop(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        if (duLieu.trangThai === 'DA_KET_THUC' && !chiXemHoSo) {
          onDaKetThuc(duLieu)
          return
        }
        setHop(duLieu)
        setLoiTai('')
      })
      .catch((loi) => {
        if (controller.signal.aborted) return
        if ([403, 404, 409].includes(loi.status)) setHop(null)
        setLoiTai(loi.message)
      })
    return () => controller.abort()
  }, [cuocHopId, token, phienDongBo, lanTai, onDaKetThuc, chiXemHoSo])

  async function xuLy(loai) {
    if (khoaThaoTac.current || (loai === 'ket-thuc' && laThuKy && ghiChuChuaLuu)) return
    khoaThaoTac.current = true
    setLoiLuu('')
    setThaoTac(loai)
    try {
      if (loai === 'tham-gia') {
        const ketQua = await thamGiaCuocHop(cuocHopId, token)
        setHop(
          (hienTai) =>
            hienTai && {
              ...hienTai,
              thoiGianTuDiemDanh: ketQua.thoiGianDiemDanh,
            },
        )
      } else {
        await ketThucCuocHop(cuocHopId, token)
      }
      setLanTai((lan) => lan + 1)
    } catch (loi) {
      setLoiLuu(loi.message)
      if (loi.status === 409) setLanTai((lan) => lan + 1)
    } finally {
      khoaThaoTac.current = false
      setThaoTac(null)
    }
  }

  const dangHop = hop?.trangThai === 'DANG_DIEN_RA'
  const laThuKy = hop?.laThuKyToChuc
  const laChuTri = hop?.laChuTri
  const laNguoiDieuHanh = laThuKy || laChuTri
  const daRoi = Boolean(hop?.thoiGianRoiCuocHop)
  const daTuDiemDanh = Boolean(hop?.thoiGianTuDiemDanh)
  const choThamGia = dangHop && !chiXemHoSo && !daRoi && !daTuDiemDanh
  const coMat = hop?.trangThaiThamDu === 'CO_MAT' && !daRoi
  const vaiTro = laChuTri ? 'Chủ trì' : laThuKy ? 'Thư ký tổ chức' : 'Thành viên'
  const theoDoi = dangHop && laNguoiDieuHanh && !chiXemHoSo
  const tyLe = useTyLeHop(cuocHopId, token, theoDoi, phienDongBo, lanTai)
  const danhSachGoc = thongKePhong?.cuocHopId === cuocHopId ? thongKePhong.danhSach : null
  const ketQuaDiemDanh = danhSachGoc && danhSachDiemDanh(tyLe, danhSachGoc)
  const thongKe =
    laNguoiDieuHanh && ketQuaDiemDanh
      ? { ...tongHopDiemDanh(ketQuaDiemDanh.hienHanh), danhSach: ketQuaDiemDanh.hienHanh }
      : null

  useEffect(() => {
    if (!laNguoiDieuHanh || chiXemHoSo) return undefined
    let controller
    function tai() {
      controller?.abort()
      const req = new AbortController()
      controller = req
      layThanhVienCuocHop(cuocHopId, token, req.signal)
        .then((danhSach) => {
          if (!req.signal.aborted) {
            setThongKePhong({ cuocHopId, danhSach })
            setLoiThanhVien('')
          }
        })
        .catch((loi) => {
          if (!req.signal.aborted) {
            setThongKePhong(null)
            setLoiThanhVien(loi.message)
          }
        })
    }
    tai()
    const timer = setInterval(tai, 15000)
    return () => {
      controller?.abort()
      clearInterval(timer)
    }
  }, [cuocHopId, token, laNguoiDieuHanh, phienDongBo, lanTai, chiXemHoSo])

  const cacMuc = hop
    ? CAC_MUC.filter(({ id }) => {
        if (chiXemHoSo) return id === 'tai-lieu'
        if (id === 'ghi-chu') return laThuKy && dangHop
        if (id === 'diem-danh') return laNguoiDieuHanh
        if (id === 'bieu-quyet') return laChuTri || coMat
        if (id === 'bau-chon') return laNguoiDieuHanh || coMat
        if (id === 'nghi-quyet') return laNguoiDieuHanh || coMat
        return true
      })
    : []
  const mucHienTai =
    cacMuc.find(({ id }) => id === muc) ??
    CAC_MUC.find(
      ({ id }) => id === (chiXemHoSo ? 'tai-lieu' : laThuKy && dangHop ? 'diem-danh' : 'noi-dung'),
    )
  const IconMuc = mucHienTai.Icon
  const cheDoSoTay = mucHienTai.id === 'ghi-chu' && laThuKy && dangHop && !chiXemHoSo
  const hienThanhVien = thongKe && ['noi-dung', 'bieu-quyet', 'bau-chon'].includes(mucHienTai.id)

  const mucQuyetDinh = cacMuc.filter((m) => ['bieu-quyet', 'bau-chon', 'nghi-quyet'].includes(m.id))
  const cacNhom = cacMuc.filter((m) => !mucQuyetDinh.includes(m))
  if (mucQuyetDinh.length)
    cacNhom.splice(
      cacNhom.findIndex((m) => m.id === 'tai-lieu'),
      0,
      { id: 'quyet-dinh', ten: 'Biểu quyết & bầu chọn', Icon: Vote },
    )
  const nhomHienTai = mucQuyetDinh.some((m) => m.id === mucHienTai.id)
    ? 'quyet-dinh'
    : mucHienTai.id
  function chonNhom(id) {
    chonMuc(
      id === 'quyet-dinh'
        ? nhomHienTai === 'quyet-dinh'
          ? mucHienTai.id
          : mucQuyetDinh[0].id
        : id,
    )
  }

  // Lưu tọa độ cuộn khi đổi mục; quay lại mục dài không phải cuộn lại từ đầu.
  const viTriMuc = useRef(new Map())
  const lanCuon = useRef(window.scrollY)
  useEffect(() => {
    const luu = () => {
      lanCuon.current = window.scrollY
      viTriMuc.current.set(mucHienTai.id, window.scrollY)
    }
    window.addEventListener('scroll', luu, { passive: true })
    return () => window.removeEventListener('scroll', luu)
  }, [mucHienTai.id])
  const mucTruoc = useRef(mucHienTai.id)
  useLayoutEffect(() => {
    if (mucTruoc.current === mucHienTai.id) return
    mucTruoc.current = mucHienTai.id
    const y = viTriMuc.current.get(mucHienTai.id) ?? lanCuon.current
    if (y > 0) window.scrollTo({ top: y, behavior: 'instant' })
  }, [mucHienTai.id])

  function chonMuc(id) {
    setPhienDangMo(null)
    const tab = id === 'ke-hoach-tai-lieu' ? 'tai-lieu' : id
    viTriMuc.current.set(mucHienTai.id, window.scrollY)
    lanCuon.current = window.scrollY
    if (onChonMuc) onChonMuc(tab)
    else setMucNoiBo(tab)
  }

  useEffect(() => {
    if (!xacNhanKetThuc || !laNguoiDieuHanh || !dangHop) return undefined
    const controller = new AbortController()
    setBaoCaoKetThuc(null)
    setLoiTaiPhien('')
    layDieuKienKetThuc(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setBaoCaoKetThuc(duLieu)
          setLoiTaiPhien('')
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setLoiTaiPhien(error.message)
          setBaoCaoKetThuc(null)
        }
      })
    return () => controller.abort()
  }, [xacNhanKetThuc, laNguoiDieuHanh, dangHop, cuocHopId, token, phienDongBo, lanTai, lanKiemTra])

  useEffect(() => {
    if (!phienDangMo) return undefined
    let frame = null
    let frame2 = null
    const timPhien = () =>
      document.querySelector(`[data-muc-phong]:not([hidden]) [id="${phienDangMo}"]`)
    const duaDenPhien = () => {
      if (frame !== null || frame2 !== null || !timPhien()) return
      // Cho bộ lọc và phân trang hoàn tất render trước khi cuộn đến phiên.
      frame = requestAnimationFrame(() => {
        frame = null
        frame2 = requestAnimationFrame(() => {
          frame2 = null
          const el = timPhien()
          if (!el) return
          theoDoi.disconnect()
          el.scrollIntoView({ block: 'start' })
          el.focus({ preventScroll: true })
          setPhienDangMo(null)
        })
      })
    }
    const theoDoi = new MutationObserver(duaDenPhien)
    const khung = document.getElementById('noi-dung-muc-phong-hop')
    if (khung)
      theoDoi.observe(khung, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['hidden'],
      })
    duaDenPhien()
    return () => {
      theoDoi.disconnect()
      if (frame !== null) cancelAnimationFrame(frame)
      if (frame2 !== null) cancelAnimationFrame(frame2)
    }
  }, [phienDangMo, mucHienTai.id])

  function moPhien(phien) {
    setXacNhanKetThuc(false)
    setLoiLuu('')
    chonMuc(phien.loai === 'bieu-quyet' ? 'bieu-quyet' : 'bau-chon')
    setPhienDangMo(`${phien.loai}-${phien.id}`)
  }

  return (
    <div
      className={
        'em-live em-live-reference phong-hop min-h-[var(--chieu-cao-khong-gian,100dvh)]' +
        (cheDoSoTay ? ' em-live-compact' : ' em-live-standard')
      }
    >
      {trinhChieu && dangHop && (
        <TrinhChieu hop={hop} bc={tyLe} dong={() => setTrinhChieu(false)} />
      )}
      <div className="min-w-0">
        {!cheDoSoTay && (
          <div className="em-live-backbar">
            <button type="button" className="em-live-back" onClick={onQuayLai}>
              <ArrowLeft size={16} aria-hidden="true" />{' '}
              {chiXemHoSo ? 'Quay lại hồ sơ' : 'Rời phòng họp'}
            </button>
            <span className="em-live-section-label" title={`Mã cuộc họp: ${cuocHopId}`}>
              PHÒNG CUỘC HỌP
            </span>
          </div>
        )}
        <div className="em-live-navigation">
          <DauTrangPhongHop
            cheDoSoTay={cheDoSoTay}
            onQuayLai={onQuayLai}
            hop={hop}
            LOP_NHAN={LOP_NHAN}
            dangHop={dangHop}
            chiXemHoSo={chiXemHoSo}
            token={token}
            onMoThongBao={onMoThongBao}
            nguoiDung={nguoiDung}
            vaiTro={vaiTro}
          />
          <DieuHuongPhongHop
            cacNhom={cacNhom}
            nhomHienTai={nhomHienTai}
            chonNhom={chonNhom}
            mucQuyetDinh={mucQuyetDinh}
            soViec={soViec}
          />
        </div>

        <main
          className={
            cheDoSoTay
              ? 'min-w-0 space-y-2 px-2 py-2 sm:px-3'
              : 'mx-auto max-w-[124rem] space-y-5 px-4 py-5 sm:px-6 lg:px-8'
          }
        >
          {laNguoiDieuHanh && <TheoDoiThongBaoHop cuocHopId={cuocHopId} token={token} />}
          {dangHop && !chiXemHoSo && (
            <GiaHanCuocHop
              cuocHopId={cuocHopId}
              token={token}
              phienDongBo={phienDongBo}
              onCapNhat={() => setLanTai((n) => n + 1)}
            />
          )}
          {theoDoi && <DieuHanhKhach hop={cuocHopId} token={token} />}
          {theoDoi && (
            <TyLeTrucTiep
              bc={tyLe}
              danhSach={thongKe?.danhSach}
              cuocHopId={cuocHopId}
              token={token}
              phienDongBo={phienDongBo}
              lanTai={lanTai}
              taiLai={() => setLanTai((n) => n + 1)}
            />
          )}
          {loiTai && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 phong-toi:border-phong-vien-do bg-rose-50 phong-toi:bg-phong-nhan-do p-4 text-sm text-rose-900 phong-toi:text-phong-do"
            >
              {loiTai}
            </p>
          )}
          {!hop && !loiTai && (
            <p role="status" className={LOP_KHUNG + ' p-4'}>
              Đang mở phòng họp…
            </p>
          )}
          {hop && (
            <>
              <div
                className={
                  cheDoSoTay
                    ? 'border border-slate-200 phong-toi:border-phong-vien bg-white phong-toi:bg-phong-mat'
                    : 'contents'
                }
              >
                {cheDoSoTay && (
                  <button
                    type="button"
                    aria-expanded={hienDieuHanh || xacNhanKetThuc || !!loiLuu}
                    onClick={() => setHienDieuHanh((v) => !v)}
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-semibold text-slate-500 phong-toi:text-phong-chu-phu"
                  >
                    <span>Thông tin & điều hành cuộc họp</span>
                    <span>{hienDieuHanh || xacNhanKetThuc || loiLuu ? '−' : '+'}</span>
                  </button>
                )}
                <DieuHanhPhongHop
                  cheDoSoTay={cheDoSoTay}
                  hienDieuHanh={hienDieuHanh}
                  xacNhanKetThuc={xacNhanKetThuc}
                  loiLuu={loiLuu}
                  LOP_KHUNG={LOP_KHUNG}
                  mucHienTai={mucHienTai}
                  hop={hop}
                  TEN_HINH_THUC={TEN_HINH_THUC}
                  chiXemHoSo={chiXemHoSo}
                  dangHop={dangHop}
                  daRoi={daRoi}
                  coMat={coMat}
                  daTuDiemDanh={daTuDiemDanh}
                  choThamGia={choThamGia}
                  LOP_NUT={LOP_NUT}
                  thaoTac={thaoTac}
                  xuLy={xuLy}
                  setTrinhChieu={setTrinhChieu}
                  laNguoiDieuHanh={laNguoiDieuHanh}
                  setBaoCaoKetThuc={setBaoCaoKetThuc}
                  setLoiTaiPhien={setLoiTaiPhien}
                  setXacNhanKetThuc={setXacNhanKetThuc}
                  baoCaoKetThuc={baoCaoKetThuc}
                  loiTaiPhien={loiTaiPhien}
                  laThuKy={laThuKy}
                  ghiChuChuaLuu={ghiChuChuaLuu}
                  laChuTri={laChuTri}
                  moPhien={moPhien}
                  chonMuc={chonMuc}
                  setLanKiemTra={setLanKiemTra}
                />
              </div>

              {laNguoiDieuHanh && !dangHop && (
                <TheoDoiTyLeThamDu
                  key={cuocHopId}
                  cuocHopId={cuocHopId}
                  token={token}
                  daKetThuc={!dangHop}
                  gon={cheDoSoTay}
                />
              )}

              <div
                className={
                  hienThanhVien
                    ? 'grid grid-cols-1 items-start gap-5 min-[1050px]:grid-cols-[minmax(0,1fr)_minmax(18rem,32%)]'
                    : undefined
                }
              >
                <NoiDungPhongHop
                  cheDoSoTay={cheDoSoTay}
                  LOP_KHUNG={LOP_KHUNG}
                  IconMuc={IconMuc}
                  mucHienTai={mucHienTai}
                  nhomHienTai={nhomHienTai}
                  mucQuyetDinh={mucQuyetDinh}
                  chonMuc={chonMuc}
                  soViec={soViec}
                  hop={hop}
                  chiXemHoSo={chiXemHoSo}
                  coMat={coMat}
                  dangHop={dangHop}
                  token={token}
                  cuocHopId={cuocHopId}
                  cacMuc={cacMuc}
                  laNguoiDieuHanh={laNguoiDieuHanh}
                  onMoHoSo={onMoHoSo}
                  laThuKy={laThuKy}
                  nguoiDung={nguoiDung}
                  setGhiChuChuaLuu={setGhiChuChuaLuu}
                  thongKe={thongKe}
                  laChuTri={laChuTri}
                  theoDoi={theoDoi}
                  danhSachGoc={danhSachGoc}
                  tyLe={tyLe}
                  loiThanhVien={loiThanhVien}
                  setLanTai={setLanTai}
                  phienDangMo={phienDangMo}
                />
                {hienThanhVien && (
                  <TrangThaiThanhVien thongKe={thongKe} moDanhSach={() => chonMuc('diem-danh')} />
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
