import { baoKetQua } from '../../services/thongBaoThaoTac.js'
import { ChoDuLieu } from '../../components/TrangThaiCho.jsx'
import SoSanhPhienBan from '../../components/SoSanhPhienBan.jsx'
import NguonTongHopGemini from '../../components/NguonTongHopGemini.jsx'
import TroLyVanBan from '../../components/TroLyVanBan.jsx'
import HieuLucVanBan, { nhanHieuLuc } from '../../components/HieuLucVanBan.jsx'
import SoanThaoVanBan, { NoiDungSoanThao } from '../../components/SoanThaoVanBan.jsx'
import TaiLieuKetLuan from './TaiLieuKetLuan.jsx'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import BanXemTruocVanBan from './BanXemTruocVanBan.jsx'
import KhongGianVanBan from './KhongGianVanBan.jsx'
import { useEffect, useState } from 'react'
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
import { daCoKetQua, daCoGhiChu } from '../../utils/chenNguonVanBan.js'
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
const [duThaoAI, setDuThaoAI] = useState(null)
const [loiDuThaoAI, setLoiDuThaoAI] = useState('')
const [lichSuDuThaoAI, setLichSuDuThaoAI] = useState([])
const [dangTaiLichSuAI, setDangTaiLichSuAI] = useState(false)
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

  async function nhapGhiChu(event) {
    const form = event.currentTarget.form
    setDangNhapGhiChu(true)
    setLoiLuu('')
    setThongBaoGhiChu('')
    try {
      const duLieu = await layGhiChuChoBienBan(cuocHopId, token)
      if (!form.isConnected) return
      let daChen = 0
      let daCo = 0
      for (const tenTruong of ['noiDungGoc', 'noiDungChinhThuc']) {
        const truong = form.elements.namedItem(tenTruong)
        const hienTai = truong.value.trimEnd()
        if (duLieu[tenTruong] && !hienTai.includes(duLieu[tenTruong]) && !daCoGhiChu(hienTai)) {
          daChen++
          truong.value = [hienTai, duLieu[tenTruong]].filter(Boolean).join('\n\n')
          truong.dispatchEvent(new Event('input', { bubbles: true }))
        } else if (duLieu[tenTruong]) daCo++
      }
      capNhatBanXemTruoc(form)
      setThongBaoGhiChu(daChen ? 'Đã đưa ghi chú vào trường chưa có dữ liệu. ' + (daCo ? 'Giữ nguyên trường đã có ghi chú/điểm danh để tránh trùng. ' : '') + 'Kiểm tra rồi lưu biên bản.' : 'Bản nháp đã có ghi chú hoặc điểm danh. Không chèn lại; bạn có thể sửa trực tiếp nội dung.')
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

  function chenTongHopGemini(form,noiDung,id) {
    if (dangLuu || dangTrinh || !(bienBan === null || (dangSua && coTheSua))) return false
    const truong=form.elements.namedItem('noiDungChinhThuc')
    if (!truong || !noiDung.trim()) return false
    const hienTai=truong.value.trimEnd()
    if (hienTai.includes(noiDung.trim())) {setLoiLuu('Nội dung này đã có trong bản nháp.');return false}
    if (!window.confirm('Chèn nội dung tham khảo từ bản Gemini #'+id+' vào cuối biên bản? Nội dung hiện tại được giữ nguyên.')) return false
    truong.value=[hienTai,noiDung.trim()].filter(Boolean).join('\n\n')
    truong.dispatchEvent(new Event('input',{bubbles:true}))
    capNhatBanXemTruoc(form)
    setLoiLuu('')
    setThongBaoGhiChu('Đã chèn bản tổng hợp Gemini #'+id+'. Kiểm tra rồi lưu.')
    return true
  }

  // Trợ lý là một nguồn thay thế tùy chọn, không nối toàn bộ dữ liệu vào bản nháp đã có.
  function thayNoiDungTroLy(event, noiDung) {
    const form = event.currentTarget.form
    const truong = form?.elements.namedItem('noiDungChinhThuc')
    if (!truong || !noiDung?.trim() || truong.value.trim() === noiDung.trim()) return
    if (truong.value.trim() && !window.confirm('Thay toàn bộ nội dung chính thức đang soạn bằng bản gợi ý? Ghi chú gốc vẫn được giữ nguyên. Chưa lưu vào hệ thống cho đến khi bạn nhấn Lưu.')) return
    truong.value = noiDung.trim()
    truong.dispatchEvent(new Event('input', { bubbles: true }))
    capNhatBanXemTruoc(form)
    setThongBaoGhiChu('Đã thay nội dung chính thức bằng bản gợi ý. Kiểm tra và chỉnh sửa trước khi lưu.')
    setLoiGoiY('')
    truong.focus()
  }

  async function taoDuThaoAI(event) {
    const form = event.currentTarget.form
    const truong = form?.elements.namedItem('noiDungChinhThuc')
    if (!truong || dangTaoDuThaoAI || !xacNhanGuiAI) return
    if (truong.value.trim() && !window.confirm('Thay nội dung đang soạn bằng dự thảo AI mới? Nội dung hiện tại chưa lưu sẽ bị thay thế.')) return
    setDangTaoDuThaoAI(true)
    setLoiDuThaoAI('')
    try {
      const ketQua = await aiApi.createMinutesDraft(cuocHopId, token)
      truong.value = ketQua.noiDung
      truong.dispatchEvent(new Event('input', { bubbles: true }))
      capNhatBanXemTruoc(form)
      setDuThaoAI(ketQua)
      setThongBaoGhiChu('AI đã tạo dự thảo #' + ketQua.ketQuaAiId + '. Hãy kiểm tra và biên tập trước khi lưu.')
    } catch (loi) {
      setLoiDuThaoAI(loi.message)
    } finally {
      setDangTaoDuThaoAI(false)
    }
  }

  async function taiLichSuDuThaoAI() {
    if (dangTaiLichSuAI) return
    setDangTaiLichSuAI(true)
    setLoiDuThaoAI('')
    try {
      setLichSuDuThaoAI(await aiApi.minutesDraftHistory(cuocHopId, token))
    } catch (loi) {
      setLoiDuThaoAI(loi.message)
    } finally {
      setDangTaiLichSuAI(false)
    }
  }

  function phucHoiDuThaoAI(muc) {
    const form = document.querySelector('form[data-vb-muc="noi-dung"]')
    const truong = form?.elements.namedItem('noiDungChinhThuc')
    if (!truong) return
    if (truong.value.trim() && !window.confirm('Thay nội dung đang soạn bằng dự thảo AI #' + muc.ketQuaAiId + '?')) return
    truong.value = muc.noiDung
    truong.dispatchEvent(new Event('input', { bubbles: true }))
    capNhatBanXemTruoc(form)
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
          ? [['ghi-chu','Ghi chú gốc'],['ket-qua','Kết quả bỏ phiếu'],['gemini','Tổng hợp Gemini'],['tro-ly','Trợ lý soạn thảo'],...(bienBanId ? [['lich-su','Lịch sử phiên bản']] : [])]
          : bienBanId ? [['thong-tin','Thông tin văn bản'],['tai-lieu','Tệp đính kèm'],...(coTheSua ? [['trinh','Trình duyệt']] : []),['lich-su','Lịch sử phiên bản']] : []}
        banXem={bienBan !== undefined && (
        <BanXemTruocVanBan cheDoDoc tenLoai="Biên bản cuộc họp" tenNguoiKy={tenChuTri}
          tieuDe={bienBan?.hieuLuc?.tieuDe ?? banNhapXemTruoc?.tieuDe ?? bienBan?.tieuDe ?? tieuDeCuocHop}
          noiDung={bienBan?.hieuLuc ? bienBan.hieuLuc.noiDung : banNhapXemTruoc?.noiDung ?? bienBan?.noiDungChinhThuc}
          trangThai={nhanHieuLuc(bienBan, TEN_TRANG_THAI[bienBan?.trangThai] || 'Bản nháp')}
          ngayPhatHanh={bienBan?.hieuLuc?.lichSu?.at(-1)?.thoiDiem ?? bienBan?.ngayPhatHanh} />
      )}>
      <details className="em-document-tools">
        <summary>Nhật ký ghi chú gốc · Chỉ đọc</summary>
        <p className="text-xs text-slate-500">Dữ liệu ghi nhận trong cuộc họp, không chỉnh sửa từ biên bản.</p>
        {loiGhiChuGoc && <p role="alert">{loiGhiChuGoc}</p>}
        {!loiGhiChuGoc && ghiChuGoc === null && <p>Đang tải…</p>}
        {ghiChuGoc?.length === 0 && <p>Chưa có ghi chú.</p>}
        {ghiChuGoc?.map(g => <article key={g.ghiChuId} className="border-b py-2 text-sm">
          <strong>{g.chuDe} · {g.nguoiPhatBieu}</strong>
          <p className="whitespace-pre-wrap">{g.yKien}</p>
          <p className="whitespace-pre-wrap">{g.ketLuanChuTri}</p>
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
              {dangNhapGhiChu ? 'Đang lấy ghi chú…' : 'Lấy ghi chú gốc và điểm danh'}
            </button>
            <button type="button" disabled={dangTaiGoiY || dangLuu} onClick={event=>{const el=event.currentTarget.form.querySelector('[data-vb-muc="ket-qua"]'); if(el) {el.open=true;el.scrollIntoView({block:'nearest'})};taiGoiY(event)}} className="border px-3 py-2 text-sm font-semibold">Lấy kết quả bỏ phiếu</button>
            {thongBaoGhiChu && <p role="status" className="text-sm text-emerald-800 phong-toi:text-phong-luc">{thongBaoGhiChu}</p>}
          </div>

          <section className="space-y-3 rounded-lg border border-teal-200 bg-teal-50/60 p-3 phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi">
            <div>
              <h3 className="font-semibold text-teal-900 phong-toi:text-phong-xanh">✦ AI soạn thảo biên bản từ toàn bộ dữ liệu</h3>
              <p className="mt-1 text-xs text-slate-600 phong-toi:text-phong-chu-phu">AI kết hợp ghi chú đã lưu, phiên âm đã có, điểm danh và kết quả biểu quyết/bầu chọn đã chốt. Nội dung trả về chỉ là dự thảo để thư ký kiểm tra.</p>
            </div>
            <label className="flex items-start gap-2 text-xs">
              <input type="checkbox" checked={xacNhanGuiAI} onChange={e=>setXacNhanGuiAI(e.target.checked)} disabled={dangTaoDuThaoAI} />
              <span>Tôi xác nhận có quyền và đồng ý gửi dữ liệu cuộc họp (ghi chú, phiên âm và kết quả liên quan) đến nhà cung cấp AI để tạo dự thảo.</span>
            </label>
            <button type="button" onClick={taoDuThaoAI} disabled={!xacNhanGuiAI || dangTaoDuThaoAI || dangLuu || dangTrinh}
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
              {dangTaoDuThaoAI ? 'AI đang phân tích và soạn dự thảo…' : 'Tạo dự thảo biên bản bằng AI'}
            </button>
            {loiDuThaoAI && <p role="alert" className="text-sm text-red-700">{loiDuThaoAI}</p>}
            {duThaoAI && <p role="status" className="text-xs text-teal-800 phong-toi:text-phong-xanh">Dự thảo AI #{duThaoAI.ketQuaAiId} · {duThaoAI.model} · {duThaoAI.nguon?.soGhiChu ?? 0} ghi chú · {duThaoAI.nguon?.soPhienAm ?? 0} phiên âm · {duThaoAI.nguon?.soKetQuaBQBC ?? 0} kết quả BQ/BC. Đã đưa nội dung vào ô biên bản, chưa lưu thành biên bản chính thức.</p>}
            <details className="text-sm">
              <summary className="cursor-pointer font-semibold" onClick={()=>{if(!lichSuDuThaoAI.length) taiLichSuDuThaoAI()}}>Lịch sử dự thảo AI</summary>
              <div className="mt-2 space-y-2">
                <button type="button" onClick={taiLichSuDuThaoAI} disabled={dangTaiLichSuAI}
                  className="rounded-lg border px-3 py-1.5 text-xs">{dangTaiLichSuAI ? 'Đang tải…' : 'Tải lịch sử dự thảo'}</button>
                {lichSuDuThaoAI.map(muc=><div key={muc.ketQuaAiId} className="flex flex-wrap items-center gap-2 rounded border p-2">
                  <span className="min-w-0 flex-1 text-xs">Dự thảo AI #{muc.ketQuaAiId} · {muc.nguon?.soGhiChu ?? 0} ghi chú · {muc.nguon?.soPhienAm ?? 0} phiên âm</span>
                  <button type="button" onClick={()=>phucHoiDuThaoAI(muc)} className="rounded border px-2 py-1 text-xs">Dùng bản này</button>
                </div>)}
                {!dangTaiLichSuAI && lichSuDuThaoAI.length===0 && <p className="text-xs text-slate-500">Chưa có dự thảo AI được lưu.</p>}
              </div>
            </details>
          </section>
          <section className="space-y-3 rounded-lg border p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold">Nhập / xuất DOCX và đối chiếu phiên bản</h3>
              <button type="button" onClick={xuatDocxDangSoan} disabled={dangLuu || dangTaoDuThaoAI}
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

          <details data-vb-muc="gemini" className="em-document-tools">
            <summary>Tổng hợp Gemini và phân công nhiệm vụ</summary>
            <NguonTongHopGemini key={cuocHopId} cuocHopId={cuocHopId} token={token} disabled={dangLuu || dangTrinh || dangNhapGhiChu} onChen={chenTongHopGemini}/>
          </details>

          <details data-vb-muc="tro-ly" className="em-document-tools">
            <summary>Trợ lý soạn văn bản (tùy chọn)</summary>
            <p className="mb-2 text-sm text-slate-600">Nguồn nội bộ gồm điểm danh và kết quả đã chốt, không tự đưa ghi chú thô vào nội dung chính thức. Chọn Tổng hợp Gemini để bổ sung thảo luận, kết luận và phân công. Nếu thay nội dung hiện có, cần kiểm tra lại các phần đã soạn.</p>
            <TroLyVanBan noiDungDangSoan={banNhapXemTruoc?.noiDung ?? bienBan?.noiDungChinhThuc} cuocHopId={cuocHopId} token={token} loai="bien-ban" disabled={dangLuu || dangNhapGhiChu}
              nhanChen="Dùng làm nội dung chính thức" onChen={thayNoiDungTroLy} />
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
          <div className="em-drafting-save"><button value="luu" aria-busy={nutDangLuu === 'luu'}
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
                  <p className="text-sm text-slate-500">Kiểm tra các khối kết quả theo dữ liệu gốc; chưa phân tích ngữ nghĩa bằng AI.</p>
                  {baoCaoDoiChieu && <>
                    <p role="status" className="text-sm font-semibold">{baoCaoDoiChieu.duocTrinh ? 'Các khối kết quả đều khớp.' : 'Có mục cần sửa trước khi trình.'}</p>
                    {baoCaoDoiChieu.cacMuc.length === 0 && <p className="text-sm">Không có kết quả đã chốt cần đối chiếu.</p>}
                    {baoCaoDoiChieu.cacMuc.map(muc => <details key={muc.ma} className="rounded border p-2 text-sm">
                      <summary className="cursor-pointer">{muc.tieuDe} · {({KHOP:'Khớp', THIEU:'Thiếu', TRUNG:'Trùng', KHONG_KHOP:'Không khớp', NGUON_BAT_THUONG:'Nguồn bất thường', KHONG_CO_NGUON:'Không có nguồn'})[muc.trangThai]}</summary>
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




