import './lichNgang.css'
import { NGAY_DAY_DU, NGAY_THANG } from './dinhDangLich.js'
import { THANG_NAM, LOP_NUT } from './dinhDangLich.js'
import { LuoiLich } from './LuoiLich.jsx'
import { BoLocLich } from './BoLocLich.jsx'
import { ThanhBenLich } from './ThanhBenLich.jsx'
import { ThanhCongCuLich } from './ThanhCongCuLich.jsx'
import LichNgang from './LichNgang.jsx'
import { LichThang, LichDanhSach } from './LichMoRong.jsx'
import { useEffect, useRef, useState } from 'react'
import { khopKhoangNgay } from '../utils/thoiGianCuocHop.js'
import Plus from 'lucide-react/dist/esm/icons/plus.mjs'
import {
  maNgay,
  trangThaiLich,
  xepLichTrongNgay,
  danhSachNgayLich,
  chuyenKhoangLich,
  chuanHoaTimKiem,
} from './lichHopHienThi.js'

export default function LichCuocHop({
  danhSach,
  loiTai,
  ngayChon,
  onChonNgay,
  onMoDeXuat,
  renderChiTiet,
  khoangNgay,
  onKhoangNgay,
}) {
  const [boCuc, setBoCuc] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 680px)').matches
      ? 'danh-sach'
      : 'cot-ngay',
  )
  const [cheDo, setCheDo] = useState('tuan-lam-viec')
  const [phongLoc, setPhongLoc] = useState('')
  const [trangThaiLoc, setTrangThaiLoc] = useState('')
  const [tuKhoa, setTuKhoa] = useState('')
  const [moLichNho, setMoLichNho] = useState(false)
  const [moLichTrongNgay, setMoLichTrongNgay] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1200px)').matches,
  )
  const [lichDangXemId, setLichDangXemId] = useState(null)
  const [bayGio, setBayGio] = useState(() => new Date())
  const vungChiTiet = useRef(null)
  const ngayHienThi = danhSachNgayLich(ngayChon, cheDo)
  const tuKhoaChuan = chuanHoaTimKiem(tuKhoa)
  const tenPhong = new Set()
  const trangThai = new Set(['DE_XUAT', 'DA_XAC_NHAN', 'TU_CHOI', 'DA_HUY', 'THAY_THE'])
  const danhSachLoc = []
  for (const lich of danhSach ?? []) {
    // Lấy lựa chọn từ toàn bộ lịch để luôn có thể chuyển sang phòng khác.
    if (lich.tenPhongHop) tenPhong.add(lich.tenPhongHop)
    if (lich.trangThai) trangThai.add(lich.trangThai)
    if (khoangNgay && !khopKhoangNgay(lich.thoiGianBatDau, khoangNgay)) continue
    if (phongLoc && lich.tenPhongHop !== phongLoc) continue
    if (trangThaiLoc && lich.trangThai !== trangThaiLoc) continue
    const thongTin = [lich.tieuDeCuocHop, lich.tenPhongHop, lich.tenNguoiDeXuat].join(' ')
    if (chuanHoaTimKiem(thongTin).includes(tuKhoaChuan)) danhSachLoc.push(lich)
  }
  const cacPhong = [...tenPhong].sort((a, b) => a.localeCompare(b, 'vi'))
  const cacTrangThai = [...trangThai]
  const ngayCanHienThi =
    cheDo === 'thang' && boCuc === 'danh-sach'
      ? ngayHienThi.filter((n) => n.getMonth() === ngayChon.getMonth())
      : ngayHienThi
  const lichTungNgay = ngayCanHienThi.map((ngay) => xepLichTrongNgay(danhSachLoc, ngay))
  const lichNgayChon = xepLichTrongNgay(danhSachLoc, ngayChon).map(({ lich }) => lich)
  const lichDangXem = lichNgayChon.find(({ lichHopId }) => lichHopId === lichDangXemId)
  const laHomNay = maNgay(ngayChon) === maNgay(bayGio)
  const nhanKhoangLich =
    cheDo === 'thang'
      ? THANG_NAM.format(ngayChon)
      : cheDo === 'ngay'
        ? ngayChon.toLocaleDateString('vi-VN')
        : NGAY_THANG.format(ngayHienThi[0]) + ' – ' + ngayHienThi.at(-1).toLocaleDateString('vi-VN')
  // Một lịch kéo dài qua nhiều ngày chỉ được tính một lần.
  const lichTheoId = new Map()
  for (const [i, trongNgay] of lichTungNgay.entries()) {
    if (cheDo === 'thang' && ngayCanHienThi[i].getMonth() !== ngayChon.getMonth()) continue
    for (const { lich } of trongNgay) lichTheoId.set(lich.lichHopId, lich)
  }
  const soCuocHop = lichTheoId.size
  const coBoLoc = Boolean(
    tuKhoa || phongLoc || trangThaiLoc || khoangNgay?.tuNgay || khoangNgay?.denNgay,
  )
  let soDaXacNhan = 0
  let soDeXuat = 0
  for (const lich of lichTheoId.values()) {
    if (lich.trangThai === 'DA_XAC_NHAN') soDaXacNhan++
    if (lich.trangThai === 'DE_XUAT') soDeXuat++
  }

  function doiKhoangNgay(moc) {
    setLichDangXemId(null)
    onKhoangNgay?.(moc)
  }

  function xoaBoLoc() {
    setPhongLoc('')
    setTrangThaiLoc('')
    setTuKhoa('')
    setLichDangXemId(null)
    onKhoangNgay?.({})
  }

  useEffect(() => {
    const timer = setInterval(() => setBayGio(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    vungChiTiet.current?.focus()
  }, [lichDangXemId])

  function chonNgay(ngay) {
    setLichDangXemId(null)
    onChonNgay(ngay)
    if (cheDo === 'tuan-lam-viec' && ngay.getDay() === 0) setCheDo('ngay')
  }

  function moLich(ngay, id) {
    onChonNgay(ngay)
    setLichDangXemId(id)
  }

  function chuyenKhoang(huong) {
    chonNgay(chuyenKhoangLich(ngayChon, cheDo, huong))
  }

  const LichTheoGio =
    boCuc === 'danh-sach'
      ? LichDanhSach
      : cheDo === 'thang'
        ? LichThang
        : boCuc === 'ngang'
          ? LichNgang
          : LuoiLich

  return (
    <section aria-label="Lịch họp" className="em-calendar min-w-0">
      <div className="em-calendar-title mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1>Lịch họp cơ quan</h1>
          <p className="text-sm text-slate-500">{NGAY_DAY_DU.format(bayGio)}</p>
        </div>
        {onMoDeXuat && (
          <button
            type="button"
            className="em-action inline-flex items-center gap-2"
            onClick={() => onMoDeXuat(ngayChon, 8)}
          >
            <Plus size={17} aria-hidden="true" /> Đề xuất lịch họp
          </button>
        )}
      </div>
      <BoLocLich
        tuKhoa={tuKhoa}
        setTuKhoa={setTuKhoa}
        setLichDangXemId={setLichDangXemId}
        phongLoc={phongLoc}
        setPhongLoc={setPhongLoc}
        cacPhong={cacPhong}
        trangThaiLoc={trangThaiLoc}
        setTrangThaiLoc={setTrangThaiLoc}
        cacTrangThai={cacTrangThai}
        coBoLoc={coBoLoc}
        xoaBoLoc={xoaBoLoc}
        khoangNgay={khoangNgay}
        onKhoangNgay={onKhoangNgay}
        doiKhoangNgay={doiKhoangNgay}
      />
      {loiTai && (
        <p
          role="alert"
          className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {loiTai}
        </p>
      )}
      {danhSach === null && !loiTai && (
        <p role="status" className="mb-3 text-sm text-slate-600">
          Đang tải lịch…
        </p>
      )}
      {!loiTai && danhSach !== null && (
        <div className="em-calendar-summary" aria-live="polite">
          <div>
            <span>
              Lịch trong {cheDo === 'thang' ? 'tháng' : cheDo === 'ngay' ? 'ngày' : 'tuần'} đang xem
            </span>
            <strong>{soCuocHop}</strong>
          </div>
          <div>
            <span>Đã xác nhận</span>
            <strong className="em-calendar-confirmed-count">{soDaXacNhan}</strong>
          </div>
          <div>
            <span>Đề xuất</span>
            <strong className="em-calendar-proposed-count">{soDeXuat}</strong>
          </div>
        </div>
      )}
      {!loiTai && danhSach !== null && coBoLoc && soCuocHop === 0 && (
        <p role="status" className="mb-3 text-sm text-slate-600">
          Không có lịch phù hợp trong khoảng đang xem. Hãy đổi khoảng lịch hoặc xóa bộ lọc.
        </p>
      )}
      <div className="em-calendar-paper min-w-0 rounded-xl border border-slate-200 bg-white">
        <div
          className={`bo-cuc-lich-hop grid min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white ${moLichTrongNgay ? 'em-calendar-day-open' : ''}`}
        >
          {moLichTrongNgay && (
            <ThanhBenLich
              moLichNho={moLichNho}
              setMoLichNho={setMoLichNho}
              onMoDeXuat={onMoDeXuat}
              ngayChon={ngayChon}
              chonNgay={chonNgay}
              cheDo={cheDo}
              setCheDo={setCheDo}
              laHomNay={laHomNay}
              bayGio={bayGio}
              loiTai={loiTai}
              danhSach={danhSach}
              lichNgayChon={lichNgayChon}
              coBoLoc={coBoLoc}
              lichDangXemId={lichDangXemId}
              moLich={moLich}
            />
          )}
          <div className="min-w-0">
            <ThanhCongCuLich
              chonNgay={chonNgay}
              cheDo={cheDo}
              chuyenKhoang={chuyenKhoang}
              nhanKhoangLich={nhanKhoangLich}
              moLichTrongNgay={moLichTrongNgay}
              setMoLichTrongNgay={setMoLichTrongNgay}
              boCuc={boCuc}
              setBoCuc={setBoCuc}
              setCheDo={setCheDo}
              ngayChon={ngayChon}
            />
            {boCuc === 'ngang' && cheDo !== 'thang' && onMoDeXuat && (
              <p className="border-b border-slate-200 bg-blue-50 px-3 py-2 text-xs text-blue-900">
                Kéo trên một hàng ngày để chọn giờ bắt đầu và kết thúc. Dùng nút Đề xuất lịch họp để
                nhập giờ bằng bàn phím.
              </p>
            )}
            <LichTheoGio
              ngayHienThi={ngayCanHienThi}
              lichTungNgay={lichTungNgay}
              ngayChon={ngayChon}
              bayGio={bayGio}
              cheDo={cheDo}
              onChonNgay={chonNgay}
              onXemLich={moLich}
              onXemThem={(ngay) => {
                chonNgay(ngay)
                setCheDo('ngay')
                setBoCuc('danh-sach')
              }}
              onMoDeXuat={
                onMoDeXuat &&
                ((ngay, gio, gioKetThuc) => {
                  chonNgay(ngay)
                  onMoDeXuat(ngay, gio, gioKetThuc)
                })
              }
            />
          </div>
        </div>
        <div className="em-calendar-legend">
          <span aria-live="polite" className="font-semibold">
            {danhSach === null ? 'Đang tải…' : soCuocHop + ' lịch họp'}
          </span>
          {['DA_XAC_NHAN', 'DE_XUAT', 'TU_CHOI', 'DA_HUY'].map((t) => (
            <span key={t}>
              <i className={trangThaiLich({ trangThai: t }).the} />
              {t === 'DA_HUY' ? 'Đã hủy / thay thế' : trangThaiLich({ trangThai: t }).ten}
            </span>
          ))}
        </div>
      </div>
      {lichDangXem && (
        <section
          ref={vungChiTiet}
          tabIndex={-1}
          aria-label="Chi tiết lịch họp"
          className="mt-4 scroll-mt-24 rounded-xl border border-slate-200 bg-white p-4"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold wrap-anywhere">
                  {lichDangXem.tieuDeCuocHop || 'Lịch #' + lichDangXem.lichHopId}
                </h2>
                <span className={'em-calendar-detail-status ' + trangThaiLich(lichDangXem).the}>
                  {trangThaiLich(lichDangXem).ten}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                {new Date(lichDangXem.thoiGianBatDau).toLocaleString('vi-VN')} –{' '}
                {new Date(lichDangXem.thoiGianKetThuc).toLocaleString('vi-VN')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLichDangXemId(null)}
              className={LOP_NUT + ' px-2'}
            >
              Đóng chi tiết
            </button>
          </div>
          {renderChiTiet(lichDangXem)}
        </section>
      )}
    </section>
  )
}
