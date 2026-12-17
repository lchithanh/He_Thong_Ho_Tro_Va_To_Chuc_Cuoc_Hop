import ChuongTrinhCuocHop from './ChuongTrinhCuocHop.jsx'
import PhanTrangCuocHop from '../../components/PhanTrangCuocHop.jsx'
import LienKetDeXuat from '../../components/LienKetDeXuat.jsx'
import { useEffect, useRef, useState } from 'react'
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left.mjs'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import Check from 'lucide-react/dist/esm/icons/check.mjs'
import FileText from 'lucide-react/dist/esm/icons/file-text.mjs'
import Mail from 'lucide-react/dist/esm/icons/mail.mjs'
import MapPin from 'lucide-react/dist/esm/icons/map-pin.mjs'
import Users from 'lucide-react/dist/esm/icons/users.mjs'
import X from 'lucide-react/dist/esm/icons/x.mjs'
import { LocKhoangNgay, NhanHoSo, TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { khopTuKhoa, LOP_CHU_PHU, LOP_NOI, LOP_NUT_CHINH, LOP_NUT_PHU, LOP_NUT_XOA, LOP_THE } from '../../components/giaoDienPhongHop.js'
import { layChiTietLoiMoi, layDanhSachLoiMoi, phanHoiLoiMoiCuocHop } from '../../api/thanhVienCuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { trangThaiHienThi, khopLocLoiMoi, tenLoaiThamDu, coTheDoiPhanHoiLoiMoi } from '../../utils/trangThaiLichMoi.js'
import { dinhDangNgayGio, khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'
import { TheTepHoSo } from './HoSoTaiLieuPhongHop.jsx'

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
const PHAM_VI = { NOI_BO: 'Nội bộ', LIEN_PHONG_BAN: 'Liên phòng ban', TOAN_CO_QUAN: 'Toàn cơ quan', BEN_NGOAI: 'Có khách bên ngoài' }
const LOP_LOI = 'rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900'
const LOP_THAO_TAC = 'flex flex-wrap items-center gap-2'
const CAC_LOC = ['CHO_PHAN_HOI', 'DA_XAC_NHAN', 'TU_CHOI', 'TAM_DUNG', 'DA_HUY', 'tat-ca']
const DINH_DANG_GIO = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

function CanhBaoHuyLich({ loiMoi }) {
  if (loiMoi.trangThaiCuocHop !== 'DA_HUY' && loiMoi.trangThaiLich !== 'DA_HUY') return null
  return <div className="em-cancelled-notice" role="status">
    <strong>{loiMoi.trangThaiCuocHop === 'DA_HUY' ? 'Cuộc họp đã bị hủy.' : 'Lịch họp đã bị hủy. Vui lòng chờ lịch mới.'}</strong>
    {loiMoi.lyDoHuyLich && <p className="whitespace-pre-wrap wrap-anywhere">Lý do: {loiMoi.lyDoHuyLich}</p>}
    {loiMoi.thoiGianBatDau && <p>Lịch đã hủy: {moTaLich(loiMoi)}</p>}
  </div>
}

function NhanLoiMoi({ trangThai, loaiPhanHoi }) {
  const nhan = TRANG_THAI[trangThai === 'TU_CHOI' && loaiPhanHoi === 'XIN_VANG' ? 'XIN_VANG' : trangThai]
  return nhan && <NhanHoSo mau={nhan.mau}>{nhan.ten}</NhanHoSo>
}

function NhanLoaiThamDu({ loai, chiTiet = false }) {
  const batBuoc = loai === 'BAT_BUOC'
  const namThongTin = loai === 'NAM_THONG_TIN'
  const ten = tenLoaiThamDu(loai)
  return <div className={chiTiet ? 'rounded-xl border border-slate-200 p-3' : ''}>
    <NhanHoSo mau={batBuoc ? 'vang' : namThongTin ? 'xanh' : undefined}>{ten}</NhanHoSo>
    {chiTiet && <p className={LOP_CHU_PHU + ' mt-2'}>{batBuoc ? 'Bạn là thành phần bắt buộc của cuộc họp. Nếu không thể tham dự, cần báo lý do cho thư ký và chủ trì.' : namThongTin ? 'Bạn được mời để nắm thông tin. Vui lòng xác nhận khả năng tham dự để thư ký chuẩn bị.' : 'Lời mời cũ chưa xác định được loại tham dự. Hãy liên hệ thư ký nếu cần làm rõ.'}</p>}
  </div>
}

function LichSuPhanHoi({ loiMoi }) {
  if (!loiMoi.thoiGianPhanHoi && !loiMoi.lyDoPhanHoi) return null
  return <div className="rounded-lg bg-slate-50 p-3 text-sm phong-toi:bg-phong-mat-noi">
    {loiMoi.thoiGianPhanHoi && <p className={LOP_CHU_PHU}>Phản hồi gần nhất: {dinhDangNgayGio(loiMoi.thoiGianPhanHoi)}</p>}
    {loiMoi.lyDoPhanHoi && <p className="mt-1 whitespace-pre-wrap wrap-anywhere"><strong>Lý do {loiMoi.loaiPhanHoi === 'XIN_VANG' ? 'xin vắng' : 'từ chối'}:</strong> {loiMoi.lyDoPhanHoi}</p>}
  </div>
}

function moTaLich(loiMoi) {
  const { thoiGianBatDau, thoiGianKetThuc } = loiMoi
  if (!thoiGianBatDau) return 'Chưa có lịch xác nhận'
  if (!thoiGianKetThuc) return dinhDangNgayGio(thoiGianBatDau)
  const cungNgay = thoiGianBatDau.slice(0, 10) === thoiGianKetThuc.slice(0, 10)
  const ketThuc = cungNgay ? DINH_DANG_GIO.format(new Date(thoiGianKetThuc)) : dinhDangNgayGio(thoiGianKetThuc)
  return `${dinhDangNgayGio(thoiGianBatDau)} – ${ketThuc}`
}

function ThongTin({ danhSach }) {
  return (
    <dl className="grid gap-2 sm:grid-cols-2">
      {danhSach.map(([ten, giaTri]) => (
        <div key={ten} className={LOP_NOI}>
          <dt className="text-xs font-medium text-slate-600">{ten}</dt>
          <dd className="mt-1 wrap-anywhere text-sm font-semibold">{giaTri || 'Chưa có thông tin'}</dd>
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
          <li key={tep.taiLieuId} className={LOP_THE}><TheTepHoSo tep={tep} token={token} /></li>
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
      await phanHoiLoiMoiCuocHop(cuocHopId, thamDu, token, thamDu ? null : lyDo.trim(), chiTiet.loiMoi.phienBanLoiMoi)
      if (thamDu) {
        setChiTiet((duLieu) => duLieu && ({
          ...duLieu, loiMoi: { ...duLieu.loiMoi, trangThaiMoi: 'DA_XAC_NHAN', loaiPhanHoi: 'XAC_NHAN', lyDoPhanHoi: null,
            phienBanLoiMoi: (duLieu.loiMoi.phienBanLoiMoi ?? 0) + 1 },
        }))
      }
      setXacNhanTuChoi(false)
      setLyDo('')
      setLanTai(lan => lan + 1)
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
      <button type="button" disabled={dangGui} onClick={onQuayLai} className={LOP_NUT_PHU}>
        <ArrowLeft size={16} aria-hidden="true" /> Về danh sách lời mời
      </button>
      <section className={LOP_THE + ' space-y-4'}>
        <TieuDeHoSo Icon={Mail} cap="h2" phu={[loiMoi.tieuDe ? 'Họp theo lời mời' : null, loiMoi.maCuocHop].filter(Boolean).join(' · ')} thaoTac={<NhanLoiMoi trangThai={trangThaiHienThi(loiMoi)} loaiPhanHoi={loiMoi.loaiPhanHoi} />}>
          {loiMoi.tieuDe}
        </TieuDeHoSo>
        {loiMoi.ngayMoi && <p className={LOP_CHU_PHU}>Được mời lúc {dinhDangNgayGio(loiMoi.ngayMoi)}</p>}
        <NhanLoaiThamDu loai={loiMoi.loaiThamDu} chiTiet />
        <LichSuPhanHoi loiMoi={loiMoi} />
        <CanhBaoHuyLich loiMoi={loiMoi} />
      </section>
      {loi && <div role="alert" className={LOP_LOI}>
        <p>{loi}</p>
        <button type="button" className={LOP_NUT_PHU + ' mt-2'} onClick={() => {
          setLoi('')
          setLanTai((lan) => lan + 1)
        }}>Tải lại chi tiết</button>
      </div>}
      {!loi && !chiTiet && <p role="status" className={LOP_CHU_PHU}>Đang tải chi tiết lời mời…</p>}
      {chiTiet && <>
        <section className={LOP_THE + ' space-y-3'}>
          <TieuDeHoSo Icon={CalendarDays}>Lịch và thông tin tổ chức</TieuDeHoSo>
          {chiTiet.dangChoDoiLich && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            Đang chờ xác nhận lịch mới. Lịch dưới đây là lịch đã xác nhận gần nhất.
          </p>}
          <ThongTin danhSach={[
            ['Bắt đầu', loiMoi.thoiGianBatDau && dinhDangNgayGio(loiMoi.thoiGianBatDau)],
            ['Kết thúc', loiMoi.thoiGianKetThuc && dinhDangNgayGio(loiMoi.thoiGianKetThuc)],
            ['Địa điểm', loiMoi.tenPhongHop],
            ['Hình thức', HINH_THUC[loiMoi.loaiHinh]],
            ['Chủ trì', loiMoi.tenNguoiChuTri],
            ...(chiTiet.tenThuKyCuocHop ? [['Thư ký cuộc họp', chiTiet.tenThuKyCuocHop]] : []),
            ['Đơn vị chủ trì', chiTiet.phongBanChuTri],
          ]} />
        </section>
        <section className={LOP_THE + ' space-y-3'}>
          <TieuDeHoSo Icon={FileText}>Đề xuất cuộc họp</TieuDeHoSo>
          <ThongTin danhSach={[['Người đề xuất', chiTiet.tenNguoiDeXuat], ['Phạm vi', PHAM_VI[chiTiet.phamVi]]]} />
          <dl className="space-y-3">
            {[
              ['Mục đích', chiTiet.mucTieu],
              ['Kết quả kỳ vọng', chiTiet.ketQuaKyVong],
              ['Chương trình dự kiến', chiTiet.noiDungDuKien],
              ['Yêu cầu chuẩn bị trước', chiTiet.yeuCauChuanBi],
              ['Liên kết tài liệu', chiTiet.lienKetTaiLieu, true],
            ].filter(([, noiDung]) => noiDung).map(([ten, noiDung, laLienKet]) => (
              <div key={ten}>
                <dt className="text-sm font-semibold">{ten}</dt>
                <dd className={LOP_CHU_PHU + ' mt-1 whitespace-pre-wrap wrap-anywhere'}>
                  {laLienKet ? <LienKetDeXuat noiDung={noiDung} /> : noiDung}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        {loiMoi.trangThaiCuocHop === 'DA_DUYET' && loiMoi.trangThaiLich !== 'DA_HUY' &&
          <ChuongTrinhCuocHop key={cuocHopId} cuocHopId={cuocHopId} token={token} readOnly />}
        <div className="grid items-start gap-4 xl:grid-cols-2">
          <NhomTep ten="Tài liệu đề xuất" danhSach={chiTiet.deXuat} token={token} />
          <NhomTep ten="Tài liệu kế hoạch đã duyệt" danhSach={chiTiet.keHoach} token={token} />
        </div>
      </>}
      {loiGui && <p role="alert" className={LOP_LOI}>{loiGui}</p>}
      {choPhanHoi && <section className={LOP_THE + ' space-y-3'}>
        <TieuDeHoSo Icon={Mail}>{daXacNhan ? 'Thay đổi phản hồi' : 'Phản hồi lời mời'}</TieuDeHoSo>
        {xacNhanTuChoi ? <>
          <p className={LOP_CHU_PHU}>{daXacNhan ? 'Báo xin vắng sẽ thay đổi xác nhận tham dự thành không tham dự.' : 'Bạn xác nhận không thể tham dự cuộc họp?'} Thư ký và chủ trì sẽ nhận được thông báo cùng lý do.</p>
          {loiMoi.loaiThamDu === 'BAT_BUOC' && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Bạn thuộc thành phần bắt buộc. Hãy cung cấp lý do rõ ràng để người tổ chức xử lý.</p>}
          <label className="grid gap-1 text-sm font-medium">Lý do {daXacNhan ? 'xin vắng' : 'từ chối'} <span className="text-rose-700">(bắt buộc)</span>
            <textarea rows={3} maxLength={500} value={lyDo} onChange={e => setLyDo(e.target.value)} disabled={dangGui} className="rounded-lg border border-slate-300 p-3" placeholder="Ví dụ: Trùng lịch công tác đã được phân công…" />
            <span className={LOP_CHU_PHU + ' text-right'}>{lyDo.length}/500</span>
          </label>
          <div className={LOP_THAO_TAC}>
            <button type="button" className={LOP_NUT_PHU} disabled={dangGui} onClick={() => {setXacNhanTuChoi(false);setLyDo('')}}>Quay lại</button>
            <button type="button" className={LOP_NUT_XOA} disabled={dangGui || !lyDo.trim()} onClick={() => gui(false)}>{daXacNhan ? 'Gửi báo xin vắng' : 'Xác nhận từ chối'}</button>
          </div>
        </> : <div className={LOP_THAO_TAC}>
          {!daXacNhan && <button type="button" className={LOP_NUT_CHINH} disabled={dangGui} onClick={() => gui(true)}>
            <Check size={16} aria-hidden="true" /> Đồng ý tham gia
          </button>}
          <button type="button" className={LOP_NUT_XOA} disabled={dangGui} onClick={() => setXacNhanTuChoi(true)}>
            <X size={16} aria-hidden="true" /> {daXacNhan ? 'Báo xin vắng' : 'Từ chối'}
          </button>
        </div>}
        {dangGui && <p role="status" className={LOP_CHU_PHU}>Đang gửi phản hồi…</p>}
      </section>}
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
    layDanhSachLoiMoi(token, controller.signal).then((duLieu) => {
      if (controller.signal.aborted) return
      setDanhSach(duLieu)
      setLoi('')
      if (!daMoDichThongBao.current && dichThongBao?.cuocHopId != null) {
        daMoDichThongBao.current = true
        const muc = duLieu.find((item) => String(item.cuocHopId) === String(dichThongBao.cuocHopId))
        if (muc?.coTheXemChiTiet && !dichThongBao.daHuy) setDangXem({ loai: 'loi-moi', muc })
        else if (muc) setBoLoc('tat-ca')
        else if (!dichThongBao.daHuy) setThongBao('Lời mời này không còn hiệu lực hoặc không dành cho tài khoản của bạn.')
      }
    }).catch((error) => {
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
    setDanhSach((ds) => ds?.map((muc) => muc.cuocHopId === cuocHopId ? { ...muc, trangThaiMoi, coTheXemChiTiet: thamDu } : muc))
    setBoLoc(trangThaiMoi)
    setThongBao(thamDu ? 'Đã xác nhận tham gia cuộc họp.' : truoc === 'DA_XAC_NHAN' ? 'Đã báo xin vắng cho thư ký và chủ trì.' : 'Đã từ chối lời mời và gửi lý do.')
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
      setLanTai(lan => lan + 1)
    } finally {
      setDangDoi(null)
    }
  }

  const thongBaoPhanHoi = thongBao && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-900">{thongBao}</p>
  if (dangXem?.loai === 'loi-moi') {
    return <div className="space-y-4">
      {thongBaoPhanHoi}
      <ChiTietLoiMoi key={dangXem.muc.cuocHopId} loiMoiBanDau={danhSach?.find(muc => muc.cuocHopId === dangXem.muc.cuocHopId) ?? dangXem.muc} token={token}
        phienDongBo={phienDongBo} onPhanHoi={daPhanHoi} onQuayLai={() => moTrang(null)} />
    </div>
  }
  const daLoc = danhSach?.filter((muc) => khopLocLoiMoi(muc, boLoc)
    && (!locLoai || (muc.loaiThamDu ?? 'CHUA_PHAN_LOAI') === locLoai)
    && khopTuKhoa(muc.tieuDe, tuKhoa)
    && khopKhoangNgay(muc.thoiGianBatDau, khoangNgay))
  return (
    <div className="space-y-4">
      {thongBaoPhanHoi}
      {dichThongBao?.daHuy && <div role="status" className="em-cancelled-notice whitespace-pre-wrap wrap-anywhere"><strong>Thông báo thay đổi lịch</strong><p>{dichThongBao.noiDung}</p></div>}
      <section className={LOP_THE + ' space-y-4'}>
        <TieuDeHoSo Icon={Mail} cap="h2" thaoTac={<button type="button" className={LOP_NUT_PHU} onClick={() => setLanTai((lan) => lan + 1)}>Tải lại</button>}>
          Lời mời họp của tôi
        </TieuDeHoSo>
        <div role="group" aria-label="Lọc lời mời theo trạng thái" className="em-filter-bar">
          {CAC_LOC.map((ma) => (
            <button type="button" key={ma} aria-pressed={boLoc === ma} onClick={() => setBoLoc(ma)}
              className="em-filter-option">
              {ma === 'DA_HUY' ? 'Đã hủy / thu hồi' : ma === 'TU_CHOI' ? 'Từ chối / xin vắng' : TRANG_THAI[ma]?.ten ?? 'Tất cả'}
              {danhSach && <span aria-hidden="true" className="tabular-nums">
                {ma === 'tat-ca' ? danhSach.length : danhSach.filter((muc) => khopLocLoiMoi(muc, ma)).length}
              </span>}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-xs font-medium">
          Tìm theo tên cuộc họp
          <input type="search" className={LOP_NUT_PHU} value={tuKhoa} placeholder="Tên cuộc họp"
            onChange={(event) => setTuKhoa(event.target.value)} />
        </label>
        <label className="grid gap-1 text-xs font-medium">Loại tham dự<select className={LOP_NUT_PHU} value={locLoai} onChange={e => setLocLoai(e.target.value)}><option value="">Tất cả</option><option value="BAT_BUOC">Bắt buộc tham dự</option><option value="NAM_THONG_TIN">Nắm thông tin</option><option value="CHUA_PHAN_LOAI">Chưa phân loại</option></select></label>
        <LocKhoangNgay khoangNgay={khoangNgay} onKhoangNgay={setKhoangNgay} ten="Ngày họp" />
        </div>
        {loi && <p role="alert" className={LOP_LOI}>{loi}</p>}
        {loiDoi && <p role="alert" className={LOP_LOI}>{loiDoi}</p>}
        {!loi && !danhSach && <p role="status" className={LOP_CHU_PHU}>Đang tải lời mời…</p>}
        {!loi && daLoc?.length === 0 && <p className={LOP_CHU_PHU}>
          {boLoc === 'CHO_PHAN_HOI' ? 'Bạn chưa có lời mời chờ phản hồi.' : 'Chưa có lời mời trong mục này.'}
        </p>}
        <PhanTrangCuocHop key={JSON.stringify([boLoc, tuKhoa, khoangNgay, locLoai])} danhSach={daLoc}>
          {(ds) => (
        <ul className="space-y-3">
          {ds.map((muc) => (
            <li key={muc.cuocHopId} className={'em-flow-card em-invitation space-y-3' + (String(muc.cuocHopId) === String(dichThongBao?.cuocHopId) ? ' em-invitation-target' : '')}>
              <TieuDeHoSo Icon={CalendarDays} phu={'Họp theo lời mời'}
                thaoTac={<NhanLoiMoi trangThai={trangThaiHienThi(muc)} loaiPhanHoi={muc.loaiPhanHoi} />}>{muc.tieuDe}</TieuDeHoSo>
              <NhanLoaiThamDu loai={muc.loaiThamDu} />
              <LichSuPhanHoi loiMoi={muc} />
              <CanhBaoHuyLich loiMoi={muc} />
              {trangThaiHienThi(muc) === 'TAM_DUNG' && <p className="em-reschedule-info">Chưa thể phản hồi lời mời. Hãy theo dõi lịch đang được cập nhật.</p>}
              <ul className="em-flow-facts flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700">
                <li className="flex items-center gap-2"><CalendarDays size={16} aria-hidden="true" />{muc.trangThaiLich === 'DA_HUY' || muc.trangThaiCuocHop === 'DA_HUY' ? 'Không còn lịch có hiệu lực' : moTaLich(muc)}</li>
                {(muc.tenPhongHop || HINH_THUC[muc.loaiHinh]) && <li className="flex items-center gap-2">
                  <MapPin size={16} aria-hidden="true" />{muc.tenPhongHop || HINH_THUC[muc.loaiHinh]}
                </li>}
                {muc.tenNguoiChuTri && <li className="flex items-center gap-2"><Users size={16} aria-hidden="true" />{muc.tenNguoiChuTri}</li>}
              </ul>
              {muc.trangThaiMoi === 'TU_CHOI' && coTheDoiPhanHoiLoiMoi(muc) && <button type="button" className={LOP_NUT_CHINH} disabled={dangDoi != null} onClick={() => xacNhanLai(muc)}>{dangDoi === muc.cuocHopId ? 'Đang gửi…' : 'Xác nhận tham dự lại'}</button>}
              {muc.coTheXemChiTiet && <button type="button" className={LOP_NUT_CHINH} onClick={() => moTrang({ loai: 'loi-moi', muc })}>
                {muc.trangThaiMoi === 'CHO_PHAN_HOI' && muc.coThePhanHoi !== false ? 'Mở và phản hồi' : 'Xem lời mời'}
              </button>}
            </li>
          ))}
        </ul>
          )}
        </PhanTrangCuocHop>
      </section>
    </div>
  )
}
