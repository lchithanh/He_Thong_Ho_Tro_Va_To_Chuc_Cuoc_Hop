import TheoDoiThongBaoHop from './TheoDoiThongBaoHop.jsx'
import GiaHanCuocHop from './GiaHanCuocHop.jsx'
import { useTyLeHop } from './useTyLeHop.js'
import { danhSachDiemDanh, tongHopDiemDanh } from './dieuHanh.js'
import { ThoiLuong, TrinhChieu, TyLeTrucTiep } from './DieuHanhTrucTiep.jsx'
import HopThongBao from '../../components/HopThongBao.jsx'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MucPhongDaMo } from '../../components/MucPhongDaMo.jsx'
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left.mjs'
import Award from 'lucide-react/dist/esm/icons/award.mjs'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import FileSignature from 'lucide-react/dist/esm/icons/file-signature.mjs'
import NotebookPen from 'lucide-react/dist/esm/icons/notebook-pen.mjs'
import MapPin from 'lucide-react/dist/esm/icons/map-pin.mjs'
import Square from 'lucide-react/dist/esm/icons/square.mjs'
import Users from 'lucide-react/dist/esm/icons/users.mjs'
import Vote from 'lucide-react/dist/esm/icons/vote.mjs'
import { ketThucCuocHop, layDieuKienKetThuc } from '../../api/cuocHopApi.js'
import { layPhongHop, layThanhVienCuocHop, thamGiaCuocHop } from '../../api/thanhVienCuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import TaoBieuQuyet from '../pheduyet/TaoBieuQuyet.jsx'
import TheoDoiTyLeThamDu from '../thuky/TheoDoiTyLeThamDu.jsx'
import KhachNgoaiCuocHop from '../thuky/KhachNgoaiCuocHop.jsx'
import DiemDanhThuKy from '../thuky/DiemDanhThuKy.jsx'
import GhiChuCuocHop from '../thuky/GhiChuCuocHop.jsx'
import BauChonCuocHop from './BauChonCuocHop.jsx'
import NghiQuyetCuocHop from './NghiQuyetCuocHop.jsx'
import BieuQuyetThamDu from './BieuQuyetThamDu.jsx'
import HoSoTaiLieuPhongHop from './HoSoTaiLieuPhongHop.jsx'

const LOP_NUT = 'rounded-lg bg-blue-800 phong-toi:bg-phong-nut px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 phong-toi:enabled:hover:bg-phong-nut-hover disabled:opacity-60'
const LOP_KHUNG = 'min-w-0 overflow-hidden rounded-2xl border border-slate-200 phong-toi:border-phong-vien bg-white phong-toi:bg-phong-mat shadow-sm'
const LOP_FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 phong-toi:focus-visible:outline-phong-focus'
const LOP_NHAN = 'inline-flex w-fit items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold'
const MAU_DIEM_DANH = {
  tot: 'bg-green-100 text-green-800',
  loi: 'bg-rose-100 text-rose-800',
  'chu-y': 'bg-amber-100 text-amber-900',
  thuong: 'bg-slate-100 text-slate-700',
}
const TEN_HINH_THUC = { TRUC_TIEP: 'Trực tiếp', TRUC_TUYEN: 'Trực tuyến' }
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
    <aside className={LOP_KHUNG + ' min-[1050px]:sticky min-[1050px]:top-30'} aria-labelledby="trang-thai-thanh-vien">
      <div className="flex items-start gap-3 border-b border-slate-200 phong-toi:border-phong-vien p-4">
        <Users size={21} className="mt-0.5 shrink-0 text-blue-800 phong-toi:text-phong-xanh" aria-hidden="true" />
        <div className="grow">
          <h3 id="trang-thai-thanh-vien" className="font-bold">Thành viên nội bộ</h3>
          <p className="mt-1 text-xs text-slate-600 phong-toi:text-phong-chu-phu">{thongKe.coMat}/{thongKe.tong} đang có mặt</p>
        </div>
        <button type="button" onClick={moDanhSach}
          className={`shrink-0 whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold text-blue-800 phong-toi:text-phong-xanh hover:underline ${LOP_FOCUS}`}>
          Điểm danh
        </button>
      </div>
      {thongKe.danhSach.length === 0 && (
        <p className="p-4 text-sm text-slate-600 phong-toi:text-phong-chu-phu">Chưa có thành viên tham dự.</p>
      )}
      <ul className="max-h-[29rem] divide-y overflow-y-auto [scrollbar-gutter:stable] divide-slate-200 phong-toi:divide-phong-vien" tabIndex={thongKe.danhSach.length > 7 ? 0 : undefined}
        aria-label="Danh sách điểm danh">
        {thongKe.danhSach.map((thanhVien) => {
          const trangThai = TRANG_THAI_DIEM_DANH[thanhVien.trangThaiHienDien]
            ?? { ten: 'Chưa điểm danh', mau: 'thuong' }
          return (
            <li key={thanhVien.nguoiDungId} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="wrap-anywhere text-sm font-semibold">{thanhVien.hoTen}</p>
                <p className="mt-0.5 wrap-anywhere text-xs text-slate-600 phong-toi:text-phong-chu-phu">
                  {[thanhVien.vaiTroHienHanh || VAI_TRO_TAI_HOP[thanhVien.vaiTroTaiCuocHop], thanhVien.tenPhongBan].filter(Boolean).join(' · ')}
                </p>
              </div>
              <span className={`${LOP_NHAN} shrink-0 ${MAU_DIEM_DANH[trangThai.mau]}`}>{trangThai.ten}</span>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}

export default function PhongCuocHop({ cuocHopId, nguoiDung, onQuayLai, onDaKetThuc, onMoHoSo, onMoThongBao, chiXemHoSo = false, mucBanDau, onChonMuc, soViec = {} }) {
  const { token } = nguoiDung
  const phienDongBo = useDongBoDuLieu()
  const [hop, setHop] = useState(null)
  const [trinhChieu, setTrinhChieu] = useState(false)
  const [hienDieuHanh, setHienDieuHanh] = useState(false)
  const [loiTai, setLoiTai] = useState('')
  const [loiLuu, setLoiLuu] = useState('')
  const [baoCaoKetThuc, setBaoCaoKetThuc] = useState(null)
  const phienCanDong = baoCaoKetThuc?.phienCanDong
  const [loiTaiPhien, setLoiTaiPhien] = useState('')
  const [phienDangMo, setPhienDangMo] = useState(null)
  const [thaoTac, setThaoTac] = useState(null)
  const [xacNhanKetThuc, setXacNhanKetThuc] = useState(false)
  const [daDoiChieuNoiDung, setDaDoiChieuNoiDung] = useState(false)
  const [mucNoiBo, setMucNoiBo] = useState(mucBanDau ?? '')
  const muc = onChonMuc ? mucBanDau ?? '' : mucNoiBo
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
    setLoiLuu('')
    setThaoTac(loai)
    try {
      if (loai === 'tham-gia') {
        const ketQua = await thamGiaCuocHop(cuocHopId, token)
        setHop((hienTai) => hienTai && {
          ...hienTai, thoiGianTuDiemDanh: ketQua.thoiGianDiemDanh,
        })
      } else {
        await ketThucCuocHop(cuocHopId, token)
      }
      setLanTai((lan) => lan + 1)
    } catch (loi) {
      setLoiLuu(loi.message)
      if (loi.status === 409) setLanTai((lan) => lan + 1)
    } finally {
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
  const thongKe = laNguoiDieuHanh && ketQuaDiemDanh ? { ...tongHopDiemDanh(ketQuaDiemDanh.hienHanh), danhSach: ketQuaDiemDanh.hienHanh } : null

  useEffect(() => {
    if (!laNguoiDieuHanh || chiXemHoSo) return undefined
    let controller
    function tai() {
      controller?.abort()
      const req = new AbortController()
      controller = req
      layThanhVienCuocHop(cuocHopId, token, req.signal)
        .then(danhSach => {
          if (!req.signal.aborted) { setThongKePhong({cuocHopId,danhSach}); setLoiThanhVien('') }
        })
        .catch(loi => {
          if (!req.signal.aborted) { setThongKePhong(null); setLoiThanhVien(loi.message) }
        })
    }
    tai()
    const timer = setInterval(tai,15000)
    return () => { controller?.abort(); clearInterval(timer) }
  }, [cuocHopId, token, laNguoiDieuHanh, phienDongBo, lanTai, chiXemHoSo])

  const cacMuc = hop ? CAC_MUC.filter(({ id }) => {
    if (chiXemHoSo) return id === 'tai-lieu'
    if (id === 'ghi-chu') return laThuKy && dangHop
    if (id === 'diem-danh') return laNguoiDieuHanh
    if (id === 'bieu-quyet') return laChuTri || coMat
    if (id === 'bau-chon') return laNguoiDieuHanh || coMat
    if (id === 'nghi-quyet') return laNguoiDieuHanh || coMat
    return true
  }) : []
  const mucHienTai = cacMuc.find(({ id }) => id === muc)
    ?? CAC_MUC.find(({ id }) => id === (chiXemHoSo ? 'tai-lieu' : laThuKy && dangHop ? 'diem-danh' : 'noi-dung'))
  const IconMuc = mucHienTai.Icon
  const cheDoSoTay = mucHienTai.id === 'ghi-chu' && laThuKy && dangHop && !chiXemHoSo
  const hienThanhVien = thongKe && ['noi-dung', 'bieu-quyet', 'bau-chon'].includes(mucHienTai.id)

  const mucQuyetDinh = cacMuc.filter(m => ['bieu-quyet','bau-chon','nghi-quyet'].includes(m.id))
  const cacNhom = cacMuc.filter(m => !mucQuyetDinh.includes(m))
  if (mucQuyetDinh.length) cacNhom.splice(cacNhom.findIndex(m => m.id==='tai-lieu'), 0, { id: 'quyet-dinh', ten: 'Biểu quyết & bầu chọn', Icon: Vote })
  const nhomHienTai = mucQuyetDinh.some(m => m.id===mucHienTai.id) ? 'quyet-dinh' : mucHienTai.id
  function chonNhom(id) { chonMuc(id==='quyet-dinh' ? (nhomHienTai==='quyet-dinh' ? mucHienTai.id : mucQuyetDinh[0].id) : id) }

  // Lưu tọa độ cuộn khi đổi mục; quay lại mục dài không phải cuộn lại từ đầu.
  const viTriMuc = useRef(new Map())
  const lanCuon = useRef(window.scrollY)
  useEffect(() => {
    const luu = () => { lanCuon.current = window.scrollY; viTriMuc.current.set(mucHienTai.id, window.scrollY) }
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
        if (!controller.signal.aborted) { setLoiTaiPhien(error.message); setBaoCaoKetThuc(null) }
      })
    return () => controller.abort()
  }, [xacNhanKetThuc, laNguoiDieuHanh, dangHop, cuocHopId, token, phienDongBo, lanTai])

  useEffect(() => {
    if (!phienDangMo) return undefined
    let frame = null
    let frame2 = null
    const timPhien = () => document.querySelector(`[data-muc-phong]:not([hidden]) [id="${phienDangMo}"]`)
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
    if (khung) theoDoi.observe(khung, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] })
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
    <div className={'em-live em-live-reference phong-hop min-h-[var(--chieu-cao-khong-gian,100dvh)]' + (cheDoSoTay ? ' em-live-compact' : ' em-live-standard')}>
      {trinhChieu && dangHop && <TrinhChieu hop={hop} bc={tyLe} dong={()=>setTrinhChieu(false)}/>}
      <div className="min-w-0">
        {!cheDoSoTay && <div className="em-live-backbar">
          <button type="button" className="em-live-back" onClick={onQuayLai}>
            <ArrowLeft size={16} aria-hidden="true" /> {chiXemHoSo ? 'Quay lại hồ sơ' : 'Rời phòng họp'}
          </button>
          <span className="em-live-section-label" title={`Mã cuộc họp: ${cuocHopId}`}>PHÒNG CUỘC HỌP</span>
        </div>}
        <div className="em-live-navigation">
        <header className={(cheDoSoTay?'bg-white phong-toi:bg-phong-mat text-slate-900 phong-toi:text-phong-chu border-slate-200 phong-toi:border-phong-vien':'em-live-header border-slate-200 bg-white phong-toi:bg-phong-mat phong-toi:text-phong-chu phong-toi:border-phong-vien')+' border-b'}>
          <div className={'mx-auto flex flex-wrap items-center justify-between gap-3 px-4 '+(cheDoSoTay?'py-2.5':'max-w-[124rem] py-4 sm:px-6 lg:px-8')}>
            {cheDoSoTay && onQuayLai && <button type="button" onClick={onQuayLai} className="flex shrink-0 items-center gap-2 border-r border-slate-200 phong-toi:border-phong-vien pr-3 text-sm font-medium text-slate-500 phong-toi:text-phong-chu-phu"><ArrowLeft size={18}/> Danh sách cuộc họp</button>}
            <div className={'min-w-0 grow sm:basis-64 '+(cheDoSoTay?'flex flex-wrap items-center gap-x-3 gap-y-1':'')}>
              {hop && <p className={`${LOP_NHAN} ${dangHop ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-700'}`}>
                <span aria-hidden="true" className="size-2 rounded-full bg-current" />
                {dangHop ? 'Đang diễn ra' : 'Đã kết thúc'}
              </p>}
              <h1 className={'break-words font-bold leading-snug tracking-tight '+(cheDoSoTay?'order-first text-lg':'mt-1 text-xl sm:text-2xl')}>{hop?.tieuDe || 'Phòng họp'}</h1>
            </div>
            {dangHop && !chiXemHoSo && <div className="em-live-elapsed flex items-center gap-2 text-sm">
              <span className="text-xs">Đã họp</span><ThoiLuong batDau={hop.thoiGianBatDau}/>
            </div>}
            <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-200 phong-toi:border-phong-vien bg-slate-50 phong-toi:bg-phong-mat-noi px-3 py-2">
              <HopThongBao token={token} onMoLienQuan={onMoThongBao} hienThongBaoBauChon={!chiXemHoSo} />
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-100 phong-toi:bg-phong-nhan-xanh text-sm font-bold text-blue-900 phong-toi:text-phong-xanh" aria-hidden="true">
                {nguoiDung.hoTen?.trim().split(/\s+/).at(-1)?.slice(0, 1).toLocaleUpperCase('vi')}
              </span>
              <div className="min-w-0">
                <p className="break-words text-sm font-semibold">{nguoiDung.hoTen}</p>
                {hop && <p className="text-xs text-slate-600 phong-toi:text-phong-chu-phu">{vaiTro}</p>}
              </div>
            </div>
          </div>
        </header>
        <nav aria-label="Các khu vực phòng họp" className="em-live-tabs" role="tablist">
          {cacNhom.map(({ id, ten, Icon }, i) => (
            <button key={id} id={`phong-hop-tab-${id}`} type="button" role="tab" aria-selected={nhomHienTai === id}
              aria-controls="noi-dung-muc-phong-hop" tabIndex={nhomHienTai === id ? 0 : -1}
              onKeyDown={(event) => {
                const next = event.key === 'ArrowRight' ? (i + 1) % cacNhom.length
                  : event.key === 'ArrowLeft' ? (i + cacNhom.length - 1) % cacNhom.length
                    : event.key === 'Home' ? 0 : event.key === 'End' ? cacNhom.length - 1 : null
                if (next === null) return
                event.preventDefault()
                chonNhom(cacNhom[next].id)
                event.currentTarget.parentElement?.children[next]?.focus({ preventScroll: true })
              }} onClick={() => chonNhom(id)} className="em-live-tab">
              <Icon size={15} aria-hidden="true" />
              {ten}
              {(id==='quyet-dinh' ? mucQuyetDinh.reduce((n,m)=>n+(soViec[m.id]||0),0) : soViec[id]||0) > 0 && <span className="em-view-badge">{id==='quyet-dinh' ? mucQuyetDinh.reduce((n,m)=>n+(soViec[m.id]||0),0) : soViec[id]}</span>}
            </button>
          ))}
        </nav>
        </div>

        <main className={cheDoSoTay?'min-w-0 space-y-2 px-2 py-2 sm:px-3':'mx-auto max-w-[124rem] space-y-5 px-4 py-5 sm:px-6 lg:px-8'}>
          {laNguoiDieuHanh && <TheoDoiThongBaoHop cuocHopId={cuocHopId} token={token}/>}
          {dangHop && !chiXemHoSo && <GiaHanCuocHop cuocHopId={cuocHopId} token={token} phienDongBo={phienDongBo} onCapNhat={()=>setLanTai(n=>n+1)}/>}
          {theoDoi && <TyLeTrucTiep bc={tyLe} danhSach={thongKe?.danhSach} cuocHopId={cuocHopId} token={token} phienDongBo={phienDongBo} lanTai={lanTai} taiLai={()=>setLanTai(n=>n+1)}/>}
          {loiTai && <p role="alert" className="rounded-xl border border-rose-200 phong-toi:border-phong-vien-do bg-rose-50 phong-toi:bg-phong-nhan-do p-4 text-sm text-rose-900 phong-toi:text-phong-do">{loiTai}</p>}
          {!hop && !loiTai && <p role="status" className={LOP_KHUNG + ' p-4'}>Đang mở phòng họp…</p>}
          {hop && <>
            <div className={cheDoSoTay?'border border-slate-200 phong-toi:border-phong-vien bg-white phong-toi:bg-phong-mat':'contents'}>
            {cheDoSoTay && <button type="button" aria-expanded={hienDieuHanh || xacNhanKetThuc || !!loiLuu} onClick={()=>setHienDieuHanh(v=>!v)} className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-semibold text-slate-500 phong-toi:text-phong-chu-phu"><span>Thông tin & điều hành cuộc họp</span><span>{hienDieuHanh || xacNhanKetThuc || loiLuu?'−':'+'}</span></button>}
            <section hidden={cheDoSoTay && !hienDieuHanh && !xacNhanKetThuc && !loiLuu} className={cheDoSoTay?'space-y-3 border-t border-slate-200 phong-toi:border-phong-vien p-3':LOP_KHUNG + ' space-y-4 p-4 sm:p-5'} aria-label="Thông tin phiên họp">
              {mucHienTai.id === 'noi-dung' && <dl className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  ['Chủ trì', hop.tenChuTri, Users],
                  ['Bắt đầu', hop.thoiGianBatDau && dinhDangNgayGio(hop.thoiGianBatDau), CalendarDays],
                  ['Hình thức', TEN_HINH_THUC[hop.loaiHinh], Users],
                  ['Địa điểm', hop.tenPhongHop, MapPin],
                ].filter(([, noiDung]) => noiDung).map(([ten, noiDung, Icon]) => (
                  <div key={ten} className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-100 phong-toi:border-phong-vien bg-slate-50 phong-toi:bg-phong-mat-noi p-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-100 phong-toi:bg-phong-nhan-xanh text-blue-900 phong-toi:text-phong-xanh">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-xs font-medium text-slate-600 phong-toi:text-phong-chu-phu">{ten}</dt>
                      <dd className="mt-0.5 break-words text-sm font-semibold">{noiDung}</dd>
                    </div>
                  </div>
                ))}
              </dl>}
              <div className={`em-live-attendance-actions flex flex-wrap items-center justify-between gap-3 ${mucHienTai.id === 'noi-dung' ? 'border-t border-slate-100 phong-toi:border-phong-vien pt-3' : ''}`}>
                <div aria-live="polite" className="space-y-1 text-sm">
                  {chiXemHoSo && !dangHop
                    ? <p className="font-medium text-slate-700 phong-toi:text-phong-chu-phu">Cuộc họp đã kết thúc</p>
                    : daRoi
                    ? <p className="font-medium text-amber-900 phong-toi:text-phong-vang">Đã rời họp lúc {dinhDangNgayGio(hop.thoiGianRoiCuocHop)}</p>
                    : hop.trangThaiThamDu === 'VANG_MAT'
                      ? <p className="font-medium text-rose-800 phong-toi:text-phong-do">Thư ký đã ghi nhận bạn vắng mặt.</p>
                      : coMat
                        ? <p className="font-medium text-teal-800 phong-toi:text-phong-luc">Bạn đang có mặt</p>
                        : daTuDiemDanh
                          ? <p className="font-medium text-blue-900 phong-toi:text-phong-xanh">Đã tự điểm danh lúc {dinhDangNgayGio(hop.thoiGianTuDiemDanh)}</p>
                          : <p className="font-medium text-slate-700 phong-toi:text-phong-chu-phu">Bạn chưa điểm danh</p>}
                  {choThamGia && hop.trangThaiMoi === 'CHO_PHAN_HOI' && <p className="text-slate-600 phong-toi:text-phong-chu-phu">Tham gia sẽ đồng thời xác nhận lời mời.</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {choThamGia && <button type="button" className={LOP_NUT} disabled={thaoTac !== null} onClick={() => xuLy('tham-gia')}>
                    {thaoTac === 'tham-gia' ? 'Đang điểm danh…' : 'Tham gia'}
                  </button>}
                  {dangHop && !chiXemHoSo && <button type="button" className={LOP_NUT} onClick={() => setTrinhChieu(true)}>Trình chiếu nội dung</button>}
                  {dangHop && !chiXemHoSo && laNguoiDieuHanh && !xacNhanKetThuc && (
                    <button type="button" onClick={() => {
                      setBaoCaoKetThuc(null)
                      setLoiTaiPhien('')
                      setDaDoiChieuNoiDung(false)
                      setXacNhanKetThuc(true)
                    }}
                      className="inline-flex items-center gap-2 rounded-lg border border-rose-200 phong-toi:border-phong-vien-do px-4 py-2.5 text-sm font-semibold text-rose-800 phong-toi:text-phong-do hover:bg-rose-50 phong-toi:hover:bg-phong-nhan-do">
                      <Square size={15} aria-hidden="true" /> Kết thúc cuộc họp
                    </button>
                  )}
                </div>
              </div>
              {loiLuu && <p role="alert" className="text-sm text-rose-800 phong-toi:text-phong-do">{loiLuu}</p>}
              {dangHop && !chiXemHoSo && laNguoiDieuHanh && xacNhanKetThuc && (
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-200 phong-toi:border-phong-vien-do bg-rose-50 phong-toi:bg-phong-nhan-do p-3">
                  {baoCaoKetThuc && <div className="basis-full rounded-lg bg-white p-3 text-sm phong-toi:bg-phong-mat">
                    <h3 className="font-bold">Kiểm tra trước khi kết thúc</h3>
                    <p className="mt-1">Có mặt hiện tại: <strong>{baoCaoKetThuc.coMat}/{baoCaoKetThuc.tongMoi}</strong> người được mời</p>
                    <p>Biểu quyết: <strong>{baoCaoKetThuc.soBieuQuyetDaDong}</strong> đã đóng · {baoCaoKetThuc.soBieuQuyetNhap} bản nháp</p>
                    <p role="status" className={phienCanDong?.length ? 'mt-2 font-bold text-red-700' : ''}>Lượt biểu quyết, đề cử hoặc bầu chọn cần xử lý: <strong>{phienCanDong?.length ?? 0}</strong></p>
                    {baoCaoKetThuc.canhBao?.length > 0 && <ul className="mt-2 list-disc space-y-1 ps-5 text-amber-800 phong-toi:text-phong-vang">
                      {baoCaoKetThuc.canhBao.map(canhBao => <li key={canhBao}>{canhBao}</li>)}
                    </ul>}
                  </div>}
                  {phienCanDong?.length > 0 ? (
                    <div className="basis-full space-y-2">
                      <p className="font-semibold text-rose-900 phong-toi:text-phong-do">Xử lý các lượt sau trước khi kết thúc cuộc họp.</p>
                      <ul className="space-y-1 text-sm">
                        {phienCanDong.map((phien) => (
                          <li key={`${phien.loai}-${phien.id}`} className="flex flex-wrap items-center gap-x-3">
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold">{phien.ten}</p>
                              <p className="text-slate-600 phong-toi:text-phong-chu-phu">{phien.hanhDong ?? 'Xử lý phiên'} · {phien.quyenDong}</p>
                            </div>
                            {laChuTri && (
                              <button type="button" className="py-1 font-semibold text-blue-900 underline phong-toi:text-phong-xanh"
                                onClick={() => moPhien(phien)}>Mở phiên</button>
                            )}
                          </li>
                        ))}
                      </ul>
                      {!laChuTri && <p className="text-sm">Thư ký cần đề nghị chủ trì xử lý các lượt trên; quyền chốt phiếu vẫn thuộc chủ trì.</p>}
                    </div>
                  ) : (
                    <p className="grow text-sm text-rose-900 phong-toi:text-phong-do">{loiTaiPhien
                      || (phienCanDong ? 'Xác nhận kết thúc để đóng điểm danh và chuyển sang xử lý văn bản sau họp.'
                        : 'Đang kiểm tra các phiên biểu quyết và bầu chọn…')}</p>
                  )}
                  {loiTaiPhien && <button type="button" className={LOP_NUT} onClick={() => setLanTai(n => n + 1)}>Kiểm tra lại</button>}
                  {baoCaoKetThuc?.duocKetThuc && <label className="basis-full flex items-start gap-2 rounded-lg bg-white p-3 text-sm phong-toi:bg-phong-mat">
                    <input type="checkbox" className="mt-1" checked={daDoiChieuNoiDung}
                      disabled={thaoTac !== null} onChange={e => setDaDoiChieuNoiDung(e.target.checked)} />
                    <span>Tôi đã đối chiếu nội dung họp và xác nhận chuyển sang xử lý hồ sơ sau họp.</span>
                  </label>}
                  <button type="button" disabled={thaoTac !== null} onClick={() => setXacNhanKetThuc(false)} className="rounded-lg px-3 py-2 text-sm font-semibold">Quay lại</button>
                  <button type="button" disabled={thaoTac !== null || !baoCaoKetThuc?.duocKetThuc || !!loiTaiPhien || !daDoiChieuNoiDung} onClick={() => xuLy('ket-thuc')}
                    className="rounded-lg bg-rose-800 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">
                    {thaoTac === 'ket-thuc' ? 'Đang kết thúc…' : 'Xác nhận kết thúc'}
                  </button>
                </div>
              )}
            </section>
            </div>

            {laNguoiDieuHanh && !dangHop && <TheoDoiTyLeThamDu key={cuocHopId} cuocHopId={cuocHopId} token={token} daKetThuc={!dangHop} gon={cheDoSoTay} />}

            <div className={hienThanhVien ? 'grid grid-cols-1 items-start gap-5 min-[1050px]:grid-cols-[minmax(0,1fr)_minmax(18rem,32%)]' : undefined}>
              <section className={cheDoSoTay?'min-w-0':LOP_KHUNG} aria-labelledby="ten-muc-phong-hop">
                <div className={cheDoSoTay?'sr-only':'em-live-content-heading flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3.5 text-slate-900 sm:px-6 phong-toi:border-phong-vien phong-toi:bg-phong-mat phong-toi:text-phong-chu'}>
                  <IconMuc size={21} className="shrink-0 text-blue-800 phong-toi:text-phong-xanh" aria-hidden="true" />
                  <h2 id="ten-muc-phong-hop" className="text-base font-bold">{mucHienTai.ten}</h2>
                </div>
                <div id="noi-dung-muc-phong-hop" role="tabpanel" aria-labelledby={`phong-hop-tab-${nhomHienTai}`} className={cheDoSoTay ? "min-w-0" : "min-w-0 min-h-[60dvh] p-4 sm:p-6"}>
                  {nhomHienTai === 'quyet-dinh' && <nav aria-label="Nghiệp vụ quyết định" className="mb-4 flex flex-wrap gap-2">
                    {mucQuyetDinh.map(m => <button key={m.id} type="button" aria-pressed={m.id===mucHienTai.id}
                      className={'rounded-lg border px-3 py-2 text-sm font-semibold '+(m.id===mucHienTai.id?'border-blue-700 bg-blue-50 text-blue-800 phong-toi:bg-phong-nhan-xanh phong-toi:text-phong-xanh':'border-slate-200 phong-toi:border-phong-vien')}
                      onClick={()=>chonMuc(m.id)}>{m.ten}{soViec[m.id]>0?' · '+soViec[m.id]:''}</button>)}
                  </nav>}
                  {mucHienTai.id === 'noi-dung' && (
                    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                      <section className="min-w-0 rounded-xl border border-slate-200 phong-toi:border-phong-vien bg-slate-50 phong-toi:bg-phong-mat-noi p-4">
                        <h3 className="font-semibold">Mục tiêu</h3>
                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700 phong-toi:text-phong-chu-phu">{hop.mucTieu || 'Chưa có mục tiêu.'}</p>
                      </section>
                      <section className="min-w-0 rounded-xl border border-slate-200 phong-toi:border-phong-vien p-4">
                        <h3 className="font-semibold">Nội dung dự kiến</h3>
                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700 phong-toi:text-phong-chu-phu">{hop.noiDungDuKien || 'Chưa có nội dung dự kiến.'}</p>
                      </section>
                    </div>
                  )}
                  {!chiXemHoSo && coMat && dangHop && <MucPhongDaMo id="noi-dung" kichHoat={mucHienTai.id === 'noi-dung'}>
                    <BieuQuyetThamDu token={token} cuocHopId={cuocHopId} chiPhienDangMo />
                  </MucPhongDaMo>}
                  {cacMuc.some(m => m.id === 'tai-lieu') && <MucPhongDaMo id="tai-lieu" kichHoat={mucHienTai.id === 'tai-lieu'}>
                    <HoSoTaiLieuPhongHop cuocHopId={cuocHopId} token={token}
                      chiKeHoach={false}
                      hienTongHopSauHop={hop.trangThai === 'DA_KET_THUC'}
                      onQuanLyHoSo={laNguoiDieuHanh && onMoHoSo ? () => onMoHoSo(cuocHopId, laThuKy) : undefined} />
                  </MucPhongDaMo>}
                  {laThuKy && dangHop && !chiXemHoSo && (
                    <div hidden={mucHienTai.id !== 'ghi-chu'}>
                      <GhiChuCuocHop key={[cuocHopId, nguoiDung.nguoiDungId].join(':')} nguoiDungId={nguoiDung.nguoiDungId} cuocHopId={cuocHopId} token={token}
                        kichHoat={mucHienTai.id === 'ghi-chu'} thanhVien={thongKe?.danhSach.filter(tv=>tv.coTheDiemDanh)}
                        hop={hop} onMoMuc={chonMuc} mucDuocMo={cacMuc.map(m => m.id)}
                        congCu={{
                          'bieu-quyet': coMat ? <BieuQuyetThamDu token={token} cuocHopId={cuocHopId} /> : null,
                          'bau-chon': laNguoiDieuHanh ? <BauChonCuocHop cuocHopId={cuocHopId} token={token} hienTieuDe={false} /> : null,
                          'nghi-quyet': laNguoiDieuHanh ? <NghiQuyetCuocHop cuocHopId={cuocHopId} token={token} duocQuanLy={laNguoiDieuHanh} chuTri={laChuTri ? nguoiDung : undefined} hienTieuDe={false}/> : null,
                        }} />
                    </div>
                  )}
                  {cacMuc.some(m=>m.id==='diem-danh') && <MucPhongDaMo id="diem-danh" kichHoat={mucHienTai.id === 'diem-danh'}><div className="space-y-4">
                    <DiemDanhThuKy hienTieuDe={false} cuocHopId={cuocHopId} token={token} readOnly={!laThuKy || !dangHop}
                       nguonPhong={theoDoi ? { danhSach: danhSachGoc, baoCao: tyLe, loi: loiThanhVien || (tyLe===null ? 'Chưa tải được tỷ lệ tham dự.' : '') } : undefined}
                       onCapNhat={()=>setLanTai(n=>n+1)}/>
                    {laNguoiDieuHanh && <KhachNgoaiCuocHop cuocHopId={cuocHopId} token={token}
                      laThuKy={laThuKy && dangHop} choPhepMoi={false} cheDoDiemDanh />}
                  </div></MucPhongDaMo>}
                  {cacMuc.some(m=>m.id==='bau-chon') && <MucPhongDaMo id="bau-chon" kichHoat={mucHienTai.id === 'bau-chon'}><div className="space-y-4">
                    <BauChonCuocHop cuocHopId={cuocHopId} token={token} hienTieuDe={false} phienCanMo={phienDangMo} />
                  </div></MucPhongDaMo>}
                  {cacMuc.some(m=>m.id==='nghi-quyet') && <MucPhongDaMo id="nghi-quyet" kichHoat={mucHienTai.id === 'nghi-quyet'}><NghiQuyetCuocHop cuocHopId={cuocHopId} token={token} duocQuanLy={laNguoiDieuHanh} chuTri={laChuTri ? nguoiDung : undefined} hienTieuDe={false} /></MucPhongDaMo>}
                  {cacMuc.some(m=>m.id==='bieu-quyet') && <MucPhongDaMo id="bieu-quyet" kichHoat={mucHienTai.id === 'bieu-quyet'}>{laChuTri
                    ? <div className="space-y-4">
                        {coMat && dangHop && <BieuQuyetThamDu token={token} cuocHopId={cuocHopId} chiPhienDangMo hienKhiTrong />}
                        <TaoBieuQuyet nguoiDung={nguoiDung} cuocHopId={cuocHopId} phienCanMo={phienDangMo} />
                      </div>
                    : <BieuQuyetThamDu token={token} cuocHopId={cuocHopId} />}</MucPhongDaMo>}
                </div>
              </section>
              {hienThanhVien && <TrangThaiThanhVien thongKe={thongKe} moDanhSach={() => chonMuc('diem-danh')} />}
            </div>
          </>}
        </main>
      </div>
    </div>
  )
}

