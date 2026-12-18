import { baoKetQua } from '../../services/thongBaoThaoTac.js'
import { ChoDuLieu } from '../../components/TrangThaiCho.jsx'
import SoSanhPhienBan from '../../components/SoSanhPhienBan.jsx'
import HieuLucVanBan, { nhanHieuLuc } from '../../components/HieuLucVanBan.jsx'
import SoanThaoVanBan, { NoiDungSoanThao } from '../../components/SoanThaoVanBan.jsx'
import TaiLieuKetLuan from './TaiLieuKetLuan.jsx'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import BanXemTruocVanBan from './BanXemTruocVanBan.jsx'
import KhongGianVanBan from './KhongGianVanBan.jsx'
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
import { daCoKetQua, chenMucNguonConThieu, chenKetQuaConThieu } from '../../utils/chenNguonVanBan.js'
import { aiApi } from '../../api/aiApi.js'
import { docNoiDungDocx, soSanhNoiDungVanBan, taiXuongDocx } from '../../utils/docxBienBan.js'

const LOP_TRUONG = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 phong-toi:truong-phong-hop'

const TEN_TRANG_THAI = {
  NHAP: 'Bản nháp',
  CHO_DUYET: 'Chờ duyệt',
  DA_PHE_DUYET: 'Đã phê duyệt',
  DA_PHAT_HANH: 'Đã phát hành',
  BI_TRA_LAI: 'Bị trả lại',
}

export default function BienBanThuKy({ cuocHopId, tieuDeCuocHop, token, tenChuTri, onPhatHanh }) {
  const phienDongBo = useDongBoDuLieu()
  const [ghiChuGoc, setGhiChuGoc] = useState(null)
  const [loiGhiChuGoc, setLoiGhiChuGoc] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    setGhiChuGoc(null)
    setLoiGhiChuGoc('')
    layGhiChuCuocHop(cuocHopId, token, controller.signal)
      .then(ds => { if (!controller.signal.aborted) setGhiChuGoc(ds) })
      .catch(e => { if (!controller.signal.aborted) setLoiGhiChuGoc(e.message) })
    return () => controller.abort()
  }, [cuocHopId, token])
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
  const [phienBan, setPhienBan] = useState([])
  const [loiPhienBan, setLoiPhienBan] = useState('')
  const [lanLuu, setLanLuu] = useState(0)
  const [lanTai, setLanTai] = useState(0)
  const [coTepChuaLuu, setCoTepChuaLuu] = useState(false)
  const gio = (moc, macDinh) => moc ? new Date(moc).toLocaleString('vi-VN') : macDinh

  const bienBanId = bienBan?.bienBanId
  const coTheSua = ['NHAP', 'BI_TRA_LAI'].includes(bienBan?.trangThai)

  const [dangTrinh, setDangTrinh] = useState(false)
const [loiTrinh, setLoiTrinh] = useState('')
const [baoCaoDoiChieu, setBaoCaoDoiChieu] = useState(null)
const [dangDoiChieu, setDangDoiChieu] = useState(false)
const [yeuCauPheDuyetId, setYeuCauPheDuyetId] = useState(null)
const [dangTaoDuThaoAI, setDangTaoDuThaoAI] = useState(false)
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
useEffect(() => {
  const scope = { cuocHopId, token }
  phienAI.current = scope
  setDangTaoDuThaoAI(false)
  setDangTaiLichSuAI(false)
  setDuThaoAI(null)
  setNhapTrongHop(null)
  setDangDungNhap(false)
  aiApi.summaryDraft(cuocHopId, token).then(ds => { if (phienAI.current === scope) setNhapTrongHop(ds[0] || null) }).catch(loi => { if (phienAI.current === scope) setLoiDuThaoAI(loi.message) })
  setLichSuDuThaoAI([])
  setLoiDuThaoAI('')
  setXacNhanGuiAI(false)
  setTaoLaiAI(false)
  return () => { if (phienAI.current === scope) phienAI.current = null }
}, [cuocHopId, token])
const [docxDoiChieu, setDocxDoiChieu] = useState(null)
const [dangDocx, setDangDocx] = useState(false)
const [loiDocx, setLoiDocx] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    layBienBanTheoCuocHop(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) { setBienBan(duLieu); setLoiTai('') }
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
      const cacTruong = chenGhiChuVaoChinhThuc ? [['noiDungChinhThuc', 'noiDungGoc']] :
        [['noiDungGoc', 'noiDungGoc'], ['noiDungChinhThuc', 'noiDungChinhThuc']]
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
      setThongBaoGhiChu(daChen ? `Đã chèn ${daChen} mục nguồn; giữ nguyên ${daCo} mục đã có. Kiểm tra rồi lưu biên bản.` :
        'Các mục nguồn đã có trong bản nháp. Không chèn trùng hoặc ghi đè nội dung đang soạn.')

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
    setLoiGoiY(`Đã chèn ${kq.daChen} kết quả; ${kq.daCo} đã có; ${kq.batThuong} nguồn bất thường không tự chèn. Hãy đối chiếu trước khi trình.`)
  }

  async function taoDuThaoAI(event) {
    const form = event.currentTarget.form
    const truong = form?.elements.namedItem('noiDungChinhThuc')
    if (!truong || dangTaoDuThaoAI || !xacNhanGuiAI) return
    const scope = phienAI.current
    if (!scope) return
    setDangTaoDuThaoAI(true)
    setLoiDuThaoAI('')
    setDuThaoAI(null)
    try {
      const ketQua = await aiApi.createMinutesDraft(cuocHopId, token, cheDoAI, taoLaiAI)
      // Never replace the editor automatically: the secretary can keep working or save.
      if (phienAI.current !== scope) return
      setDuThaoAI(ketQua)
      setLichSuDuThaoAI(ds => [ketQua, ...ds.filter(m => m.ketQuaAiId !== ketQua.ketQuaAiId)].slice(0, 20))
      setTaoLaiAI(false)
    } catch (loi) {
      if (phienAI.current === scope) setLoiDuThaoAI(loi.message)
    } finally {
      if (phienAI.current === scope) setDangTaoDuThaoAI(false)
    }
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
      if (truong.value !== banDau) {setLoiDuThaoAI('Nội dung đang soạn đã thay đổi. Hãy chọn lại bản nháp.');return}
      if (truong.value.trim() && !window.confirm('Thay nội dung đang soạn bằng nháp AI đã lưu trong cuộc họp?')) return
      truong.value = muc.noiDung
      truong.dispatchEvent(new Event('input', { bubbles: true }))
      capNhatBanXemTruoc(form)
      setThongBaoGhiChu('Đã ghép nháp AI trong cuộc họp với điểm danh và kết quả bỏ phiếu đã chốt. Hãy rà soát trước khi lưu.')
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
    if (truong.value.trim() && !window.confirm('Thay nội dung đang soạn bằng dự thảo AI #' + muc.ketQuaAiId + '?')) return
    truong.value = muc.noiDung
    truong.dispatchEvent(new Event('input', { bubbles: true }))
    capNhatBanXemTruoc(form)
    setDuThaoAI(null)
    setThongBaoGhiChu('Đã khôi phục dự thảo AI #' + muc.ketQuaAiId + '. Hãy kiểm tra và lưu thành phiên bản biên bản.')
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
      const hienTai = form?.elements.namedItem('noiDungChinhThuc')?.value ?? bienBan?.noiDungChinhThuc ?? ''
      setDocxDoiChieu({ tenFile: file.name, noiDung, thayDoi: soSanhNoiDungVanBan(hienTai, noiDung) })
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
      setLanLuu(n => n + 1)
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
    const noiDung = form?.elements.namedItem('noiDungChinhThuc')?.value || bienBan?.noiDungChinhThuc || ''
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
      if (trinhSauLuu) await trinhBanDaLuu(bienBanMoi.bienBanId, form.get('ghiChuTrinh')?.trim() || null)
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


  async function xuLyPhatHanh() {
    if (dangPhatHanh || bienBan?.trangThai !== 'DA_PHE_DUYET') return
    setDangPhatHanh(true)
    setLoiPhatHanh('')
    try {
      setBienBan(await phatHanhBienBan(cuocHopId, token))
      baoKetQua('Đã phát hành biên bản.')
      onPhatHanh?.()
    } catch (error) {
      baoKetQua('Chưa phát hành được biên bản.', false)
      setLoiPhatHanh(error.message)
    } finally {
      setDangPhatHanh(false)
    }
  }

  return (
    <section className="min-w-0 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="sr-only">Biên bản cuộc họp</h3>
        {!dangSua && <button type="button" className="rounded-md border px-3 py-1.5 text-sm font-semibold"
          disabled={dangLuu || dangTrinh} onClick={() => setLanTai((lan) => lan + 1)}>Làm mới trạng thái</button>}
      </div>

      <KhongGianVanBan coCheDo tenLoai="Biên bản" trangThai={nhanHieuLuc(bienBan, TEN_TRANG_THAI[bienBan?.trangThai] || 'Bản nháp')}
        mucNguon={bienBan === null || (dangSua && coTheSua)
          ? [['ghi-chu-goc','Ghi chú gốc'],['ket-qua','Kết quả bỏ phiếu'],['trinh','Lưu / trình duyệt'],...(bienBanId ? [['lich-su','Lịch sử phiên bản']] : [])]
          : bienBanId ? [['thong-tin','Thông tin văn bản'],['tai-lieu','Tệp đính kèm'],...(coTheSua ? [['trinh','Trình duyệt']] : []),['lich-su','Lịch sử phiên bản']] : []}
        banXem={bienBan !== undefined && (
        <BanXemTruocVanBan cheDoDoc tenLoai="Biên bản cuộc họp" tenNguoiKy={tenChuTri}
          tieuDe={bienBan?.hieuLuc?.tieuDe ?? banNhapXemTruoc?.tieuDe ?? bienBan?.tieuDe ?? tieuDeCuocHop}
          noiDung={bienBan?.hieuLuc ? bienBan.hieuLuc.noiDung : banNhapXemTruoc?.noiDung ?? bienBan?.noiDungChinhThuc}
          trangThai={nhanHieuLuc(bienBan, TEN_TRANG_THAI[bienBan?.trangThai] || 'Bản nháp')}
          ngayPhatHanh={bienBan?.hieuLuc?.lichSu?.at(-1)?.thoiDiem ?? bienBan?.ngayPhatHanh} />
      )}>
      <details data-vb-muc="ghi-chu-goc" className="em-document-tools">
        <summary>Nhật ký ghi chú gốc · Chỉ đọc</summary>
        <p className="text-xs text-slate-500">Dữ liệu ghi nhận trong cuộc họp, không chỉnh sửa từ biên bản.</p>
        {loiGhiChuGoc && <p role="alert">{loiGhiChuGoc}</p>}
        {!loiGhiChuGoc && ghiChuGoc === null && <p>Đang tải…</p>}
        {ghiChuGoc?.length === 0 && <p>Chưa có ghi chú.</p>}
        {ghiChuGoc?.map(g => <article key={g.ghiChuId} className="border-b py-2 text-sm">
          <strong>{g.chuDe} · {g.nguoiPhatBieu}</strong>
          <p className="whitespace-pre-wrap">{g.yKienChinh}</p>
          <p className="whitespace-pre-wrap">{g.noiDungChot}</p>
        </article>)}
      </details>
      <HieuLucVanBan vanBan={bienBan} token={token} cuocHopId={cuocHopId} loai="bien-ban" />
      {loiTai && <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">{loiTai}</p>}
      {bienBan === undefined ? (
        !loiTai && <ChoDuLieu>Đang tải biên bản…</ChoDuLieu>
      ) : bienBan === null || (dangSua && coTheSua) ? (
        <form data-vb-muc="noi-dung" onSubmit={xuLyLuu} onChange={(event) => capNhatBanXemTruoc(event.currentTarget)} className="space-y-4">
          {bienBan?.trangThai === 'BI_TRA_LAI' && bienBan.yKienPhanHoi && (
            <p className="rounded-lg bg-amber-50 phong-toi:bg-phong-nhan-vang p-3 text-sm text-amber-950 phong-toi:text-phong-vang">
              Lý do trả lại: {bienBan.yKienPhanHoi}
            </p>
          )}
          <label className="block text-sm font-medium">
            Tiêu đề biên bản
            <input
              name="tieuDe"
              defaultValue={
                bienBan?.tieuDe ??
                `Biên bản cuộc họp: ${tieuDeCuocHop || cuocHopId}`.slice(0, 255)
              }
              maxLength={255}
              required
              className={LOP_TRUONG}
            />
          </label>

          <div className="em-draft-sources">
            <button type="button" onClick={nhapGhiChu} disabled={dangNhapGhiChu || dangLuu}
              className="rounded-lg border border-slate-300 phong-toi:border-phong-vien px-4 py-2 text-sm font-semibold disabled:opacity-60">
              {dangNhapGhiChu ? 'Đang lấy dữ liệu…' : 'Lấy thông tin họp, ghi chú và điểm danh'}
            </button>
            <button type="button" disabled={dangNhapGhiChu || dangLuu || !ghiChuGoc?.length}
              onClick={event => nhapGhiChu(event, true)} className="rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-60">
              Chèn ghi chú vào nội dung chính thức
            </button>
            <button type="button" disabled={dangTaiGoiY || dangLuu} onClick={event=>{const el=event.currentTarget.form.querySelector('[data-vb-muc="ket-qua"]'); if(el) {el.open=true;el.scrollIntoView({block:'nearest'})};taiGoiY(event)}} className="border px-3 py-2 text-sm font-semibold">Lấy kết quả bỏ phiếu</button>
            {thongBaoGhiChu && <p role="status" className="text-sm text-emerald-800 phong-toi:text-phong-luc">{thongBaoGhiChu}</p>}
          </div>

          <section className="space-y-3 rounded-lg border border-teal-200 bg-teal-50/60 p-3 phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi">
            <div>
              <h3 className="font-semibold text-teal-900 phong-toi:text-phong-xanh">✦ AI hỗ trợ soạn thảo biên bản</h3>
              <p className="mt-1 text-xs text-slate-600 phong-toi:text-phong-chu-phu">Hệ thống ghép điểm danh và kết quả bỏ phiếu đã chốt; AI chỉ tổng hợp nội dung thảo luận. Dự thảo cần thư ký kiểm tra trước khi lưu.</p>
            </div>
            {nhapTrongHop && <div className="space-y-2 rounded-lg border border-teal-300 p-3 text-sm">
              <strong>Nháp AI đã lưu trong cuộc họp · Bản #{nhapTrongHop.tongHopId}</strong>
              {nhapTrongHop.canTongHopLai ? <p className="text-xs text-amber-700">Nguồn ghi chú thay đổi hoặc chưa đầy đủ. Hãy tạo dự thảo mới bên dưới.</p> : <p className="text-xs">Ghép ngay với điểm danh và kết quả bỏ phiếu cuối cùng, không gọi Gemini.</p>}
              <details><summary className="cursor-pointer text-xs">Xem nội dung nháp</summary><p className="whitespace-pre-wrap max-h-60 overflow-auto text-xs">{nhapTrongHop.noiDung}</p></details>
              <button type="button" onClick={dungNhapTrongHop} disabled={nhapTrongHop.canTongHopLai || dangDungNhap || dangLuu || dangTrinh || dangTaoDuThaoAI} className="rounded border px-3 py-2 text-xs font-semibold">{dangDungNhap?'Đang ghép…':'Dùng nháp AI đã lưu'}</button>
            </div>}
            <fieldset disabled={dangTaoDuThaoAI || dangDungNhap} className="grid gap-2 sm:grid-cols-2">
              <legend className="sr-only">Chế độ soạn thảo</legend>
              {[
                ['NHANH', 'Soạn thảo nhanh', 'Chỉ tổng hợp ghi chú; không gửi phiên âm.'],
                ['CHUYEN_SAU', 'Soạn thảo chuyên sâu', 'Tổng hợp cả ghi chú và phiên âm đã lưu.'],
              ].map(([ma, ten, moTa]) => <label key={ma} className={'flex cursor-pointer items-start gap-2 rounded-lg border p-3 ' + (cheDoAI === ma ? 'border-teal-600 bg-teal-50 phong-toi:bg-phong-mat' : 'border-slate-200 phong-toi:border-phong-vien')}>
                <input type="radio" name="cheDoAI" value={ma} checked={cheDoAI===ma} onChange={()=>{setCheDoAI(ma);setXacNhanGuiAI(false)}} />
                <span><strong className="block text-sm">{ten}</strong><span className="text-xs text-slate-600 phong-toi:text-phong-chu-phu">{moTa}</span></span>
              </label>)}
            </fieldset>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={taoLaiAI} onChange={e=>setTaoLaiAI(e.target.checked)} disabled={dangTaoDuThaoAI}/>
              Tạo bản mới thay vì dùng lại dự thảo khi nguồn không đổi
            </label>
            <label className="flex items-start gap-2 text-xs">
              <input type="checkbox" checked={xacNhanGuiAI} onChange={e=>setXacNhanGuiAI(e.target.checked)} disabled={dangTaoDuThaoAI} />
              <span>Tôi xác nhận có quyền và đồng ý gửi ghi chú{cheDoAI === 'CHUYEN_SAU' ? ' và phiên âm' : ''} đến nhà cung cấp AI. Điểm danh và kết quả bỏ phiếu được ghép tại hệ thống.</span>
            </label>
            <button type="button" onClick={taoDuThaoAI} disabled={!xacNhanGuiAI || dangTaoDuThaoAI || dangDungNhap || dangLuu || dangTrinh}
              aria-busy={dangTaoDuThaoAI}
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
              {dangTaoDuThaoAI ? 'Đang chờ AI hoàn tất…' : 'Tạo dự thảo biên bản bằng AI'}
            </button>
            {dangTaoDuThaoAI && <div role="status" aria-live="polite" className="flex items-start gap-3 rounded-lg border border-teal-200 bg-white/80 p-3 text-sm text-teal-900 phong-toi:border-phong-vien phong-toi:bg-phong-mat phong-toi:text-phong-xanh">
              <span aria-hidden="true" className="mt-0.5 inline-block h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-teal-700 border-t-transparent" />
              <span><strong>Đang xử lý dự thảo ({cheDoAI === 'NHANH' ? 'nhanh' : 'chuyên sâu'}).</strong><br />Bạn có thể tiếp tục chỉnh sửa hoặc lưu biên bản. Dự thảo hoàn thành sẽ được lưu vào lịch sử; nội dung đang soạn không tự bị thay thế.</span>
            </div>}
            {loiDuThaoAI && <p role="alert" className="text-sm text-red-700">{loiDuThaoAI}</p>}
            {duThaoAI && <div role="status" className="space-y-2 rounded-lg border border-teal-200 p-3 text-sm phong-toi:border-phong-vien">
              <p className="font-semibold text-teal-800 phong-toi:text-phong-xanh">{duThaoAI.taiSuDung ? 'Đã tìm thấy dự thảo phù hợp' : 'Đã hoàn thành dự thảo'} #{duThaoAI.ketQuaAiId}</p>
              <p className="text-xs">{duThaoAI.model} · {duThaoAI.nguon?.soGhiChu ?? 0} ghi chú · {duThaoAI.nguon?.soPhienAm ?? 0} phiên âm · {duThaoAI.nguon?.soKetQuaBQBC ?? 0} kết quả BQ/BC. Chưa thay đổi nội dung biên bản.</p>
              <button type="button" onClick={e=>phucHoiDuThaoAI(duThaoAI,e)} disabled={dangLuu || dangTrinh} className="rounded border px-3 py-2 text-xs font-semibold">Dùng dự thảo này</button>
            </div>}
            <details className="text-sm">
              <summary className="cursor-pointer font-semibold" onClick={()=>{if(!lichSuDuThaoAI.length) taiLichSuDuThaoAI()}}>Lịch sử dự thảo AI</summary>
              <div className="mt-2 space-y-2">
                <button type="button" onClick={taiLichSuDuThaoAI} disabled={dangTaiLichSuAI}
                  className="rounded-lg border px-3 py-1.5 text-xs">{dangTaiLichSuAI ? 'Đang tải…' : 'Tải lịch sử dự thảo'}</button>
                {lichSuDuThaoAI.map(muc=><div key={muc.ketQuaAiId} className="flex flex-wrap items-center gap-2 rounded border p-2">
                  <span className="min-w-0 flex-1 text-xs">Dự thảo AI #{muc.ketQuaAiId} · {muc.cheDo === 'NHANH' ? 'Nhanh' : muc.cheDo === 'CHUYEN_SAU' ? 'Chuyên sâu' : 'Bản cũ'} · {muc.nguon?.soGhiChu ?? 0} ghi chú · {muc.nguon?.soPhienAm ?? 0} phiên âm</span>
                  <button type="button" onClick={e=>phucHoiDuThaoAI(muc,e)} disabled={dangLuu || dangTrinh} className="rounded border px-2 py-1 text-xs">Dùng bản này</button>
                </div>)}
                {!dangTaiLichSuAI && lichSuDuThaoAI.length===0 && <p className="text-xs text-slate-500">Chưa có dự thảo AI được lưu.</p>}
              </div>
            </details>
          </section>
          <section className="space-y-3 rounded-lg border p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold">Nhập / xuất DOCX và đối chiếu phiên bản</h3>
              <button type="button" onClick={xuatDocxDangSoan} disabled={dangLuu}
                className="rounded-lg border px-3 py-2 text-sm font-semibold">Xuất bản đang soạn (.docx)</button>
            </div>
            <label className="block text-sm">
              Chọn DOCX thư ký đã biên tập
              <input type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={docxDuocChon} disabled={dangDocx || dangLuu || dangTrinh}
                className="mt-1 block w-full text-sm"/>
            </label>
            {dangDocx && <p role="status" className="text-sm text-slate-500">Đang đọc DOCX và đối chiếu nội dung…</p>}
            {loiDocx && <p role="alert" className="text-sm text-red-700">{loiDocx}</p>}
            {docxDoiChieu && <div className="space-y-2 rounded-md bg-slate-50 p-3 text-sm phong-toi:bg-phong-mat-noi">
              <strong>Đối chiếu file: {docxDoiChieu.tenFile}</strong>
              <p>{docxDoiChieu.thayDoi.khongDoi ? 'Không phát hiện khác biệt văn bản.' : 'Phát hiện ' + docxDoiChieu.thayDoi.them.length + ' dòng bổ sung và ' + docxDoiChieu.thayDoi.xoa.length + ' dòng bị xóa/thay thế.'}</p>
              {!!docxDoiChieu.thayDoi.them.length && <div><p className="font-semibold text-emerald-700">Nội dung bổ sung</p>{docxDoiChieu.thayDoi.them.slice(0,20).map((line,i)=><p key={i} className="whitespace-pre-wrap">+ {line}</p>)}</div>}
              {!!docxDoiChieu.thayDoi.xoa.length && <div><p className="font-semibold text-rose-700">Nội dung bị xóa/thay thế</p>{docxDoiChieu.thayDoi.xoa.slice(0,20).map((line,i)=><p key={i} className="whitespace-pre-wrap">− {line}</p>)}</div>}
              <p className="text-xs text-amber-700">Đây là đối chiếu văn bản theo dòng, không phải xác nhận tính đúng đắn của dữ kiện. Hệ thống vẫn kiểm tra riêng các khối BQ/BC khi trình duyệt.</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={xacNhanNhapDocx} disabled={dangLuu || dangTrinh}
                  className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">{nutDangLuu === 'docx' ? 'Đang lưu phiên bản…' : 'Xác nhận cập nhật thành phiên bản mới'}</button>
                <button type="button" onClick={()=>setDocxDoiChieu(null)} disabled={dangLuu} className="rounded-lg border px-3 py-2 text-sm">Hủy file này</button>
              </div>
            </div>}
          </section>
          <p className="text-xs text-slate-500">Thư ký được tự do diễn đạt, bổ sung câu dẫn và giải thích; không được làm sai lệch dữ kiện, kết quả BQ/BC hoặc kết luận đã xác nhận.</p>
          <SoanThaoVanBan nhan="Nội dung chính thức" name="noiDungChinhThuc"
            defaultValue={bienBan?.noiDungChinhThuc ?? ''} rows={24} required onDinhDang={capNhatBanXemTruoc} />

          <details data-vb-muc="ghi-chu" className="em-document-tools">
            <summary>Ghi chú gốc</summary>
            <SoanThaoVanBan nhan="Ghi chú gốc" name="noiDungGoc"
              defaultValue={bienBan?.noiDungGoc ?? ''} rows={8} />
          </details>

          <details data-vb-muc="ket-qua" className="em-document-tools">
            <summary>Đối chiếu và chèn kết quả biểu quyết / bầu chọn</summary>
            <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-semibold">Đối chiếu kết quả bầu chọn và biểu quyết</h3>
                <p className="text-sm text-slate-500">Chỉ kết quả đã chốt hoặc đã đóng. Kiểm tra trước khi đưa vào biên bản.</p>
              </div>
              <button type="button" onClick={taiGoiY} disabled={dangTaiGoiY || dangLuu}
                className="rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-60">
                {dangTaiGoiY ? 'Đang đối chiếu…' : goiY === null ? 'Xem gợi ý kết quả' : 'Tải lại kết quả'}
              </button>
            </div>
            {loiGoiY && <p role="status" className="text-sm text-amber-700">{loiGoiY}</p>}
            {goiY?.length === 0 && <p className="text-sm">Chưa có kết quả đủ điều kiện tổng hợp.</p>}
            {goiY?.length > 0 && <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm">
              <span>{goiY.length} khối kết quả · {goiY.filter(m => m.batThuong).length} nguồn cần kiểm tra</span>
              <button type="button" disabled={dangLuu || dangTaiGoiY || !goiY.some(m => !m.batThuong)}
                onClick={chenTatCaKetQua} className="rounded-lg border px-3 py-2 font-semibold disabled:opacity-50">Chèn tất cả kết quả còn thiếu</button>
            </div>}
            {goiY?.map(muc => <div key={muc.ma} className="space-y-2 rounded-lg border p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong>{muc.loai === 'BAU_CHON' ? 'Bầu chọn' : 'Biểu quyết'} · {muc.tieuDe}</strong>
                <button type="button" disabled={dangLuu || muc.batThuong}
                  onClick={event => chenGoiY(event, muc)} className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-50">Đưa vào biên bản</button>
              </div>
              <p className="whitespace-pre-wrap text-sm">{muc.noiDung}</p>
              {muc.canhBao.map(c => <p key={c} className="text-sm text-amber-700">{c}</p>)}
            </div>)}
            </section>
          </details>

          {dangSua && (
            <label className="block text-sm font-medium">
              Ghi chú thay đổi
              <input name="ghiChuThayDoi" className={LOP_TRUONG} />
            </label>
          )}

          {loiLuu && <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">{loiLuu}</p>}

          <details className="em-document-tools"><summary>Ghi chú trình duyệt (không bắt buộc)</summary>
            <textarea name="ghiChuTrinh" aria-label="Ghi chú trình duyệt" rows={2} className={LOP_TRUONG}/>
          </details>
          <div className="em-drafting-save" data-vb-muc="trinh"><span className="em-document-action-hint">Lưu nháp để tiếp tục chỉnh sửa; chỉ trình duyệt khi nội dung đã được kiểm tra.</span><button value="luu" aria-busy={nutDangLuu === 'luu'}
            type="submit"
            disabled={dangLuu || dangTrinh || dangNhapGhiChu}
            className="border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-60"
          >
            {nutDangLuu === 'luu' ? 'Đang lưu…' : dangSua ? 'Lưu chỉnh sửa' : 'Lưu nháp biên bản'}
          </button>
          <button type="submit" value="trinh" aria-busy={nutDangLuu === 'trinh'} disabled={dangLuu || dangTrinh || dangNhapGhiChu || coTepChuaLuu}
            className="border border-teal-700 bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
            {dangTrinh ? 'Đang trình…' : nutDangLuu === 'trinh' ? 'Đang lưu và trình…' : 'Lưu và trình duyệt'}
          </button>
          {dangSua && <button type="button" className="em-action" disabled={dangLuu || dangNhapGhiChu}
            onClick={()=>{if(window.confirm('Hủy chỉnh sửa biên bản chưa lưu?')) {setDangSua(false);setBanNhapXemTruoc(null);setLoiLuu('');setThongBaoGhiChu('');setGoiY(null);setLoiGoiY('')}}}>Hủy chỉnh sửa</button>}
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

          <details data-vb-muc="thong-tin" className="em-document-tools"><summary>Thông tin và trạng thái văn bản</summary><dl className="grid gap-3 rounded-lg bg-slate-50 phong-toi:bg-phong-mat-noi p-3 text-sm sm:grid-cols-2">
            {[
              ['Người soạn', bienBan.tenNguoiSoan || (bienBan.nguoiSoanId == null ? 'Chưa có thông tin' : `Người dùng #${bienBan.nguoiSoanId}`)],
              ['Người duyệt', bienBan.tenNguoiDuyet || 'Chưa có quyết định duyệt'],
              ['Ngày soạn', gio(bienBan.ngaySoan, 'Chưa có thông tin')],
              ['Ngày trình duyệt', gio(bienBan.ngayTrinhDuyet, 'Chưa trình duyệt')],
              ['Ngày duyệt', gio(bienBan.ngayDuyet, 'Chưa duyệt')],
              ['Ngày phát hành', gio(bienBan.ngayPhatHanh, 'Chưa ghi nhận')],
            ].map(([nhan, giaTri]) => (
              <div key={nhan}><dt className="font-medium">{nhan}</dt><dd>{giaTri}</dd></div>
            ))}
          </dl></details>
          <details data-vb-muc="tai-lieu" className="em-document-tools"><summary>Tệp đính kèm biên bản</summary><TaiLieuKetLuan loai="bien-ban" cuocHopId={cuocHopId} token={token}
            choPhepTaiLen={coTheSua && !dangTrinh} phienLamMoi={lanTai}
            onTepChuaLuuThayDoi={setCoTepChuaLuu} /></details>
          {bienBan.trangThai === 'BI_TRA_LAI' && bienBan.yKienPhanHoi && (
            <p className="rounded-lg bg-amber-50 phong-toi:bg-phong-nhan-vang p-3 text-sm text-amber-950 phong-toi:text-phong-vang">
              Lý do trả lại: {bienBan.yKienPhanHoi}
            </p>
          )}

          
                    {coTheSua && !dangSua && (
            <button
              type="button"
              disabled={coTepChuaLuu || dangTrinh || dangLuu}
              onClick={() => setDangSua(true)}
              className="rounded-lg border border-slate-300 phong-toi:border-phong-vien px-4 py-2 text-sm font-semibold"
            >
              Sửa biên bản
            </button>
            )}
                    {coTheSua && (
            <form data-vb-muc="trinh" onSubmit={xuLyTrinh} className="space-y-3 border-t border-slate-200 phong-toi:border-phong-vien pt-4">
                <label className="block text-sm font-medium">
                Ghi chú trình duyệt
                <textarea
                    name="ghiChuTrinh"
                    rows={2}
                    disabled={dangTrinh}
                    className={LOP_TRUONG}
                />
                </label>

                <section className="space-y-2 rounded-lg border p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong>Đối chiếu kết quả trước khi trình</strong>
                    <button type="button" onClick={kiemTraTruocTrinh} disabled={dangDoiChieu || dangTrinh}
                      className="rounded-lg border px-3 py-2 text-sm">
                      {dangDoiChieu ? 'Đang kiểm tra…' : 'Kiểm tra bản đã lưu'}
                    </button>
                  </div>
                  <p className="text-sm text-slate-500">Kiểm tra mã nguồn, số phiếu, hình thức bỏ phiếu, nhãn trúng vòng và kết quả chung cuộc. Thông tin họp, điểm danh và diễn giải cần thư ký tự đối chiếu.</p>
                  {baoCaoDoiChieu && <>
                    <p role="status" className="text-sm font-semibold">{baoCaoDoiChieu.duocTrinh ? 'Các khối kết quả đều khớp.' : 'Có mục cần sửa trước khi trình.'}</p>
                    {baoCaoDoiChieu.cacMuc.length === 0 && <p className="text-sm">Không có kết quả đã chốt cần đối chiếu.</p>}
                    {baoCaoDoiChieu.cacMuc.map((muc, i) => <details key={muc.ma + '-' + i} className="rounded border p-2 text-sm">
                      <summary className="cursor-pointer">{muc.tieuDe} · {({KHOP:'Khớp', THIEU:'Thiếu', TRUNG:'Trùng', KHONG_KHOP:'Không khớp', NGUON_BAT_THUONG:'Nguồn bất thường', KHONG_CO_NGUON:'Không có nguồn', MA_NGUON_SAI:'Sai mã nguồn'})[muc.trangThai]}</summary>
                      <p className="mt-2 whitespace-pre-wrap">{muc.noiDungNguon}</p>
                      {muc.canhBao.map(c => <p key={c} className="text-amber-700">{c}</p>)}
                    </details>)}
                  </>}
                </section>
                {loiTrinh && <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">{loiTrinh}</p>}
                {coTepChuaLuu && (
                  <p role="status" className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">Hãy tải tệp đã chọn lên trước khi trình biên bản.</p>
                )}

                <button
                type="submit"
                disabled={dangLuu || dangTrinh || dangDoiChieu || coTepChuaLuu}
                className="rounded-lg bg-emerald-800 phong-toi:bg-phong-nut px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                >
                {dangTrinh ? 'Đang trình…' : 'Trình duyệt biên bản'}
                </button>
            </form>
            )}

            {yeuCauPheDuyetId !== null && (
            <p role="status" className="rounded-lg bg-emerald-50 phong-toi:bg-phong-nhan-xanh p-3 text-sm text-emerald-800 phong-toi:text-phong-xanh">
                Đã trình duyệt biên bản. Mã yêu cầu #{yeuCauPheDuyetId}.
            </p>
            )}
        </div>
      )}

      {bienBan?.trangThai === 'DA_PHE_DUYET' && (
        <div className="space-y-2">
          <button type="button" onClick={xuLyPhatHanh} disabled={dangPhatHanh} aria-busy={dangPhatHanh}
            className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
            {dangPhatHanh ? 'Đang phát hành…' : 'Phát hành biên bản'}
          </button>
          {loiPhatHanh && <p role="alert" className="text-sm text-red-800">{loiPhatHanh}</p>}
        </div>
      )}

      {bienBanId && (
        <details data-vb-muc="lich-su" className="em-document-tools space-y-2">
          <summary>Lịch sử phiên bản · {phienBan.length} bản đã lưu</summary>
          <p className="text-xs text-slate-500">So sánh nội dung chính thức đã lưu; không bao gồm tệp đính kèm hoặc ghi chú gốc.</p>

          {loiPhienBan && (
            <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">{loiPhienBan}</p>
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




