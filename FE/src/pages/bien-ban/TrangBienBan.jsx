import { LOP_TRUONG_BIEU_MAU_TOI as LOP_TRUONG } from '../../components/giao-dien/quyChuanGiaoDien.js'
import TrinhSoanThaoBienBan from './TrinhSoanThaoBienBan.jsx'
import TroLyBienBan from './TroLyBienBan.jsx'
import KetQuaBoPhieu from './KetQuaBoPhieu.jsx'
import NhapXuatWord from './NhapXuatWord.jsx'
import TrinhDuyetBienBan from './TrinhDuyetBienBan.jsx'
import { baoKetQua } from '../../services/thongBaoThaoTac.js'
import { ChoDuLieu } from '../../components/TrangThaiCho.jsx'
import SoSanhPhienBan from '../../components/SoSanhPhienBan.jsx'
import HieuLucVanBan, { nhanHieuLuc } from '../../components/HieuLucVanBan.jsx'
import SoanThaoVanBan, { NoiDungSoanThao } from '../../components/SoanThaoVanBan.jsx'
import TaiLieuKetLuan from '../ket-luan/TaiLieuKetLuan.jsx'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import PhatHanhKemTep from '../../components/PhatHanhKemTep.jsx'
import BanXemTruocVanBan from '../van-ban/BanXemTruocVanBan.jsx'
import KhongGianVanBan from '../van-ban/KhongGianVanBan.jsx'
import ChiaKhungVanBan from '../van-ban/ChiaKhungVanBan.jsx'
import BienBanDaPhatHanh from './BienBanDaPhatHanh.jsx'
import { useEffect, useRef, useState } from 'react'
import {
  capNhatBienBan,
  doiChieuBienBan,
  layGoiYKetQuaBienBan,
  layBienBanTheoCuocHop,
  layLichSuPhienBan,
  phatHanhBienBan,
  taoBienBanCuocHop,
  trinhDuyetBienBan,
} from '../../api/bienBanApi.js'
import { layGhiChuCuocHop, layGhiChuChoBienBan } from '../../api/ghiChuCuocHopApi.js'
import {
  daCoKetQua,
  chenMucNguonConThieu,
  chenKetQuaConThieu,
} from '../../utils/chenNguonVanBan.js'
import { aiApi } from '../../api/aiApi.js'
import { useTacVuAI } from '../../services/useTacVuAI.js'
import { docNoiDungDocx, soSanhNoiDungVanBan, taiXuongDocx } from '../../utils/docxBienBan.js'

const TEN_TRANG_THAI = {
  NHAP: 'Bản nháp',
  CHO_DUYET: 'Chờ duyệt',
  DA_PHE_DUYET: 'Đã phê duyệt',
  DA_PHAT_HANH: 'Đã phát hành',
  BI_TRA_LAI: 'Bị trả lại',
}

/** Màn hình soạn thảo và quản lý biên bản của cuộc họp. */
export default function BienBanThuKy({ cuocHopId, tieuDeCuocHop, token, tenChuTri, onPhatHanh }) {
  const phienDongBo = useDongBoDuLieu()
  const [lanTaiGhiChu, setLanTaiGhiChu] = useState(0)
  const [ghiChuGoc, setGhiChuGoc] = useState(null)
  const [loiGhiChuGoc, setLoiGhiChuGoc] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    setGhiChuGoc(null)
    setLoiGhiChuGoc('')
    layGhiChuCuocHop(cuocHopId, token, controller.signal)
      .then((ds) => {
        if (!controller.signal.aborted) setGhiChuGoc(ds)
      })
      .catch((e) => {
        if (!controller.signal.aborted) setLoiGhiChuGoc(e.message)
      })
    return () => controller.abort()
  }, [cuocHopId, token, lanTaiGhiChu])
  const [bienBan, setBienBan] = useState(undefined)
  const [banNhapXemTruoc, setBanNhapXemTruoc] = useState(null)
  const [loiTai, setLoiTai] = useState('')
  const [loiLuu, setLoiLuu] = useState('')
  const [nutDangLuu, setNutDangLuu] = useState(null)
  const dangLuu = Boolean(nutDangLuu)
  const [dangPhatHanh, setDangPhatHanh] = useState(false)
  const [loiPhatHanh, setLoiPhatHanh] = useState('')
  const [dangNhapGhiChu, setDangNhapGhiChu] = useState(false)
  const [thongBaoGhiChu, setThongBaoGhiChu] = useState('')
  const [goiY, setGoiY] = useState(null)
  const [dangTaiGoiY, setDangTaiGoiY] = useState(false)
  const [loiGoiY, setLoiGoiY] = useState('')
  const [dangSua, setDangSua] = useState(false)
  const [tabBB, setTabBB] = useState('xem-truoc')
  const [boCucBB, setBoCucBB] = useState('song-song')
  const sidebarBB = useRef(null)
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
  const [loiTrinh, setLoiTrinh] = useState('')
  const [baoCaoDoiChieu, setBaoCaoDoiChieu] = useState(null)
  const [dangDoiChieu, setDangDoiChieu] = useState(false)
  const [yeuCauPheDuyetId, setYeuCauPheDuyetId] = useState(null)

  const [xacNhanGuiAI, setXacNhanGuiAI] = useState(false)
  const [cheDoAI, setCheDoAI] = useState('NHANH')
  const [taoLaiAI, setTaoLaiAI] = useState(false)
  const [duThaoAI, setDuThaoAI] = useState(null)
  const [nhapTrongHop, setNhapTrongHop] = useState(null)
  const [dangDungNhap, setDangDungNhap] = useState(false)
  const [loiDuThaoAI, setLoiDuThaoAI] = useState('')
  const [lichSuDuThaoAI, setLichSuDuThaoAI] = useState([])
  const [dangTaiLichSuAI, setDangTaiLichSuAI] = useState(false)
  const phienAI = useRef(null)
  const tacVuBB = useTacVuAI(
    cuocHopId,
    token,
    'BIEN_BAN',
    (ketQua) => {
      if (!ketQua) return
      setDuThaoAI(ketQua)
      setLichSuDuThaoAI((ds) =>
        [ketQua, ...ds.filter((m) => m.ketQuaAiId !== ketQua.ketQuaAiId)].slice(0, 20),
      )
      setTaoLaiAI(false)
    },
    setLoiDuThaoAI,
    bienBan === null || coTheSua,
  )
  const dangTaoDuThaoAI = tacVuBB.busy
  const dangTongHopHeThong = tacVuBB.job?.cheDo === 'HE_THONG' && tacVuBB.busy
  useEffect(() => {
    const scope = { cuocHopId, token }
    phienAI.current = scope
    setDangTaiLichSuAI(false)
    setDuThaoAI(null)
    setNhapTrongHop(null)
    setDangDungNhap(false)
    aiApi
      .summaryDraft(cuocHopId, token)
      .then((ds) => {
        if (phienAI.current === scope) setNhapTrongHop(ds[0] || null)
      })
      .catch((loi) => {
        if (phienAI.current === scope) setLoiDuThaoAI(loi.message)
      })
    setLichSuDuThaoAI([])
    setLoiDuThaoAI('')
    setXacNhanGuiAI(false)
    setTaoLaiAI(false)
    return () => {
      if (phienAI.current === scope) phienAI.current = null
    }
  }, [cuocHopId, token])
  const [docxDoiChieu, setDocxDoiChieu] = useState(null)
  const [dangDocx, setDangDocx] = useState(false)
  const [loiDocx, setLoiDocx] = useState('')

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

  async function nhapGhiChu(event, chenGhiChuVaoChinhThuc = false) {
    const form = event.currentTarget.form
    setDangNhapGhiChu(true)
    setLoiLuu('')
    setThongBaoGhiChu('')
    try {
      const duLieu = await layGhiChuChoBienBan(cuocHopId, token)
      if (!form.isConnected) return
      let daChen = 0
      let daCo = 0
      const cacTruong = chenGhiChuVaoChinhThuc
        ? [['noiDungChinhThuc', 'noiDungGoc']]
        : [
            ['noiDungGoc', 'noiDungGoc'],
            ['noiDungChinhThuc', 'noiDungChinhThuc'],
          ]
      for (const [tenTruong, tenNguon] of cacTruong) {
        const truong = form.elements.namedItem(tenTruong)
        const kq = chenMucNguonConThieu(truong.value, duLieu[tenNguon])
        daChen += kq.daChen
        daCo += kq.daCo
        if (kq.daChen) {
          truong.value = kq.noiDung
          truong.dispatchEvent(new Event('input', { bubbles: true }))
        }
      }
      capNhatBanXemTruoc(form)
      setThongBaoGhiChu(
        daChen
          ? `Đã chèn ${daChen} mục nguồn; giữ nguyên ${daCo} mục đã có. Kiểm tra rồi lưu biên bản.`
          : 'Các mục nguồn đã có trong bản nháp. Không chèn trùng hoặc ghi đè nội dung đang soạn.',
      )
    } catch (loi) {
      baoKetQua('Chưa hoàn tất thao tác. Kiểm tra lại trạng thái văn bản.', false)
      setLoiLuu(loi.message)
    } finally {
      setDangNhapGhiChu(false)
    }
  }

  useEffect(() => {
    setGoiY(null)
    setLoiGoiY('')
  }, [cuocHopId, token])

  async function taiGoiY(event) {
    const form = event.currentTarget.form
    setDangTaiGoiY(true)
    setLoiGoiY('')
    try {
      const ds = await layGoiYKetQuaBienBan(cuocHopId, token)
      if (form.isConnected) setGoiY(ds)
    } catch (loi) {
      if (form.isConnected) setLoiGoiY(loi.message)
    } finally {
      setDangTaiGoiY(false)
    }
  }

  function chenGoiY(event, muc) {
    const form = event.currentTarget.form
    const truong = form.elements.namedItem('noiDungChinhThuc')
    const hienTai = truong.value.trimEnd()
    if (daCoKetQua(hienTai, muc.noiDung)) {
      setLoiGoiY('Kết quả này đã có trong bản nháp. Hãy chỉnh sửa trực tiếp nếu cần.')
      return
    }
    truong.value = [hienTai, muc.noiDung].filter(Boolean).join('\n\n')
    truong.dispatchEvent(new Event('input', { bubbles: true }))
    capNhatBanXemTruoc(form)
    setLoiGoiY('')
  }

  function chenTatCaKetQua(event) {
    const form = event.currentTarget.form
    const truong = form.elements.namedItem('noiDungChinhThuc')
    const kq = chenKetQuaConThieu(truong.value, goiY ?? [])
    if (kq.daChen) {
      truong.value = kq.noiDung
      truong.dispatchEvent(new Event('input', { bubbles: true }))
      capNhatBanXemTruoc(form)
    }
    setLoiGoiY(
      `Đã chèn ${kq.daChen} kết quả; ${kq.daCo} đã có; ${kq.batThuong} nguồn bất thường không tự chèn. Hãy đối chiếu trước khi trình.`,
    )
  }

  function taoDuThaoAI(event, heThong = false) {
    if (!event.currentTarget.form || dangTaoDuThaoAI || dangDungNhap || (!heThong && !xacNhanGuiAI))
      return
    if (!heThong) setLoiDuThaoAI('')
    void tacVuBB.start(heThong ? 'HE_THONG' : cheDoAI, heThong ? false : taoLaiAI)
  }

  async function taiLichSuDuThaoAI() {
    if (dangTaiLichSuAI) return
    const scope = phienAI.current
    if (!scope) return
    setDangTaiLichSuAI(true)
    setLoiDuThaoAI('')
    try {
      const ds = await aiApi.minutesDraftHistory(cuocHopId, token)
      if (phienAI.current === scope) setLichSuDuThaoAI(ds)
    } catch (loi) {
      if (phienAI.current === scope) setLoiDuThaoAI(loi.message)
    } finally {
      if (phienAI.current === scope) setDangTaiLichSuAI(false)
    }
  }

  async function dungNhapTrongHop(event) {
    const form = event.currentTarget.form
    const truong = form?.elements.namedItem('noiDungChinhThuc')
    if (!truong || dangDungNhap) return
    const scope = phienAI.current
    const banDau = truong.value
    setDangDungNhap(true)
    setLoiDuThaoAI('')
    try {
      const muc = await aiApi.minutesFromSummary(cuocHopId, token)
      if (phienAI.current !== scope || !truong.isConnected) return
      if (truong.value !== banDau) {
        setLoiDuThaoAI('Nội dung đang soạn đã thay đổi. Hãy chọn lại bản nháp.')
        return
      }
      if (
        truong.value.trim() &&
        !window.confirm('Thay nội dung đang soạn bằng nháp AI đã lưu trong cuộc họp?')
      )
        return
      truong.value = muc.noiDung
      truong.dispatchEvent(new Event('input', { bubbles: true }))
      capNhatBanXemTruoc(form)
      setThongBaoGhiChu(
        'Đã ghép nháp AI trong cuộc họp với điểm danh và kết quả bỏ phiếu đã chốt. Hãy rà soát trước khi lưu.',
      )
    } catch (loi) {
      if (phienAI.current === scope) setLoiDuThaoAI(loi.message)
    } finally {
      if (phienAI.current === scope) setDangDungNhap(false)
    }
  }

  function phucHoiDuThaoAI(muc, event) {
    const form = event.currentTarget.form
    const truong = form?.elements.namedItem('noiDungChinhThuc')
    if (!truong) return
    if (
      truong.value.trim() &&
      !window.confirm('Thay nội dung đang soạn bằng dự thảo #' + muc.ketQuaAiId + '?')
    )
      return
    truong.value = muc.noiDung
    truong.dispatchEvent(new Event('input', { bubbles: true }))
    capNhatBanXemTruoc(form)
    setDuThaoAI(null)
    setThongBaoGhiChu(
      'Đã khôi phục dự thảo #' + muc.ketQuaAiId + '. Hãy kiểm tra và lưu thành phiên bản biên bản.',
    )
  }

  async function docxDuocChon(event) {
    const input = event.currentTarget
    const form = input.form
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    setDangDocx(true)
    setLoiDocx('')
    try {
      let noiDung = await docNoiDungDocx(file)
      const tieuDeHienTai = form?.elements.namedItem('tieuDe')?.value?.trim()
      const dongDau = noiDung.split('\n', 1)[0]?.trim()
      if (tieuDeHienTai && dongDau === tieuDeHienTai) {
        noiDung = noiDung.slice(noiDung.indexOf('\n') + 1).trimStart()
      }
      const hienTai =
        form?.elements.namedItem('noiDungChinhThuc')?.value ?? bienBan?.noiDungChinhThuc ?? ''
      setDocxDoiChieu({
        tenFile: file.name,
        noiDung,
        thayDoi: soSanhNoiDungVanBan(hienTai, noiDung),
      })
    } catch (loi) {
      setLoiDocx(loi.message)
      setDocxDoiChieu(null)
    } finally {
      setDangDocx(false)
    }
  }

  async function xacNhanNhapDocx() {
    if (!docxDoiChieu || dangLuu || dangTrinh) return
    const form = document.querySelector('form[data-vb-muc="noi-dung"]')
    if (!form) return
    const tieuDe = form.elements.namedItem('tieuDe')?.value?.trim()
    const noiDungGoc = form.elements.namedItem('noiDungGoc')?.value?.trim() || null
    if (!tieuDe) {
      setLoiDocx('Vui lòng nhập tiêu đề biên bản trước khi cập nhật DOCX.')
      return
    }
    setNutDangLuu('docx')
    setLoiDocx('')
    try {
      const payload = {
        tieuDe,
        noiDungGoc,
        noiDungChinhThuc: docxDoiChieu.noiDung,
        ghiChuThayDoi: 'Thư ký xác nhận nhập DOCX: ' + docxDoiChieu.tenFile,
      }
      const saved = bienBanId
        ? await capNhatBienBan(bienBanId, payload, token)
        : await taoBienBanCuocHop(cuocHopId, payload, token)
      setBienBan(saved)
      setBanNhapXemTruoc(null)
      setDangSua(false)
      setDocxDoiChieu(null)
      setLanLuu((n) => n + 1)
      baoKetQua('Đã xác nhận đối chiếu và lưu DOCX thành phiên bản biên bản mới.')
    } catch (loi) {
      setLoiDocx(loi.message)
    } finally {
      setNutDangLuu(null)
    }
  }

  async function xuatDocxDangSoan() {
    const form = document.querySelector('form[data-vb-muc="noi-dung"]')
    const tieuDe = form?.elements.namedItem('tieuDe')?.value || bienBan?.tieuDe || tieuDeCuocHop
    const noiDung =
      form?.elements.namedItem('noiDungChinhThuc')?.value || bienBan?.noiDungChinhThuc || ''
    if (!noiDung.trim()) {
      setLoiDocx('Chưa có nội dung để xuất DOCX.')
      return
    }
    try {
      await taiXuongDocx(tieuDe, noiDung, 'Bien-ban-' + cuocHopId)
      setLoiDocx('')
    } catch (loi) {
      setLoiDocx('Không thể xuất DOCX: ' + loi.message)
    }
  }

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

  useEffect(() => {
    setBaoCaoDoiChieu(null)
  }, [bienBanId, lanLuu, bienBan?.noiDungChinhThuc, cuocHopId])

  async function kiemTraTruocTrinh() {
    setDangDoiChieu(true)
    setLoiTrinh('')
    try {
      setBaoCaoDoiChieu(await doiChieuBienBan(bienBanId, token))
    } catch (loi) {
      setBaoCaoDoiChieu(null)
      baoKetQua('Không thể đối chiếu biên bản.', false)
      setLoiTrinh(loi.message)
    } finally {
      setDangDoiChieu(false)
    }
  }

  async function xuLyTrinh(event) {
    event.preventDefault()
    if (dangTrinh || dangLuu || !coTheSua || coTepChuaLuu) return

    const form = new FormData(event.currentTarget)
    const ghiChuTrinh = form.get('ghiChuTrinh')?.trim() || null
    await trinhBanDaLuu(bienBanId, ghiChuTrinh)
  }

  async function trinhBanDaLuu(id, ghiChuTrinh) {
    setDangTrinh(true)
    setLoiTrinh('')

    try {
      const baoCao = await doiChieuBienBan(id, token)
      setBaoCaoDoiChieu(baoCao)
      if (!baoCao.duocTrinh) {
        baoKetQua('Chưa thể trình. Hãy kiểm tra kết quả đối chiếu.', false)
        setLoiTrinh('Hãy sửa các mục chưa khớp và lưu lại biên bản trước khi trình.')
        return
      }
      const ketQua = await trinhDuyetBienBan(id, ghiChuTrinh, token)

      setBienBan((hienTai) => ({
        ...hienTai,
        trangThai: ketQua.trangThai,
      }))
      baoKetQua('Đã trình biên bản. Đang chờ chủ trì duyệt.')
      setYeuCauPheDuyetId(ketQua.yeuCauPheDuyetId)
      setLanTai((lan) => lan + 1)
    } catch (loi) {
      baoKetQua('Chưa trình được biên bản.', false)
      setLoiTrinh(loi.message)
    } finally {
      setDangTrinh(false)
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

  if (bienBan?.trangThai === 'DA_PHAT_HANH')
    return (
      <BienBanDaPhatHanh
        key={cuocHopId}
        bienBan={bienBan}
        cuocHopId={cuocHopId}
        token={token}
        tenChuTri={tenChuTri}
        phienBan={phienBan}
        loiPhienBan={loiPhienBan}
        ghiChuGoc={ghiChuGoc}
        loiGhiChuGoc={loiGhiChuGoc}
        lanTai={lanTai}
        onTaiLai={() => {
          setLanTai((n) => n + 1)
          setLanTaiGhiChu((n) => n + 1)
        }}
        onTaiGhiChu={() => setLanTaiGhiChu((n) => n + 1)}
      />
    )
  const dangSoanBB = bienBan === null || (dangSua && coTheSua)
  const banXemBB = bienBan !== undefined && (
    <BanXemTruocVanBan
      cheDoDoc
      tenLoai="Biên bản cuộc họp"
      tenNguoiKy={tenChuTri}
      tieuDe={
        dangSoanBB
          ? (banNhapXemTruoc?.tieuDe ??
            bienBan?.tieuDe ??
            `Biên bản cuộc họp: ${tieuDeCuocHop || cuocHopId}`.slice(0, 255))
          : (bienBan?.hieuLuc?.tieuDe ?? bienBan?.tieuDe ?? tieuDeCuocHop)
      }
      noiDung={
        dangSoanBB
          ? (banNhapXemTruoc?.noiDung ?? bienBan?.noiDungChinhThuc)
          : (bienBan?.hieuLuc?.noiDung ?? bienBan?.noiDungChinhThuc)
      }
      trangThai={nhanHieuLuc(bienBan, TEN_TRANG_THAI[bienBan?.trangThai] || 'Bản nháp')}
      ngayPhatHanh={bienBan?.hieuLuc?.lichSu?.at(-1)?.thoiDiem ?? bienBan?.ngayPhatHanh}
    />
  )
  return (
    <section className="min-w-0 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="sr-only">Biên bản cuộc họp</h3>
        {!dangSua && (
          <button
            type="button"
            className="rounded-md border px-3 py-1.5 text-sm font-semibold"
            disabled={dangLuu || dangTrinh}
            onClick={() => setLanTai((lan) => lan + 1)}
          >
            Làm mới trạng thái
          </button>
        )}
      </div>

      <KhongGianVanBan
        coCheDo
        tenLoai="Biên bản"
        trangThai={nhanHieuLuc(bienBan, TEN_TRANG_THAI[bienBan?.trangThai] || 'Bản nháp')}
        mucNguon={
          bienBan === null || (dangSua && coTheSua)
            ? [
                ['ghi-chu-goc', 'Ghi chú gốc'],
                ['ket-qua', 'Kết quả bỏ phiếu'],
                ['trinh', 'Lưu / trình duyệt'],
                ...(bienBanId ? [['lich-su', 'Lịch sử phiên bản']] : []),
              ]
            : bienBanId
              ? [
                  ['thong-tin', 'Thông tin văn bản'],
                  ['tai-lieu', 'Tệp đính kèm'],
                  ...(coTheSua ? [['trinh', 'Trình duyệt']] : []),
                  ['lich-su', 'Lịch sử phiên bản'],
                ]
              : []
        }
        anDieuHuong={dangSoanBB}
        banXem={dangSoanBB ? undefined : banXemBB}
      >
        {!dangSoanBB && (
          <details data-vb-muc="ghi-chu-goc" className="em-document-tools">
            <summary>Nhật ký ghi chú gốc · Chỉ đọc</summary>
            <p className="text-xs text-slate-500">
              Dữ liệu ghi nhận trong cuộc họp, không chỉnh sửa từ biên bản.
            </p>
            {loiGhiChuGoc && <p role="alert">{loiGhiChuGoc}</p>}
            {!loiGhiChuGoc && ghiChuGoc === null && <p>Đang tải…</p>}
            {ghiChuGoc?.length === 0 && <p>Chưa có ghi chú.</p>}
            {ghiChuGoc?.map((g) => (
              <article key={g.ghiChuId} className="border-b py-2 text-sm">
                <strong>{g.nguoiPhatBieu || 'Chưa chỉ định'}</strong>
                {g.chuDe && <p className="text-xs text-slate-500">{g.chuDe}</p>}
                <p className="whitespace-pre-wrap">{g.yKienChinh}</p>
                <p className="whitespace-pre-wrap">{g.noiDungChot}</p>
              </article>
            ))}
          </details>
        )}
        <HieuLucVanBan vanBan={bienBan} token={token} cuocHopId={cuocHopId} loai="bien-ban" />
        {loiTai && (
          <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">
            {loiTai}
          </p>
        )}
        {bienBan === undefined ? (
          !loiTai && <ChoDuLieu>Đang tải biên bản…</ChoDuLieu>
        ) : bienBan === null || (dangSua && coTheSua) ? (
          <form
            data-vb-muc="noi-dung"
            onSubmit={xuLyLuu}
            onChange={(event) => capNhatBanXemTruoc(event.currentTarget)}
            className="em-bb-form"
          >
            <div className="em-bb-viewbar">
              <div role="group" aria-label="Bố cục soạn biên bản">
                {[
                  ['song-song', 'Hai cột'],
                  ['soan', 'Soạn rộng'],
                  ['xem', 'Đọc rộng'],
                ].map(([id, ten]) => (
                  <button
                    type="button"
                    key={id}
                    aria-pressed={boCucBB === id}
                    onClick={() => {
                      setBoCucBB(id)
                      if (id === 'xem') setTabBB('xem-truoc')
                    }}
                  >
                    {ten}
                  </button>
                ))}
              </div>
              <div className="em-bb-quick">
                <button type="button" className="em-bb-ai-shortcut" onClick={() => moTabBB('ai')}>
                  {dangTaoDuThaoAI
                    ? 'Đang tạo dự thảo…'
                    : duThaoAI
                      ? 'Đã có dự thảo'
                      : nhapTrongHop
                        ? '✦ Nháp AI đã lưu'
                        : '✦ Trợ lý AI'}
                </button>
                <button type="button" onClick={() => moTabBB('nguon')}>
                  Công cụ &amp; nguồn
                </button>
              </div>
            </div>
            {thongBaoGhiChu && (
              <p role="status" className="em-bb-notice">
                {thongBaoGhiChu}
              </p>
            )}
            {loiLuu && (
              <p role="alert" className="em-bb-notice em-bb-error">
                {loiLuu}
              </p>
            )}
            <ChiaKhungVanBan
              className={'em-bb-grid em-bb-' + boCucBB}
              haiCot={boCucBB === 'song-song'}
              tyLeMacDinh={59}
              khoaLuu="bien-ban-soan"
            >
              <TrinhSoanThaoBienBan
                boCucBB={boCucBB}
                bienBan={bienBan}
                tieuDeCuocHop={tieuDeCuocHop}
                cuocHopId={cuocHopId}
                LOP_TRUONG={LOP_TRUONG}
                capNhatBanXemTruoc={capNhatBanXemTruoc}
                dangSua={dangSua}
              />
              <aside className="em-bb-sidebar" ref={sidebarBB} hidden={boCucBB === 'soan'}>
                <div className="em-bb-tabs" role="group" aria-label="Công cụ hỗ trợ soạn biên bản">
                  {[
                    ['xem-truoc', 'Xem trước'],
                    ['ai', '✦ AI'],
                    ['nguon', 'Nguồn'],
                    ['ket-qua', 'Bỏ phiếu'],
                    ['docx', 'Word'],
                  ].map(([id, ten]) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={tabBB === id}
                      onClick={() => {
                        setTabBB(id)
                        if (boCucBB === 'xem' && id !== 'xem-truoc') setBoCucBB('song-song')
                      }}
                    >
                      {ten}
                    </button>
                  ))}
                </div>
                <div className="em-bb-tool-body">
                  <div hidden={tabBB !== 'xem-truoc'}>{banXemBB}</div>
                  <div hidden={tabBB !== 'ai'}>
                    <TroLyBienBan
                      nhapTrongHop={nhapTrongHop}
                      dungNhapTrongHop={dungNhapTrongHop}
                      dangDungNhap={dangDungNhap}
                      dangLuu={dangLuu}
                      dangTrinh={dangTrinh}
                      dangTaoDuThaoAI={dangTaoDuThaoAI}
                      cheDoAI={cheDoAI}
                      setCheDoAI={setCheDoAI}
                      setXacNhanGuiAI={setXacNhanGuiAI}
                      taoLaiAI={taoLaiAI}
                      setTaoLaiAI={setTaoLaiAI}
                      xacNhanGuiAI={xacNhanGuiAI}
                      taoDuThaoAI={taoDuThaoAI}
                      dangTongHopHeThong={dangTongHopHeThong}
                      tacVuBB={tacVuBB}
                      loiDuThaoAI={loiDuThaoAI}
                      duThaoAI={duThaoAI}
                      phucHoiDuThaoAI={phucHoiDuThaoAI}
                      lichSuDuThaoAI={lichSuDuThaoAI}
                      taiLichSuDuThaoAI={taiLichSuDuThaoAI}
                      dangTaiLichSuAI={dangTaiLichSuAI}
                    />
                  </div>
                  <div hidden={tabBB !== 'nguon'} className="space-y-3">
                    <h3 className="font-semibold">Nguồn dữ liệu cuộc họp</h3>
                    <div className="em-bb-source-actions">
                      <button
                        type="button"
                        onClick={nhapGhiChu}
                        disabled={dangNhapGhiChu || dangLuu}
                        className="rounded-lg border border-slate-300 phong-toi:border-phong-vien px-4 py-2 text-sm font-semibold disabled:opacity-60"
                      >
                        {dangNhapGhiChu
                          ? 'Đang lấy dữ liệu…'
                          : 'Lấy thông tin, điểm danh & ghi chú'}
                      </button>
                      <button
                        type="button"
                        disabled={dangNhapGhiChu || dangLuu || !ghiChuGoc?.length}
                        onClick={(event) => nhapGhiChu(event, true)}
                        className="rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-60"
                      >
                        Chèn ghi chú gốc
                      </button>
                    </div>

                    <details data-vb-muc="ghi-chu-goc" className="em-document-tools">
                      <summary>Nhật ký ghi chú gốc · Chỉ đọc</summary>
                      <p className="text-xs text-slate-500">
                        Dữ liệu ghi nhận trong cuộc họp, không chỉnh sửa từ biên bản.
                      </p>
                      {loiGhiChuGoc && <p role="alert">{loiGhiChuGoc}</p>}
                      {!loiGhiChuGoc && ghiChuGoc === null && <p>Đang tải…</p>}
                      {ghiChuGoc?.length === 0 && <p>Chưa có ghi chú.</p>}
                      {ghiChuGoc?.map((g) => (
                        <article key={g.ghiChuId} className="border-b py-2 text-sm">
                          <strong>
                            {g.chuDe} · {g.nguoiPhatBieu}
                          </strong>
                          <p className="whitespace-pre-wrap">{g.yKienChinh}</p>
                          <p className="whitespace-pre-wrap">{g.noiDungChot}</p>
                        </article>
                      ))}
                    </details>

                    <details data-vb-muc="ghi-chu" className="em-document-tools">
                      <summary>Ghi chú kèm biên bản</summary>
                      <SoanThaoVanBan
                        nhan="Ghi chú kèm biên bản"
                        name="noiDungGoc"
                        defaultValue={bienBan?.noiDungGoc ?? ''}
                        rows={8}
                      />
                    </details>
                  </div>
                  <div hidden={tabBB !== 'ket-qua'}>
                    <KetQuaBoPhieu
                      taiGoiY={taiGoiY}
                      dangTaiGoiY={dangTaiGoiY}
                      dangLuu={dangLuu}
                      goiY={goiY}
                      loiGoiY={loiGoiY}
                      chenTatCaKetQua={chenTatCaKetQua}
                      chenGoiY={chenGoiY}
                    />
                  </div>
                  <div hidden={tabBB !== 'docx'}>
                    <NhapXuatWord
                      xuatDocxDangSoan={xuatDocxDangSoan}
                      dangLuu={dangLuu}
                      docxDuocChon={docxDuocChon}
                      dangDocx={dangDocx}
                      dangTrinh={dangTrinh}
                      loiDocx={loiDocx}
                      docxDoiChieu={docxDoiChieu}
                      xacNhanNhapDocx={xacNhanNhapDocx}
                      nutDangLuu={nutDangLuu}
                      setDocxDoiChieu={setDocxDoiChieu}
                    />
                  </div>
                </div>
              </aside>
            </ChiaKhungVanBan>
            <div
              hidden={boCucBB === 'xem'}
              className="em-drafting-save em-bb-save"
              data-vb-muc="trinh"
            >
              <span className="em-bb-save-status">
                {dangLuu || dangTrinh
                  ? 'Đang xử lý…'
                  : banNhapXemTruoc
                    ? 'Có nội dung đang soạn'
                    : bienBanId
                      ? 'Bản đã lưu'
                      : 'Chưa lưu biên bản'}
              </span>
              <button
                value="luu"
                aria-busy={nutDangLuu === 'luu'}
                type="submit"
                disabled={dangLuu || dangTrinh || dangNhapGhiChu}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-60"
              >
                {nutDangLuu === 'luu'
                  ? 'Đang lưu…'
                  : dangSua
                    ? 'Lưu chỉnh sửa'
                    : 'Lưu nháp biên bản'}
              </button>
              <button
                type="submit"
                value="trinh"
                aria-busy={nutDangLuu === 'trinh'}
                disabled={dangLuu || dangTrinh || dangNhapGhiChu || coTepChuaLuu}
                className="rounded-lg border border-teal-700 bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {dangTrinh
                  ? 'Đang trình…'
                  : nutDangLuu === 'trinh'
                    ? 'Đang lưu và trình…'
                    : 'Lưu và trình duyệt'}
              </button>
              {dangSua && (
                <button
                  type="button"
                  className="em-action"
                  disabled={dangLuu || dangNhapGhiChu}
                  onClick={() => {
                    if (window.confirm('Hủy chỉnh sửa biên bản chưa lưu?')) {
                      setDangSua(false)
                      setBanNhapXemTruoc(null)
                      setLoiLuu('')
                      setThongBaoGhiChu('')
                      setGoiY(null)
                      setLoiGoiY('')
                    }
                  }}
                >
                  Hủy chỉnh sửa
                </button>
              )}
            </div>
          </form>
        ) : (
          <div data-vb-muc="noi-dung" className="space-y-3">
            <div>
              <p className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">
                Biên bản #{bienBan.bienBanId} ·{' '}
                {TEN_TRANG_THAI[bienBan.trangThai] ?? bienBan.trangThai}
                {bienBan.trangThai === 'CHO_DUYET'
                  ? ` · Đang chờ ${bienBan.tenNguoiDuyet || 'chủ trì'} duyệt`
                  : ''}
              </p>
            </div>

            <details data-vb-muc="thong-tin" className="em-document-tools">
              <summary>Thông tin và trạng thái văn bản</summary>
              <dl className="grid gap-3 rounded-lg bg-slate-50 phong-toi:bg-phong-mat-noi p-3 text-sm sm:grid-cols-2">
                {[
                  [
                    'Người soạn',
                    bienBan.tenNguoiSoan ||
                      (bienBan.nguoiSoanId == null
                        ? 'Chưa có thông tin'
                        : `Người dùng #${bienBan.nguoiSoanId}`),
                  ],
                  ['Người duyệt', bienBan.tenNguoiDuyet || 'Chưa có quyết định duyệt'],
                  ['Ngày soạn', gio(bienBan.ngaySoan, 'Chưa có thông tin')],
                  ['Ngày trình duyệt', gio(bienBan.ngayTrinhDuyet, 'Chưa trình duyệt')],
                  ['Ngày duyệt', gio(bienBan.ngayDuyet, 'Chưa duyệt')],
                  ['Ngày phát hành', gio(bienBan.ngayPhatHanh, 'Chưa ghi nhận')],
                ].map(([nhan, giaTri]) => (
                  <div key={nhan}>
                    <dt className="font-medium">{nhan}</dt>
                    <dd>{giaTri}</dd>
                  </div>
                ))}
              </dl>
            </details>
            <details data-vb-muc="tai-lieu" className="em-document-tools">
              <summary>Tệp đính kèm biên bản</summary>
              <TaiLieuKetLuan
                loai="bien-ban"
                cuocHopId={cuocHopId}
                token={token}
                choPhepTaiLen={coTheSua && !dangTrinh}
                phienLamMoi={lanTai}
                onTepChuaLuuThayDoi={setCoTepChuaLuu}
              />
            </details>
            {bienBan.trangThai === 'BI_TRA_LAI' && bienBan.yKienPhanHoi && (
              <p className="rounded-lg bg-amber-50 phong-toi:bg-phong-nhan-vang p-3 text-sm text-amber-950 phong-toi:text-phong-vang">
                Lý do trả lại: {bienBan.yKienPhanHoi}
              </p>
            )}

            {coTheSua && !dangSua && (
              <button
                type="button"
                disabled={coTepChuaLuu || dangTrinh || dangLuu}
                onClick={() => {
                  setBoCucBB('song-song')
                  setTabBB('xem-truoc')
                  setDangSua(true)
                }}
                className="rounded-lg border border-slate-300 phong-toi:border-phong-vien px-4 py-2 text-sm font-semibold"
              >
                Sửa biên bản
              </button>
            )}
            {coTheSua && (
              <TrinhDuyetBienBan
                xuLyTrinh={xuLyTrinh}
                dangTrinh={dangTrinh}
                LOP_TRUONG={LOP_TRUONG}
                kiemTraTruocTrinh={kiemTraTruocTrinh}
                dangDoiChieu={dangDoiChieu}
                baoCaoDoiChieu={baoCaoDoiChieu}
                loiTrinh={loiTrinh}
                coTepChuaLuu={coTepChuaLuu}
                dangLuu={dangLuu}
              />
            )}

            {yeuCauPheDuyetId !== null && (
              <p
                role="status"
                className="rounded-lg bg-emerald-50 phong-toi:bg-phong-nhan-xanh p-3 text-sm text-emerald-800 phong-toi:text-phong-xanh"
              >
                Đã trình duyệt biên bản. Mã yêu cầu #{yeuCauPheDuyetId}.
              </p>
            )}
          </div>
        )}

        {bienBan?.trangThai === 'DA_PHE_DUYET' && (
          <div className="space-y-2">
            <PhatHanhKemTep tenLoai="biên bản" dangXuLy={dangPhatHanh} onPhatHanh={xuLyPhatHanh} />
            {loiPhatHanh && (
              <p role="alert" className="text-sm text-red-800">
                {loiPhatHanh}
              </p>
            )}
          </div>
        )}

        {bienBanId && (
          <details data-vb-muc="lich-su" className="em-document-tools space-y-2">
            <summary>Lịch sử phiên bản · {phienBan.length} bản đã lưu</summary>
            <p className="text-xs text-slate-500">
              So sánh nội dung chính thức đã lưu; không bao gồm tệp đính kèm hoặc ghi chú gốc.
            </p>

            {loiPhienBan && (
              <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">
                {loiPhienBan}
              </p>
            )}

            <SoSanhPhienBan phienBan={phienBan} />
            {phienBan.map((muc) => (
              <details
                key={muc.phienBanId}
                className="rounded-lg border border-slate-200 phong-toi:border-phong-vien p-3 text-sm"
              >
                <summary className="cursor-pointer font-medium">
                  Phiên bản {muc.soPhienBan}
                  {muc.ghiChuThayDoi ? ` · ${muc.ghiChuThayDoi}` : ''}
                </summary>
                <NoiDungSoanThao className="mt-2" noiDung={muc.noiDung} />
              </details>
            ))}
          </details>
        )}
      </KhongGianVanBan>
    </section>
  )
}
