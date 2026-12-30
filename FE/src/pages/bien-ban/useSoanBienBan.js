import { xoaNhap } from '../van-ban/nhapVanBan.js'
import { useNguonBienBan } from './useNguonBienBan.js'
import { useGhiChuGoc } from './useGhiChuGoc.js'
import { useDuThaoBienBan } from './useDuThaoBienBan.js'
import { useNhapXuatWord } from './useNhapXuatWord.js'
import { useTrinhDuyetBienBan } from './useTrinhDuyetBienBan.js'
import { baoKetQua } from '../../services/thongBaoThaoTac.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { useEffect, useState } from 'react'
import {
  capNhatBienBan,
  layBienBanTheoCuocHop,
  layLichSuPhienBan,
  phatHanhBienBan,
  taoBienBanCuocHop,
} from '../../api/bienBanApi.js'

export function useSoanBienBan({ sidebarBB, cuocHopId, tieuDeCuocHop, token, onPhatHanh }) {
  const phienDongBo = useDongBoDuLieu()
  const ghiChu = useGhiChuGoc({ cuocHopId, token })
  const [bienBan, setBienBan] = useState(undefined)
  const [banNhapXemTruoc, setBanNhapXemTruoc] = useState(null)
  const [loiTai, setLoiTai] = useState('')
  const [loiLuu, setLoiLuu] = useState('')
  const [nutDangLuu, setNutDangLuu] = useState(null)
  const dangLuu = Boolean(nutDangLuu)
  const [dangPhatHanh, setDangPhatHanh] = useState(false)
  const [loiPhatHanh, setLoiPhatHanh] = useState('')
  const [dangSua, setDangSua] = useState(false)
  const [tabBB, setTabBB] = useState('xem-truoc')
  const [boCucBB, setBoCucBB] = useState('song-song')
  function moTabBB(id) {
    setTabBB(id)
    setBoCucBB('song-song')
    requestAnimationFrame(() => {
      const el = sidebarBB.current
      if (el && el.offsetWidth >= el.parentElement.clientWidth - 4)
        el.scrollIntoView({ block: 'start', behavior: 'instant' })
    })
  }
  const [phienBan, setPhienBan] = useState([])
  const [loiPhienBan, setLoiPhienBan] = useState('')
  const [lanLuu, setLanLuu] = useState(0)
  const [lanTai, setLanTai] = useState(0)
  const [coTepChuaLuu, setCoTepChuaLuu] = useState(false)
  const gio = (moc, macDinh) => (moc ? new Date(moc).toLocaleString('vi-VN') : macDinh)

  const bienBanId = bienBan?.bienBanId
  const coTheSua = ['NHAP', 'BI_TRA_LAI'].includes(bienBan?.trangThai)

  const [dangTrinh, setDangTrinh] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    layBienBanTheoCuocHop(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setBienBan(duLieu)
          setLoiTai('')
        }
      })
      .catch((loi) => {
        if (controller.signal.aborted) return
        if ([401, 403].includes(loi.status)) setBienBan(undefined)
        setLoiTai(loi.message)
      })

    return () => controller.abort()
  }, [cuocHopId, token, lanTai, phienDongBo])

  useEffect(() => {
    if (!bienBanId) return

    const controller = new AbortController()

    layLichSuPhienBan(bienBanId, token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setPhienBan(duLieu)
        setLoiPhienBan('')
      })
      .catch((loi) => {
        if (!controller.signal.aborted) setLoiPhienBan(loi.message)
      })

    return () => controller.abort()
  }, [bienBanId, token, lanLuu, phienDongBo])

  function capNhatBanXemTruoc(form) {
    const duLieu = new FormData(form)
    setBanNhapXemTruoc({ tieuDe: duLieu.get('tieuDe'), noiDung: duLieu.get('noiDungChinhThuc') })
  }

  const nguon = useNguonBienBan({ cuocHopId, token, setLoiLuu, capNhatBanXemTruoc })
  const { dangNhapGhiChu, setThongBaoGhiChu } = nguon

  const troLy = useDuThaoBienBan({
    cuocHopId,
    token,
    bienBan,
    coTheSua,
    capNhatBanXemTruoc,
    setThongBaoGhiChu,
  })

  const word = useNhapXuatWord({
    bienBan,
    dangLuu,
    dangTrinh,
    setNutDangLuu,
    bienBanId,
    token,
    cuocHopId,
    setBienBan,
    setBanNhapXemTruoc,
    setDangSua,
    setLanLuu,
    tieuDeCuocHop,
  })

  const trinhDuyet = useTrinhDuyetBienBan({
    bienBanId,
    lanLuu,
    bienBan,
    cuocHopId,
    token,
    dangTrinh,
    dangLuu,
    coTheSua,
    coTepChuaLuu,
    setDangTrinh,
    setBienBan,
    setLanTai,
  })
  const { trinhBanDaLuu } = trinhDuyet

  // Hai nút dùng chung biểu mẫu. Khi lưu và trình, luôn đối chiếu ID vừa nhận từ máy chủ.
  async function xuLyLuu(event) {
    event.preventDefault()
    if (dangLuu || dangNhapGhiChu || dangTrinh) return

    const form = new FormData(event.currentTarget)
    const trinhSauLuu = event.nativeEvent.submitter?.value === 'trinh'
    if (trinhSauLuu && coTepChuaLuu) return
    const tieuDe = form.get('tieuDe').trim()
    const noiDungGoc = form.get('noiDungGoc').trim()
    const noiDungChinhThuc = form.get('noiDungChinhThuc').trim()

    setLoiLuu('')

    if (!tieuDe || !noiDungChinhThuc) {
      setLoiLuu('Vui lòng nhập tiêu đề và nội dung chính thức.')
      return
    }

    const duLieu = {
      tieuDe,
      noiDungGoc: noiDungGoc || null,
      noiDungChinhThuc,
      ghiChuThayDoi: form.get('ghiChuThayDoi')?.trim() || null,
    }

    setNutDangLuu(trinhSauLuu ? 'trinh' : 'luu')

    try {
      const bienBanMoi = bienBanId
        ? await capNhatBienBan(bienBanId, duLieu, token)
        : await taoBienBanCuocHop(cuocHopId, duLieu, token)

      xoaNhap('bien-ban', cuocHopId)
      setBienBan(bienBanMoi)
      setBanNhapXemTruoc(null)
      setThongBaoGhiChu('')
      setDangSua(false)
      setLanLuu((hienTai) => hienTai + 1)
      if (!trinhSauLuu) baoKetQua('Đã lưu biên bản.')
      if (trinhSauLuu)
        await trinhBanDaLuu(bienBanMoi.bienBanId, form.get('ghiChuTrinh')?.trim() || null)
    } catch (loi) {
      baoKetQua('Chưa hoàn tất thao tác. Kiểm tra lại trạng thái văn bản.', false)
      setLoiLuu(loi.message)
    } finally {
      setNutDangLuu(null)
    }
  }

  async function xuLyPhatHanh(tep) {
    if (dangPhatHanh || bienBan?.trangThai !== 'DA_PHE_DUYET') return
    setDangPhatHanh(true)
    setLoiPhatHanh('')
    try {
      setBienBan(await phatHanhBienBan(cuocHopId, token, tep))
      baoKetQua('Đã phát hành biên bản.')
      onPhatHanh?.()
    } catch (error) {
      baoKetQua('Chưa phát hành được biên bản.', false)
      setLoiPhatHanh(error.message)
    } finally {
      setDangPhatHanh(false)
    }
  }

  return {
    troLy,
    word,
    trinhDuyet,
    nguon,
    ghiChu,
    bienBan,
    banNhapXemTruoc,
    setBanNhapXemTruoc,
    loiTai,
    loiLuu,
    setLoiLuu,
    nutDangLuu,
    dangLuu,
    dangPhatHanh,
    loiPhatHanh,
    dangSua,
    setDangSua,
    tabBB,
    setTabBB,
    boCucBB,
    setBoCucBB,
    moTabBB,
    phienBan,
    loiPhienBan,
    lanTai,
    setLanTai,
    coTepChuaLuu,
    setCoTepChuaLuu,
    gio,
    bienBanId,
    coTheSua,
    dangTrinh,
    capNhatBanXemTruoc,
    xuLyLuu,
    xuLyPhatHanh,
  }
}
