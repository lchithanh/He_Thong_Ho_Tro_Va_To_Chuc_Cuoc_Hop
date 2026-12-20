import { coTheMoiLaiLoiMoi } from '../../utils/trangThaiLichMoi.js'
import BoLocThanhPhan from './BoLocThanhPhan.jsx'
import { khopTuKhoa } from '../../components/giaoDienPhongHop.js'
import { xemTienDoDoiLich } from '../../api/nghiepVuCuocHopApi.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import Building2 from 'lucide-react/dist/esm/icons/building-2.mjs'
import UserPlus from 'lucide-react/dist/esm/icons/user-plus.mjs'
import Users from 'lucide-react/dist/esm/icons/users.mjs'
import {
  guiLaiEmailLoiMoi,
  layNguoiCoTheMoi,
  layThanhVienCuocHop,
  moiDanhSachThanhVienCuocHop,
  moiLaiThanhVienCuocHop,
  phanLoaiLoiMoiCu,
  thuHoiLoiMoiNoiBo,
} from '../../api/thanhVienCuocHopApi.js'

import TepThuMoiFields from './TepThuMoiFields.jsx'
import { tenNguoiNhanGiayMoi, themTepVaoThuMoi, thongTinGiayMoi } from './taoGiayMoi.js'
import { layLichTheoCuocHop } from '../../api/cuocHopApi.js'

const TEN_TRANG_THAI_MOI = {
  CHO_PHAN_HOI: 'Chờ phản hồi',
  DA_XAC_NHAN: 'Đã xác nhận',
  TU_CHOI: 'Từ chối',
  DA_HUY: 'Đã thu hồi',
}

const TEN_VAI_TRO = {
  THAM_DU: 'Người tham dự',
  THU_KY: 'Thư ký',
  THU_KY_CUOC_HOP: 'Thư ký tổ chức',
  THU_KY_LANH_DAO: 'Thư ký lãnh đạo',
  CHU_TRI: 'Chủ trì',
}

const LOAI_THAM_DU = { BAT_BUOC: 'Bắt buộc tham dự', NAM_THONG_TIN: 'Tham dự để nắm thông tin', CHUA_PHAN_LOAI: 'Chưa phân loại' }
function nhanLoaiThamDu(loai) {
  return LOAI_THAM_DU[loai] ?? LOAI_THAM_DU.CHUA_PHAN_LOAI
}

function NhanLoai({ loai }) {
  return <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${loai === 'BAT_BUOC' ? 'bg-amber-50 text-amber-900' : loai === 'NAM_THONG_TIN' ? 'bg-blue-50 text-blue-900' : 'bg-slate-100 text-slate-700'}`}>{nhanLoaiThamDu(loai)}</span>
}

const TRUONG_LOC_NOI_BO = [['tenPhongBan', 'Phòng ban'], ['chucVu', 'Chức vụ']]
const TRUONG_LOC_THANH_VIEN = [...TRUONG_LOC_NOI_BO, ['vaiTroTaiCuocHop', 'Vai trò cuộc họp', TEN_VAI_TRO], ['loaiThamDu', 'Loại tham dự', LOAI_THAM_DU], ['trangThaiMoi', 'Trạng thái lời mời', TEN_TRANG_THAI_MOI]]

function mauTrangThaiMoi(trangThai) {
  if (trangThai === 'DA_XAC_NHAN') return 'bg-emerald-50 text-emerald-800'
  if (trangThai === 'TU_CHOI' || trangThai === 'DA_HUY') return 'bg-rose-50 text-rose-800'
  return 'bg-amber-50 text-amber-900'
}

export default function ThanhVienCuocHopThuKy({
  cuocHopId,
  token,
  choPhepMoi = true,
  onLapLich,
  lichHopIdKeHoachDaDuyet,
  thongTinCuocHop,
}) {
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [lanTai, setLanTai] = useState(0)
  const [phanHoiDoiLich, setPhanHoiDoiLich] = useState(null)
  const [nguoiChonIds, setNguoiChonIds] = useState([])
  const [phanLoaiMoi, setPhanLoaiMoi] = useState({})
  const [loaiMoiLai, setLoaiMoiLai] = useState('NAM_THONG_TIN')
  const [locLoaiMoi, setLocLoaiMoi] = useState('')
  const [dangPhanLoai, setDangPhanLoai] = useState(null)
  const [tuKhoa, setTuKhoa] = useState('')
  const [locNguoiMoi, setLocNguoiMoi] = useState({})
  const [locThanhVien, setLocThanhVien] = useState({})
  const [xacNhanMoi, setXacNhanMoi] = useState(false)
  const [dangMoi, setDangMoi] = useState(false)
  const [nguoiGuiLai, setNguoiGuiLai] = useState(null)
  const [dangGuiLai, setDangGuiLai] = useState(null)
  const [dangThuHoi, setDangThuHoi] = useState(null)
  const [loiTai, setLoiTai] = useState('')
  const [loiMoi, setLoiMoi] = useState('')
  const [thongBao, setThongBao] = useState('')
  const [nguoiCoTheMoi, setNguoiCoTheMoi] = useState(null)
  const [coLichDaXacNhan, setCoLichDaXacNhan] = useState(null)
  const [lichKeHoachDaDuyet, setLichKeHoachDaDuyet] = useState(null)
  const [lichKeHoachQuaHan, setLichKeHoachQuaHan] = useState(false)
  const [loiNguoiCoTheMoi, setLoiNguoiCoTheMoi] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    layThanhVienCuocHop(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setDanhSach(duLieu)
        setLoiTai('')
      })
      .catch((loi) => {
        if (!controller.signal.aborted) setLoiTai(loi.message)
      })

    if (choPhepMoi) {
      const duLieuLich = thongTinCuocHop
        ? Promise.resolve([{ ...thongTinCuocHop, trangThai: 'DA_XAC_NHAN' }])
        : layLichTheoCuocHop(cuocHopId, token, controller.signal)
      duLieuLich.then((lich) => {
          if (controller.signal.aborted) return
          const lichDuocDuyet = lich.find(
            (muc) => muc.lichHopId === lichHopIdKeHoachDaDuyet,
          ) ?? null
          const daXacNhan = lichDuocDuyet?.trangThai === 'DA_XAC_NHAN'
          const thoiGianBatDau = lichDuocDuyet?.thoiGianBatDau
          const lichChuaBatDau = Boolean(
            thoiGianBatDau && new Date(thoiGianBatDau).getTime() > new Date().getTime(),
          )
          setLichKeHoachDaDuyet(lichDuocDuyet)
          setLichKeHoachQuaHan(Boolean(
            thoiGianBatDau && !lichChuaBatDau,
          ))
          const coLichHopLe = daXacNhan && lichChuaBatDau && (!thongTinCuocHop || thongTinCuocHop.lichHopId === lichDuocDuyet?.lichHopId)
          setCoLichDaXacNhan(coLichHopLe)
          if (coLichHopLe) return layNguoiCoTheMoi(cuocHopId, token, controller.signal)
        })
        .then((duLieu) => {
          if (controller.signal.aborted) return
          setNguoiCoTheMoi(duLieu ?? null)
          setLoiNguoiCoTheMoi('')
        })
        .catch((loi) => {
          if (controller.signal.aborted) return
          setNguoiCoTheMoi(null)
          setLoiNguoiCoTheMoi(loi.message)
        })
    }

    return () => controller.abort()
  }, [cuocHopId, token, lanTai, choPhepMoi, lichHopIdKeHoachDaDuyet, thongTinCuocHop, phienDongBo])

  useEffect(() => {
    const controller = new AbortController()
    layLichTheoCuocHop(cuocHopId, token, controller.signal)
      .then((ds) => {
        const lich = ds.find((muc) => muc.laLichDoi && muc.trangThai === 'DE_XUAT')
        return lich ? xemTienDoDoiLich(lich.lichHopId, token, controller.signal) : null
      })
      .then((tienDo) => {
        if (!controller.signal.aborted) setPhanHoiDoiLich({
          cuocHopId, theoNguoi: new Map([
            ...(tienDo?.phanHoiBatBuoc ?? tienDo?.phanHoiNoiBo ?? []).filter(muc => muc.nguoiDungId != null)
              .map(muc => [muc.nguoiDungId, { batBuoc: true, dongY: muc.dongY }]),
            ...(tienDo?.chiThongBao ?? []).filter(muc => muc.nguoiDungId != null)
              .map(muc => [muc.nguoiDungId, { batBuoc: false, dongY: null }]),
          ]),
        })
      })
      .catch(() => { if (!controller.signal.aborted) setPhanHoiDoiLich(null) })
    return () => controller.abort()
  }, [cuocHopId, token, lanTai, phienDongBo])

  const phanHoiTheoNguoi = phanHoiDoiLich?.cuocHopId === cuocHopId ? phanHoiDoiLich.theoNguoi : null
  const nguoiChon = (nguoiCoTheMoi ?? []).filter((nguoi) => nguoiChonIds.includes(nguoi.nguoiDungId))
  const ketQuaTim = nguoiCoTheMoi?.filter((nguoi) =>
    khopTuKhoa([nguoi.hoTen, nguoi.chucVu, nguoi.tenPhongBan].filter(Boolean).join(' '), tuKhoa)
      && (!locLoaiMoi || (nguoi.loaiThamDuDeXuat ?? 'BO_SUNG') === locLoaiMoi)
      && Object.entries(locNguoiMoi).every(([khoa, giaTri]) => !giaTri || nguoi[khoa] === giaTri))
  const thanhVienHienThi = danhSach?.filter((nguoi) =>
    Object.entries(locThanhVien).every(([khoa, giaTri]) => !giaTri || nguoi[khoa] === giaTri))


  const loaiCuaNguoi = (nguoi) => nguoi.loaiThamDuDeXuat ?? phanLoaiMoi[nguoi.nguoiDungId] ?? 'NAM_THONG_TIN'
  const tongMoi = danhSach?.filter(muc => muc.vaiTroTaiCuocHop === 'THAM_DU') ?? []
  const soBatBuocVang = tongMoi.filter(muc => muc.loaiThamDu === 'BAT_BUOC' && ['TU_CHOI', 'DA_HUY'].includes(muc.trangThaiMoi)).length

  async function phanLoaiCu(thanhVien, loai) {
    if (!loai || dangPhanLoai != null) return
    setDangPhanLoai(thanhVien.nguoiDungId)
    setLoiMoi('')
    setThongBao('')
    try {
      await phanLoaiLoiMoiCu(cuocHopId, thanhVien.nguoiDungId, loai, thanhVien.phienBanLoiMoi, token)
      setThongBao(`Đã cập nhật loại tham dự của ${thanhVien.hoTen}.`)
      setLanTai(lan => lan + 1)
    } catch (error) {
      setLoiMoi(error.message)
    } finally {
      setDangPhanLoai(null)
    }
  }

  async function thuHoi(thanhVien) {
    if (dangThuHoi != null || !window.confirm(`Thu hồi lời mời của ${thanhVien.hoTen}?`)) return
    setDangThuHoi(thanhVien.nguoiDungId)
    setLoiMoi('')
    setThongBao('')
    try {
      await thuHoiLoiMoiNoiBo(cuocHopId, thanhVien.nguoiDungId, token)
      setDanhSach((ds) => ds?.map((muc) => muc.nguoiDungId === thanhVien.nguoiDungId
        ? { ...muc, trangThaiMoi: 'DA_HUY' } : muc))
      setNguoiGuiLai((muc) => muc?.nguoiDungId === thanhVien.nguoiDungId ? null : muc)
      setThongBao('Đã thu hồi lời mời họp.')
      setLanTai((lan) => lan + 1)
    } catch (error) {
      setLoiMoi(error.message)
    } finally {
      setDangThuHoi(null)
    }
  }

  function chonNguoi(id, daChon) {
    setXacNhanMoi(false)
    setNguoiChonIds((hienTai) => daChon ? [...hienTai, id] : hienTai.filter((muc) => muc !== id))
  }

  function giayMoiCho(nguoiNhan) {
    return thongTinGiayMoi(thongTinCuocHop, nguoiNhan.map(tenNguoiNhanGiayMoi).join('; '))
  }

  async function guiLaiLoiMoi(event) {
    event.preventDefault()
    if (dangGuiLai !== null || !nguoiGuiLai || !choPhepMoi || !coLichDaXacNhan) return
    const nguoi = nguoiGuiLai
    const duLieu = new FormData(event.currentTarget)
    setDangGuiLai(nguoi.nguoiDungId)
    setLoiMoi('')
    setThongBao('')
    try {
      const email = await themTepVaoThuMoi({}, duLieu, giayMoiCho([nguoi]))
      const laMoiLai = ['DA_HUY', 'TU_CHOI'].includes(nguoi.trangThaiMoi)
      if (laMoiLai) {
        await moiLaiThanhVienCuocHop(cuocHopId, nguoi.nguoiDungId, email, loaiMoiLai, nguoi.phienBanLoiMoi, token)
        setThongBao(`Đã mời lại ${nguoi.hoTen}. Người này cần phản hồi lời mời mới.`)
        setLanTai(lan => lan + 1)
      } else {
        await guiLaiEmailLoiMoi(cuocHopId, nguoi.nguoiDungId, email, token)
        setThongBao(`Đã yêu cầu gửi lại email lời mời cho ${nguoi.hoTen}.`)
      }
      setNguoiGuiLai(null)
    } catch (loi) {
      setLoiMoi(loi.message)
    } finally {
      setDangGuiLai(null)
    }
  }

  async function xuLyMoi(event) {
    event.preventDefault()
    if (dangMoi || !choPhepMoi || !coLichDaXacNhan || !nguoiChon.length) return
    if (!xacNhanMoi) {
      setXacNhanMoi(true)
      return
    }

    const form = event.currentTarget
    const duLieu = new FormData(form)
    setDangMoi(true)
    setLoiMoi('')
    setThongBao('')

    try {
      const email = await themTepVaoThuMoi({}, duLieu, giayMoiCho(nguoiChon))
      await moiDanhSachThanhVienCuocHop(cuocHopId, nguoiChon.map((nguoi) => nguoi.nguoiDungId), email, token,
        Object.fromEntries(nguoiChon.map(nguoi => [nguoi.nguoiDungId, loaiCuaNguoi(nguoi)])))
      const thanhVienMoi = nguoiChon.map((nguoi) => ({
        ...nguoi,
        vaiTroTaiCuocHop: 'THAM_DU',
        trangThaiMoi: 'CHO_PHAN_HOI',
        trangThaiThamDu: 'CHUA_DIEM_DANH',
        loaiThamDu: loaiCuaNguoi(nguoi),
      }))
      setDanhSach((hienTai) => {
        const idsHienTai = new Set((hienTai || []).map((nguoi) => nguoi.nguoiDungId))
        return [
          ...(hienTai || []),
          ...thanhVienMoi.filter((nguoi) => !idsHienTai.has(nguoi.nguoiDungId)),
        ]
      })
      form.reset()
      setNguoiChonIds([])
      setPhanLoaiMoi({})
      setXacNhanMoi(false)
      setThongBao(`Đã mời ${nguoiChon.length} người tham dự cuộc họp.`)
      setLanTai((hienTai) => hienTai + 1)
    } catch (loi) {
      setLoiMoi(loi.message)
    } finally {
      setDangMoi(false)
    }
  }

  const lichCuChoXacNhan = lichKeHoachDaDuyet?.trangThai === 'DE_XUAT' && !lichKeHoachQuaHan

  return (
    <section className="space-y-4">
      {choPhepMoi && coLichDaXacNhan === null && (
        <p role="status" className="text-sm text-slate-600">Đang kiểm tra lịch họp…</p>
      )}
      {choPhepMoi && coLichDaXacNhan === false && (
        <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div>
            <p className="text-sm font-semibold text-amber-950">
              {lichKeHoachQuaHan
                ? 'Lịch trong bản kế hoạch đã duyệt đã bắt đầu hoặc đã qua'
                : lichCuChoXacNhan
                  ? 'Lịch của hồ sơ cũ đang chờ xác nhận'
                  : 'Cần đề xuất lịch họp mới'}
            </p>
            <p className="mt-1 text-sm text-amber-900">
              {lichKeHoachQuaHan
                ? `Lịch #${lichKeHoachDaDuyet?.lichHopId} đã bắt đầu hoặc đã qua. Hãy chọn lịch tương lai trên Calendar, cập nhật bản kế hoạch và trình duyệt lại; lời mời sẽ mở khi kế hoạch và lịch mới được duyệt.`
                : lichCuChoXacNhan
                  ? `Người đã duyệt hồ sơ có thể xác nhận lịch #${lichKeHoachDaDuyet.lichHopId} trên Calendar.`
                  : 'Hãy đề xuất lịch tương lai, cập nhật kế hoạch và trình duyệt lại trước khi mời.'}
            </p>
          </div>
          {onLapLich && (
            <button
              type="button"
              onClick={() => onLapLich(cuocHopId)}
              className="rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm font-semibold text-amber-950 transition hover:bg-amber-100"
            >
              {lichCuChoXacNhan ? 'Xem lịch trên Calendar' : 'Đề xuất lại lịch'}
            </button>
          )}
        </div>
      )}
      {choPhepMoi && coLichDaXacNhan && !loiNguoiCoTheMoi && (
        <form onSubmit={xuLyMoi} className="space-y-3">
          <label className="block text-sm font-semibold text-slate-700">
            Tìm thành viên
            <input type="search" value={tuKhoa} onChange={(event) => setTuKhoa(event.target.value)}
              disabled={dangMoi}
              placeholder="Tên, chức vụ hoặc phòng ban"
              className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2" />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-semibold">Thành phần đề xuất
              <select className="ml-2 rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm" value={locLoaiMoi} onChange={e => setLocLoaiMoi(e.target.value)}>
                <option value="">Tất cả</option>
                <option value="BAT_BUOC">Bắt buộc tham dự</option>
                <option value="NAM_THONG_TIN">Nắm thông tin</option>
                <option value="BO_SUNG">Ngoài đề xuất</option>
              </select>
            </label>
            <button type="button" disabled={dangMoi || !nguoiCoTheMoi?.some(n => n.loaiThamDuDeXuat)} className="rounded-lg border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800 disabled:opacity-50" onClick={() => {
              setNguoiChonIds(ds => [...new Set([...ds, ...nguoiCoTheMoi.filter(n => n.loaiThamDuDeXuat).map(n => n.nguoiDungId)])])
              setXacNhanMoi(false)
            }}>Chọn tất cả người trong đề xuất</button>
          </div>
          <fieldset disabled={dangMoi} className="space-y-2">
            <legend className="text-sm font-semibold text-slate-900">
              Chọn người tham dự · Đã chọn {nguoiChon.length}
            </legend>
            {nguoiCoTheMoi?.length > 0 && (
              <BoLocThanhPhan danhSach={nguoiCoTheMoi} cacTruong={TRUONG_LOC_NOI_BO}
                giaTri={locNguoiMoi} onDoi={setLocNguoiMoi} soKetQua={ketQuaTim.length} />
            )}
            {nguoiCoTheMoi === null ? <p role="status" className="text-sm">Đang tải người dùng…</p>
              : !ketQuaTim.length && <p className="text-sm">Không có người phù hợp.</p>}
            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
              {[...(ketQuaTim ?? [])].sort((a,b) => Number(Boolean(b.loaiThamDuDeXuat)) - Number(Boolean(a.loaiThamDuDeXuat))).map((nguoi) => (
                <div
                  key={nguoi.nguoiDungId}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${
                    nguoiChonIds.includes(nguoi.nguoiDungId)
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-slate-200 bg-white hover:border-emerald-300'
                  }`}
                >
                  <input type="checkbox" aria-label={`Chọn ${nguoi.hoTen}`} className="mt-1 size-4 accent-emerald-800" checked={nguoiChonIds.includes(nguoi.nguoiDungId)}
                    onChange={(event) => chonNguoi(nguoi.nguoiDungId, event.target.checked)} />
                  <span className="min-w-36 flex-1">
                    <span className="block font-semibold text-slate-900">{nguoi.hoTen}
                    </span>
                    {nguoi.trungLich && <span className="font-semibold text-amber-700">Trùng lịch đã xác nhận · vẫn có thể mời</span>}
                    <span className="mt-1 grid gap-x-3 gap-y-1 text-xs text-slate-600 sm:grid-cols-2">
                      <span><strong>Phòng ban:</strong> {nguoi.tenPhongBan || 'Chưa phân công'}</span>
                      <span><strong>Chức vụ:</strong> {nguoi.chucVu || 'Chưa cập nhật'}</span>
                      <span><strong>Loại tham dự:</strong> {nguoi.loaiThamDuDeXuat ? <NhanLoai loai={nguoi.loaiThamDuDeXuat} /> : 'Ngoài đề xuất'}</span>
                    </span>
                  </span>
                  {!nguoi.loaiThamDuDeXuat && nguoiChonIds.includes(nguoi.nguoiDungId) && <select aria-label={`Loại tham dự của ${nguoi.hoTen}`} className="max-w-full rounded-lg border border-slate-300 bg-white p-2 text-xs" value={loaiCuaNguoi(nguoi)} onChange={e => { setPhanLoaiMoi(ds => ({...ds, [nguoi.nguoiDungId]: e.target.value})); setXacNhanMoi(false) }}>
                    <option value="NAM_THONG_TIN">Nắm thông tin</option><option value="BAT_BUOC">Bắt buộc tham dự</option>
                  </select>}
                </div>
              ))}
            </div>
          </fieldset>
          {xacNhanMoi && (
            <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm">
              <div>
                <p className="font-bold text-emerald-950">Kiểm tra trước khi gửi · {nguoiChon.length} người</p>
                <p className="mt-1 text-xs text-emerald-900">
                  Sau khi xác nhận, lời mời sẽ xuất hiện trong mục Lời mời họp của từng người.
                </p>
              </div>
              <ul className="max-h-52 space-y-2 overflow-y-auto">
                {nguoiChon.map((nguoi) => (
                  <li key={nguoi.nguoiDungId} className="rounded-lg bg-white p-3">
                    <p className="font-semibold text-slate-900">{nguoi.hoTen}</p>
                    {nguoi.trungLich && <p className="text-sm text-amber-700">Trùng lịch cá nhân (không chặn gửi)</p>}
                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      Phòng ban: {nguoi.tenPhongBan || 'Chưa phân công'}
                      {' · '}Chức vụ: {nguoi.chucVu || 'Chưa cập nhật'}
                      {' · '}<NhanLoai loai={loaiCuaNguoi(nguoi)} />
                    </p>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                disabled={dangMoi}
                className="text-sm font-semibold text-emerald-900 underline underline-offset-2"
                onClick={() => setXacNhanMoi(false)}
              >
                Quay lại chọn
              </button>
            </div>
          )}
          <div hidden={!xacNhanMoi}>

            <TepThuMoiFields thongTinCuocHop={thongTinCuocHop} disabled={!xacNhanMoi || dangMoi} layThongTin={() => giayMoiCho(nguoiChon)} />
          </div>
          <button
            type="submit"
            disabled={dangMoi || !nguoiChon.length}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-55"
          >
            <UserPlus size={16} />
            {dangMoi ? 'Đang gửi lời mời…' : xacNhanMoi ? 'Xác nhận mời' : 'Mời thành viên'}
          </button>
        </form>
      )}

      {choPhepMoi && loiNguoiCoTheMoi && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-xs leading-5 text-red-800">{loiNguoiCoTheMoi}</p>}
      {loiMoi && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-xs leading-5 text-red-800">{loiMoi}</p>}
      {loiTai && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-xs leading-5 text-red-800">{loiTai}</p>}
      {thongBao && <p role="status" className="rounded-lg bg-emerald-50 p-2.5 text-xs leading-5 text-emerald-800">{thongBao}</p>}

      <div className="border-t border-slate-100 pt-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900">Danh sách thành viên và lời mời</h3>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
            <Users size={13} />
            {danhSach?.length ?? '—'}
          </span>
        </div>

        {danhSach && <div className="grid grid-cols-2 gap-2 mb-3 sm:grid-cols-4">
          {[['Chờ phản hồi', 'CHO_PHAN_HOI'], ['Đã xác nhận','DA_XAC_NHAN'], ['Từ chối / xin vắng','TU_CHOI'], ['Đã thu hồi','DA_HUY']].map(([ten,ma]) =>
            <button key={ma} type="button" aria-pressed={locThanhVien.trangThaiMoi === ma} className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-left text-xs phong-toi:bg-phong-mat-noi" onClick={() => setLocThanhVien(ds => ({...ds, trangThaiMoi: ds.trangThaiMoi === ma ? '' : ma}))}>
              <span className="block text-lg font-bold tabular-nums">{tongMoi.filter(muc => muc.trangThaiMoi === ma).length}</span>{ten}
            </button>)}
        </div>}
        {soBatBuocVang > 0 && <div role="status" className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900"><strong>{soBatBuocVang} người bắt buộc đã từ chối, xin vắng hoặc bị thu hồi.</strong> Kiểm tra lý do và xử lý trước khi tổ chức họp.</div>}
        {!loiTai && danhSach === null && (
          <p role="status" className="text-sm text-slate-500">Đang tải thành viên…</p>
        )}
        {danhSach?.length === 0 && (
          <p className="text-sm text-slate-500">Chưa có thành viên được mời.</p>
        )}
        {nguoiGuiLai && choPhepMoi && coLichDaXacNhan && (
          <form onSubmit={guiLaiLoiMoi} key={nguoiGuiLai.nguoiDungId} className="mb-3 space-y-3 rounded-xl border border-blue-200 bg-blue-50 p-3">
            <h4 className="text-sm font-semibold">{['DA_HUY', 'TU_CHOI'].includes(nguoiGuiLai.trangThaiMoi) ? 'Mời lại' : 'Gửi lại email cho'} {nguoiGuiLai.hoTen}</h4>
            {['DA_HUY', 'TU_CHOI'].includes(nguoiGuiLai.trangThaiMoi) && <div className="space-y-2 text-sm"><p>Lời mời sẽ trở về Chờ phản hồi. Người nhận phải xác nhận lại.</p>{nguoiGuiLai.loaiThamDu === 'CHUA_PHAN_LOAI' || !nguoiGuiLai.loaiThamDu ? <label>Loại tham dự <select className="rounded border border-slate-200 bg-white p-2" value={loaiMoiLai} onChange={e => setLoaiMoiLai(e.target.value)}><option value="NAM_THONG_TIN">Nắm thông tin</option><option value="BAT_BUOC">Bắt buộc tham dự</option></select></label> : <NhanLoai loai={nguoiGuiLai.loaiThamDu} />}</div>}

            <TepThuMoiFields thongTinCuocHop={thongTinCuocHop} disabled={dangGuiLai !== null} layThongTin={() => giayMoiCho([nguoiGuiLai])} />
            <div className="flex gap-3">
              <button type="submit" disabled={dangGuiLai !== null} className="rounded-lg bg-blue-800 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">
                {dangGuiLai !== null ? 'Đang yêu cầu…' : ['DA_HUY','TU_CHOI'].includes(nguoiGuiLai.trangThaiMoi) ? 'Xác nhận mời lại' : 'Gửi lại email'}
              </button>
              <button type="button" disabled={dangGuiLai !== null} onClick={() => setNguoiGuiLai(null)} className="text-sm font-semibold text-slate-700">
                Hủy
              </button>
            </div>
          </form>
        )}
        {danhSach?.length > 0 && <>
          <BoLocThanhPhan danhSach={danhSach} cacTruong={TRUONG_LOC_THANH_VIEN}
            giaTri={locThanhVien} onDoi={setLocThanhVien} soKetQua={thanhVienHienThi.length} />
          {!thanhVienHienThi.length && <p className="text-sm">Không có thành viên phù hợp.</p>}
          <ul className="max-h-96 space-y-2 overflow-y-auto pr-1">
            {thanhVienHienThi.map((thanhVien) => (
              <li key={thanhVien.nguoiDungId} className="flex flex-wrap items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 phong-toi:border-phong-vien phong-toi:bg-phong-mat">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-800">
                  <Building2 size={15} />
                </span>
                <span className="min-w-36 flex-1">
                  <span className="block break-words text-sm font-semibold text-slate-900">{thanhVien.hoTen}</span>
                  {thanhVien.trungLich && <span className="text-xs font-medium text-amber-700">Trùng lịch cá nhân</span>}
                  {thanhVien.vaiTroTaiCuocHop === 'THAM_DU' && <div className="mt-1 space-y-1"><NhanLoai loai={thanhVien.loaiThamDu} /><span className="block text-xs text-slate-600">Đã mời · {dinhDangNgayGio(thanhVien.ngayMoi)}</span>{thanhVien.thoiGianPhanHoi && <p className="text-xs text-slate-600">Phản hồi lúc {dinhDangNgayGio(thanhVien.thoiGianPhanHoi)}</p>}{thanhVien.lyDoPhanHoi && <p className="whitespace-pre-wrap wrap-anywhere rounded-lg bg-slate-50 p-2 text-xs phong-toi:bg-phong-mat-noi">Lý do {thanhVien.loaiPhanHoi === 'XIN_VANG' ? 'xin vắng' : 'từ chối'}: {thanhVien.lyDoPhanHoi}</p>}</div>}
                  <span className="mt-1 grid gap-x-3 gap-y-1 text-xs text-slate-600 sm:grid-cols-2">
                    <span><strong>Phòng ban:</strong> {thanhVien.tenPhongBan || 'Chưa phân công'}</span>
                    <span><strong>Chức vụ:</strong> {thanhVien.chucVu || 'Chưa cập nhật'}</span>
                    <span><strong>Vai trò:</strong> {TEN_VAI_TRO[thanhVien.vaiTroTaiCuocHop] || thanhVien.vaiTroTaiCuocHop || 'Chưa xác định'}</span>
                  </span>
                </span>
                {(thanhVien.vaiTroTaiCuocHop === 'THAM_DU' || phanHoiTheoNguoi?.has(thanhVien.nguoiDungId)) && (
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    {thanhVien.vaiTroTaiCuocHop === 'THAM_DU' && <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${mauTrangThaiMoi(thanhVien.trangThaiMoi)}`}>
                      {thanhVien.trangThaiMoi === 'TU_CHOI' && thanhVien.loaiPhanHoi === 'XIN_VANG' ? 'Đã báo xin vắng' : TEN_TRANG_THAI_MOI[thanhVien.trangThaiMoi] ?? thanhVien.trangThaiMoi}
                    </span>}
                    {phanHoiTheoNguoi?.has(thanhVien.nguoiDungId) && (
                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-900">
                        {phanHoiTheoNguoi.get(thanhVien.nguoiDungId).batBuoc === false ? 'Chỉ nắm bắt thông tin'
                          : phanHoiTheoNguoi.get(thanhVien.nguoiDungId).dongY === true ? 'Bắt buộc · Đã đồng ý'
                            : phanHoiTheoNguoi.get(thanhVien.nguoiDungId).dongY === false ? 'Bắt buộc · Không đồng ý' : 'Bắt buộc · Chờ phản hồi'}
                      </span>
                    )}
                    {choPhepMoi && coLichDaXacNhan && thanhVien.loaiThamDu === 'CHUA_PHAN_LOAI' && thanhVien.trangThaiThamDu === 'CHUA_DIEM_DANH' && ['CHO_PHAN_HOI','DA_XAC_NHAN'].includes(thanhVien.trangThaiMoi) && <select aria-label={`Bổ sung loại tham dự cho ${thanhVien.hoTen}`} value="" disabled={dangPhanLoai != null || dangGuiLai != null || dangThuHoi != null} className="rounded-lg border border-slate-200 bg-white p-2 text-xs" onChange={e => phanLoaiCu(thanhVien,e.target.value)}><option value="">Bổ sung loại tham dự</option><option value="BAT_BUOC">Bắt buộc tham dự</option><option value="NAM_THONG_TIN">Nắm thông tin</option></select>}
                    {choPhepMoi && coLichDaXacNhan && coTheMoiLaiLoiMoi(thanhVien) && !phanHoiTheoNguoi?.has(thanhVien.nguoiDungId) && <button type="button" disabled={dangGuiLai !== null || dangMoi || dangThuHoi !== null} className="rounded-lg border border-emerald-300 px-3 py-2 text-xs font-semibold text-emerald-800 disabled:opacity-50" onClick={() => {setNguoiGuiLai(thanhVien); setLoaiMoiLai(['BAT_BUOC','NAM_THONG_TIN'].includes(thanhVien.loaiThamDu) ? thanhVien.loaiThamDu : 'NAM_THONG_TIN')}}><UserPlus size={13} className="mr-1 inline"/> Mời lại</button>}
                    {choPhepMoi && coLichDaXacNhan && thanhVien.vaiTroTaiCuocHop === 'THAM_DU'
                      && ['CHO_PHAN_HOI', 'DA_XAC_NHAN'].includes(thanhVien.trangThaiMoi)
                      && thanhVien.trangThaiThamDu === 'CHUA_DIEM_DANH'
                      && !phanHoiTheoNguoi?.has(thanhVien.nguoiDungId) && (
                      <button type="button" disabled={dangThuHoi != null || dangGuiLai != null || dangMoi}
                        aria-label={`Thu hồi lời mời của ${thanhVien.hoTen}`}
                        className="text-xs font-semibold text-rose-800 underline disabled:opacity-50"
                        onClick={() => thuHoi(thanhVien)}>
                        {dangThuHoi === thanhVien.nguoiDungId ? 'Đang thu hồi…' : 'Thu hồi lời mời'}
                      </button>
                    )}
                    {thanhVien.vaiTroTaiCuocHop === 'THAM_DU' && !phanHoiTheoNguoi?.has(thanhVien.nguoiDungId) && choPhepMoi && coLichDaXacNhan && thanhVien.trangThaiMoi === 'CHO_PHAN_HOI' && (
                      <button type="button" disabled={dangGuiLai !== null} aria-label={`Gửi lại email cho ${thanhVien.hoTen}`}
                        className="text-xs font-semibold text-blue-800 underline disabled:opacity-50"
                        onClick={() => setNguoiGuiLai(thanhVien)}>
                        {dangGuiLai === thanhVien.nguoiDungId ? 'Đang yêu cầu…' : 'Gửi lại email'}
                      </button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>}
      </div>
    </section>
  )
}
