import { useKetThucHoSo } from './useKetThucHoSo.js'
import { useTaiHoSo } from './useTaiHoSo.js'
import { useEffect, useRef, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { batDauCuocHop } from '../../api/dieuHanhApi.js'
import { layChiTietDeXuat, tiepNhanDeXuat } from '../../api/deXuatApi.js'
import { layLuaChonKeHoach } from '../../api/keHoachApi.js'

const TABS = [
  { id: 'thong-tin', ten: 'Đề xuất & thông tin' },
  { id: 'ke-hoach', ten: 'Lịch & kế hoạch' },
  { id: 'loi-moi', ten: 'Lời mời & thành viên' },
  { id: 'diem-danh', ten: 'Điểm danh' },
  { id: 'bieu-quyet', ten: 'Biểu quyết' },
  { id: 'bau-chon', ten: 'Bầu chọn' },
  { id: 'nghi-quyet', ten: 'Nghị quyết' },
  { id: 'bien-ban', ten: 'Biên bản' },
  { id: 'ket-luan', ten: 'Kết luận' },
  { id: 'lich-su', ten: 'Lịch sử xử lý' },
]

export function useChiTietHoSo({
  cuocHopId,
  token,
  nguoiDung,
  onDaTiepNhan,
  onMoPhongHop,
  tabBanDau,
  onChonTab,
  chiXem,
}) {
  const phienDongBo = useDongBoDuLieu()
  const [chiTiet, setChiTiet] = useState(null)

  const [dangTiepNhan, setDangTiepNhan] = useState(false)
  const [loiTiepNhan, setLoiTiepNhan] = useState('')
  const [choDoiLich, setChoDoiLich] = useState(null)
  const [moLichTaiHoSo, setMoLichTaiHoSo] = useState(false)
  const [lichMoiTao, setLichMoiTao] = useState(null)
  const tieuDeFormLich = useRef(null)
  const formKeHoachRef = useRef(null)
  const phanLichRef = useRef(null)
  const phanLoiMoiRef = useRef(null)
  const [thongBaoTiepNhan, setThongBaoTiepNhan] = useState('')
  const [dangBatDau, setDangBatDau] = useState(false)
  const [lanCapNhatDieuKien, setLanCapNhatDieuKien] = useState(0)
  const [loiBatDau, setLoiBatDau] = useState('')
  const [tabNoiBo, setTabNoiBo] = useState(tabBanDau)
  const tabHienTai = onChonTab ? tabBanDau : tabNoiBo
  const setTabHienTai = (tab) => (onChonTab ? onChonTab(tab) : setTabNoiBo(tab))
  const ketThuc = useKetThucHoSo({
    chiTiet,
    cuocHopId,
    token,
    phienDongBo,
    setChiTiet,
    nguoiDung,
    onDaTiepNhan,
    setTabHienTai,
  })
  const [moThongTinVanBan, setMoThongTinVanBan] = useState(false)
  const [luaChonKeHoach, setLuaChonKeHoach] = useState(null)
  const [loiLuaChon, setLoiLuaChon] = useState('')
  const [moFormCapNhatKeHoach, setMoFormCapNhatKeHoach] = useState(false)

  const [thongBaoChuyenCap, setThongBaoChuyenCap] = useState('')
  const buocXuLy = chiTiet?.buocXuLyHienTai

  const laNguoiRaSoat = chiTiet?.nguoiDangXuLyId === nguoiDung?.nguoiDungId
  const buocThuKyLanhDao = ['CHO_THU_KY_LANH_DAO', 'THU_KY_LANH_DAO_XU_LY'].includes(buocXuLy)

  const duLieu = useTaiHoSo({
    cuocHopId,
    token,
    setChiTiet,
    phienDongBo,
    chiXem,
    buocThuKyLanhDao,
    laNguoiRaSoat,
    buocXuLy,
  })
  const { setLoi, yeuCauDuyet } = duLieu

  async function xuLyTiepNhan() {
    if (dangTiepNhan || chiTiet?.trangThai !== 'CHO_TIEP_NHAN') return

    setDangTiepNhan(true)
    setLoiTiepNhan('')

    try {
      const ketQua = await tiepNhanDeXuat(cuocHopId, token)
      const thayDoi = {
        trangThai: ketQua.trangThai,
        buocXuLyHienTai: ketQua.buocXuLyHienTai,
      }

      setChiTiet((hienTai) => ({ ...hienTai, ...thayDoi }))
      onDaTiepNhan?.(cuocHopId, thayDoi)
      setThongBaoTiepNhan(ketQua.message || 'Tiếp nhận đề xuất thành công.')
      setTabHienTai('ke-hoach')
    } catch (loiKhiTiepNhan) {
      const thongBao = {
        401: 'Phiên đăng nhập không còn hợp lệ.',
        403: 'Tài khoản này không có quyền tiếp nhận đề xuất.',
        409: 'Trạng thái đề xuất đã thay đổi. Hãy tải lại trang.',
      }

      setLoiTiepNhan(thongBao[loiKhiTiepNhan.status] || 'Không tiếp nhận được đề xuất.')
    } finally {
      setDangTiepNhan(false)
    }
  }

  function taiLaiChiTiet() {
    layChiTietDeXuat(cuocHopId, token)
      .then((muc) => {
        setChiTiet(muc)
        onDaTiepNhan?.(cuocHopId, muc)
      })
      .catch((error) => setLoi(error.message))
  }

  async function xuLyBatDau(lyDoNgoaiLe) {
    if (!duocBatDau || dangBatDau) return
    setDangBatDau(true)
    setLoiBatDau('')
    try {
      const ketQua = await batDauCuocHop(cuocHopId, token, lyDoNgoaiLe)
      setChiTiet((hienTai) => ({ ...hienTai, ...ketQua }))
      onDaTiepNhan?.(cuocHopId, ketQua)
      if (onMoPhongHop) onMoPhongHop(cuocHopId)
      else setTabHienTai('diem-danh')
    } catch (loi) {
      setLoiBatDau(loi.message)
    } finally {
      setDangBatDau(false)
    }
  }

  const dangLapKeHoach =
    chiTiet?.duocLapKeHoach &&
    chiTiet.trangThai === 'DANG_CHUAN_BI' &&
    chiTiet.buocXuLyHienTai === 'LAP_KE_HOACH'
  const dangToChuc =
    chiTiet?.trangThai === 'DA_DUYET' && chiTiet.buocXuLyHienTai === 'THU_KY_TO_CHUC'
  const laThuKy = chiTiet?.duocToChuc === true
  const [moSoanKetLuan, setMoSoanKetLuan] = useState(false)
  const coLichXacNhan = chiTiet?.coLichDaXacNhan === true
  const dangMoCapNhatKeHoach = moFormCapNhatKeHoach && laThuKy && dangToChuc
  const hienFormKeHoach = !chiXem && (dangLapKeHoach || dangMoCapNhatKeHoach)
  const coKhachNgoai = chiTiet?.coKhachMoiBenNgoai
  useEffect(() => {
    if (chiXem || !hienFormKeHoach || tabHienTai !== 'ke-hoach') return
    const controller = new AbortController()
    layLuaChonKeHoach(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setLuaChonKeHoach(duLieu)
        setLoiLuaChon('')
      })
      .catch((loi) => {
        if (controller.signal.aborted) return
        setLuaChonKeHoach(null)
        setLoiLuaChon(loi.message)
      })
    return () => controller.abort()
  }, [chiXem, cuocHopId, token, hienFormKeHoach, tabHienTai, coKhachNgoai])
  const dangDienRa = chiTiet?.trangThai === 'DANG_DIEN_RA'
  const daKetThuc = chiTiet?.trangThai === 'DA_KET_THUC'
  const coBanGiao = chiTiet?.yeuCauBanGiaoId != null
  const laChuTri =
    chiTiet?.nguoiChuTriId != null &&
    Number(nguoiDung?.nguoiDungId) === Number(chiTiet.nguoiChuTriId)
  const coQuyenBatDau = dangToChuc && (laChuTri || (!chiXem && laThuKy))
  const duocBatDau = coQuyenBatDau && coLichXacNhan
  const hienThanhVien = Boolean(
    chiTiet &&
    (chiXem
      ? laChuTri || nguoiDung?.nguoiDungId === chiTiet.nguoiDeXuatId
      : laThuKy || coBanGiao) &&
    (dangToChuc || dangDienRa || daKetThuc),
  )
  const choTiepNhan = chiTiet?.trangThai === 'CHO_TIEP_NHAN'
  const coTheTiepNhan = choTiepNhan && !chiXem && chiTiet.duocLapKeHoach
  function moFormLich() {
    if (moLichTaiHoSo) {
      tieuDeFormLich.current?.focus()
      return
    }
    setMoLichTaiHoSo(true)
  }
  useEffect(() => {
    if (moLichTaiHoSo && tabHienTai === 'ke-hoach') tieuDeFormLich.current?.focus()
  }, [moLichTaiHoSo, tabHienTai])

  // Quyền xem từng tab phụ thuộc vai trò trong cuộc họp và giai đoạn xử lý.
  // Backend vẫn kiểm tra quyền khi nhận từng yêu cầu.
  const cacTab = TABS.filter(({ id }) => {
    if (id === 'loi-moi') return hienThanhVien
    if (id === 'ke-hoach') return true
    if (id === 'lich-su') {
      return !chiXem || Number(nguoiDung?.nguoiDungId) === Number(chiTiet?.nguoiDeXuatId)
    }
    if (id === 'diem-danh') return !chiXem && (laThuKy || coBanGiao) && (dangDienRa || daKetThuc)
    if (id === 'bieu-quyet' || id === 'bau-chon') return laChuTri && (dangDienRa || daKetThuc)
    if (id === 'nghi-quyet') return (laChuTri || laThuKy) && (dangToChuc || dangDienRa || daKetThuc)
    if (id === 'bien-ban' || id === 'ket-luan')
      return daKetThuc && (laThuKy || coBanGiao || laChuTri)
    return true
  })

  const tabHienThi = cacTab.some((tab) => tab.id === tabHienTai) ? tabHienTai : 'thong-tin'

  const laTabVanBan = ['bien-ban', 'ket-luan'].includes(tabHienThi)

  const diemDenBuoc = {
    'de-xuat': 'thong-tin',
    'ke-hoach': 'ke-hoach',
    'phe-duyet':
      yeuCauDuyet || buocThuKyLanhDao || chiTiet?.yeuCauChoGuiCapTrenId != null
        ? 'ke-hoach'
        : cacTab.some(({ id }) => id === 'lich-su')
          ? 'lich-su'
          : 'ke-hoach',
    'to-chuc': dangDienRa && onMoPhongHop ? 'phong-hop' : hienThanhVien ? 'loi-moi' : 'ke-hoach',
    'van-ban': cacTab.some(({ id }) => id === 'bien-ban') ? 'bien-ban' : null,
  }

  function moBuoc(id) {
    const tab = diemDenBuoc[id]
    if (tab === 'phong-hop') {
      onMoPhongHop(cuocHopId)
    } else if (tab) {
      setTabHienTai(tab)
      requestAnimationFrame(() => document.getElementById(`tab-${tab}`)?.focus())
    }
  }

  function moPhanXuLy(tab, ref, capNhat = false) {
    if (capNhat) setMoFormCapNhatKeHoach(true)
    setTabHienTai(tab)
    requestAnimationFrame(() => {
      ref.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
      ref.current?.focus({ preventScroll: true })
    })
  }

  function taiLaiSauXuLyHuy() {
    setLanCapNhatDieuKien((lan) => lan + 1)
    taiLaiChiTiet()
  }

  return {
    ketThuc,
    duLieu,
    chiTiet,
    setChiTiet,
    dangTiepNhan,
    setDangTiepNhan,
    loiTiepNhan,
    choDoiLich,
    setChoDoiLich,
    moLichTaiHoSo,
    setMoLichTaiHoSo,
    lichMoiTao,
    setLichMoiTao,
    tieuDeFormLich,
    formKeHoachRef,
    phanLichRef,
    phanLoiMoiRef,
    thongBaoTiepNhan,
    setThongBaoTiepNhan,
    dangBatDau,
    lanCapNhatDieuKien,
    loiBatDau,
    setTabHienTai,
    moThongTinVanBan,
    setMoThongTinVanBan,
    luaChonKeHoach,
    setLuaChonKeHoach,
    loiLuaChon,
    moFormCapNhatKeHoach,
    setMoFormCapNhatKeHoach,
    thongBaoChuyenCap,
    setThongBaoChuyenCap,
    buocXuLy,
    buocThuKyLanhDao,
    xuLyTiepNhan,
    taiLaiChiTiet,
    xuLyBatDau,
    dangLapKeHoach,
    dangToChuc,
    laThuKy,
    moSoanKetLuan,
    setMoSoanKetLuan,
    coLichXacNhan,
    dangMoCapNhatKeHoach,
    hienFormKeHoach,
    coKhachNgoai,
    dangDienRa,
    daKetThuc,
    laChuTri,
    coQuyenBatDau,
    hienThanhVien,
    coTheTiepNhan,
    moFormLich,
    cacTab,
    tabHienThi,
    laTabVanBan,
    diemDenBuoc,
    moBuoc,
    moPhanXuLy,
    taiLaiSauXuLyHuy,
  }
}
