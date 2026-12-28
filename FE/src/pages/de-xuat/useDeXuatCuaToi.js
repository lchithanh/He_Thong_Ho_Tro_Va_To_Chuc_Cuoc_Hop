import { useGuiBanNhap } from './useGuiBanNhap.js'
import { useDanhMucDeXuat } from './useDanhMucDeXuat.js'
import { useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { mauDeXuatTuHoSo, kiemTraGioGui } from './mauDeXuat.js'
import { capNhatBanNhapDeXuat, layChiTietDeXuat, taoDeXuatCuocHop } from '../../api/deXuatApi.js'

const DINH_DANG_TAI_LIEU = /\.(pdf|docx?|xlsx?)$/i

const DUNG_LUONG_TOI_DA_TEP = 10 * 1024 * 1024

const DUNG_LUONG_TOI_DA_GOI_GUI = 12 * 1024 * 1024

function tenDiaDiem(phong) {
  const tenVaViTri = [phong.tenPhongHop, phong.viTri].filter(Boolean).join(' · ')
  return tenVaViTri.length <= 255 ? tenVaViTri : phong.tenPhongHop
}

export function useDeXuatCuaToi({ token, nguoiDung }) {
  const phienDongBo = useDongBoDuLieu()

  const [moForm, setMoForm] = useState(false)
  const [banNhapSua, setBanNhapSua] = useState(null)

  const [mauSaoChep, setMauSaoChep] = useState(null)
  const [khoaForm, setKhoaForm] = useState(0)
  const [lanTao, setLanTao] = useState(0)

  const [loi, setLoi] = useState('')
  const [thongBao, setThongBao] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const [tepDeXuat, setTepDeXuat] = useState([])
  const [loaiHinh, setLoaiHinh] = useState('TRUC_TIEP')
  const [soKhungGio, setSoKhungGio] = useState(1)
  const [phamVi, setPhamVi] = useState('NOI_BO')
  const luaChon = useDanhMucDeXuat({ nguoiDung, phamVi, moForm, token, phienDongBo })
  const {
    setLocPhong,
    setLocVaiTro,
    batBuoc,
    setBatBuoc,
    namThongTin,
    setNamThongTin,
    setLocPhongThuKy,
    thuKyChon,
    setThuKyChon,
    phongHopChon,
    setPhongHopChon,
    lanhDao,
    coThuKy,
    noiBo,
    chuaCoPhongBan,
    phongHop,
    setLanTai,
  } = luaChon

  function chuyenManHinh(hienForm) {
    setLoi('')
    setThongBao('')
    setMoForm(hienForm)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  async function xuLyDeXuat(thaoTac) {
    if (dangGui) return
    setDangGui(true)
    setLoi('')
    setThongBao('')
    try {
      const ketQua = await thaoTac()
      setThongBao(ketQua.message)
      setLanTai((lan) => lan + 1)
    } catch (error) {
      setLoi(error.message)
    } finally {
      setDangGui(false)
    }
  }

  async function moBanNhapSua(muc) {
    if (dangGui) return
    setDangGui(true)
    setLoi('')
    setThongBao('')
    try {
      const chiTiet = await layChiTietDeXuat(muc.cuocHopId, token)
      if (chiTiet.trangThai !== 'NHAP') throw new Error('Đề xuất không còn ở trạng thái bản nháp.')
      setBanNhapSua(chiTiet)
    } catch (error) {
      setLoi(error.message)
    } finally {
      setDangGui(false)
    }
  }

  async function saoChepDeXuat(muc) {
    if (dangGui) return
    setDangGui(true)
    setLoi('')
    try {
      const chiTiet = await layChiTietDeXuat(muc.cuocHopId, token)
      const mau = mauDeXuatTuHoSo(chiTiet)
      setMauSaoChep(mau)
      setKhoaForm((k) => k + 1)
      setLoaiHinh(mau.loaiHinh)
      setPhamVi(mau.phamVi)
      setSoKhungGio(1)
      setPhongHopChon('')
      setTepDeXuat([])
      setBatBuoc([])
      setNamThongTin([])
      setThuKyChon(null)
      setLocPhong('')
      setLocVaiTro('')
      setLocPhongThuKy('')
      chuyenManHinh(true)
    } catch (error) {
      setLoi(error.message)
    } finally {
      setDangGui(false)
    }
  }

  const guiNhap = useGuiBanNhap({
    dangGui,
    setDangGui,
    setLoi,
    setThongBao,
    token,
    setBanNhapSua,
    xuLyDeXuat,
  })

  function luuBanNhap(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const doc = (name) => String(form.get(name) ?? '').trim() || null
    if (!doc('tieuDe')) {
      setLoi('Nhập tên cuộc họp.')
      return
    }
    const {
      cuocHopId,
      loaiHinh,
      phamViCuocHop,
      phongBanChuTriId,
      nguoiChuTriId,
      coKhachMoiBenNgoai,
      thongTinDeXuat,
    } = banNhapSua
    xuLyDeXuat(async () => {
      const ketQua = await capNhatBanNhapDeXuat(
        cuocHopId,
        {
          loaiHinh,
          phamViCuocHop,
          phongBanChuTriId,
          nguoiChuTriId,
          coKhachMoiBenNgoai: Boolean(coKhachMoiBenNgoai),
          tieuDe: doc('tieuDe'),
          mucTieu: doc('mucTieu'),
          noiDungDuKien: doc('noiDungDuKien'),
          thoiLuongDuKienPhut: Number(form.get('thoiLuongDuKienPhut')) || null,
          thongTinDeXuat: {
            ...thongTinDeXuat,
            ketQuaKyVong: doc('ketQuaKyVong'),
            yeuCauChuanBi: doc('yeuCauChuanBi'),
            khungGioDeXuat: [...new Set(form.getAll('khungGioDeXuat').filter(Boolean))],
          },
        },
        token,
      )
      setBanNhapSua(null)
      return ketQua
    })
  }

  function chonTepDeXuat(event) {
    const input = event.currentTarget
    const tepMoi = Array.from(input.files)
    input.value = ''
    setLoi('')
    if (
      tepMoi.some(
        (tep) =>
          !DINH_DANG_TAI_LIEU.test(tep.name) || tep.size === 0 || tep.size > DUNG_LUONG_TOI_DA_TEP,
      )
    ) {
      setLoi('Chọn tệp PDF, Word hoặc Excel có nội dung, tối đa 10 MB mỗi tệp.')
      return
    }
    const ds = [...tepDeXuat]
    for (const tep of tepMoi) {
      if (
        !ds.some(
          (muc) =>
            muc.name === tep.name && muc.size === tep.size && muc.lastModified === tep.lastModified,
        )
      ) {
        ds.push(tep)
      }
    }
    let tongDungLuong = 0
    for (const tep of ds) tongDungLuong += tep.size
    if (tongDungLuong >= DUNG_LUONG_TOI_DA_GOI_GUI) {
      setLoi('Tổng dung lượng các tệp phải dưới 12 MB vì yêu cầu gửi kèm thông tin đề xuất.')
      return
    }
    setTepDeXuat(ds)
  }

  function taoDeXuat(event) {
    event.preventDefault()
    const form = event.currentTarget
    const duLieu = new FormData(form)
    const guiNgay = event.nativeEvent.submitter?.value === 'gui'
    if (chuaCoPhongBan || (guiNgay && !coThuKy)) return
    const mocGio = duLieu.getAll('khungGioDeXuat').filter(Boolean)
    const gioGui = kiemTraGioGui(mocGio)
    if (guiNgay && !gioGui.hopLe) {
      setLoi('Chọn thời gian họp trong tương lai.')
      return
    }
    const doc = (ten) => duLieu.get(ten)?.trim() || null
    if (guiNgay && gioGui.guiMuon && !doc('lyDoGuiMuon')) {
      setLoi('Đề xuất dưới 72 giờ: vui lòng nhập lý do.')
      return
    }
    const thanhPhanBatBuoc = batBuoc.map((muc) => muc.giaTri).join('\n')
    const thanhPhanTuyChon = namThongTin.map((muc) => muc.giaTri).join('\n')
    if (thanhPhanBatBuoc.length > 4000 || thanhPhanTuyChon.length > 4000) {
      setLoi('Danh sách thành phần quá dài. Bỏ bớt người hoặc chọn phòng ban đại diện.')
      return
    }
    const phongDangChon = phongHop.find((muc) => String(muc.phongHopId) === phongHopChon)
    let diaDiemDeXuat = null
    if (loaiHinh === 'TRUC_TIEP') {
      if (phongDangChon) diaDiemDeXuat = tenDiaDiem(phongDangChon)
      else if (phongHopChon === 'KHAC') diaDiemDeXuat = doc('diaDiemKhac')
    }
    xuLyDeXuat(async () => {
      const ketQua = await taoDeXuatCuocHop(
        {
          lyDoGuiMuon: doc('lyDoGuiMuon'),
          tieuDe: duLieu.get('tieuDe').trim(),
          mucTieu: doc('mucTieu'),
          noiDungDuKien: doc('noiDungDuKien'),
          thoiLuongDuKienPhut: Number(duLieu.get('thoiLuongDuKienPhut')) || null,
          loaiHinh,
          thongTinDeXuat: {
            ketQuaKyVong: doc('ketQuaKyVong'),
            khungGioDeXuat: [...new Set(duLieu.getAll('khungGioDeXuat').filter(Boolean))],
            diaDiemDeXuat,
            nenTangTrucTuyen: doc('nenTangTrucTuyen'),
            lienKetTrucTuyen: doc('lienKetTrucTuyen'),
            huongDanTrucTuyen: doc('huongDanTrucTuyen'),
            thanhPhanBatBuoc: thanhPhanBatBuoc || null,
            thanhPhanTuyChon: thanhPhanTuyChon || null,
            idsBatBuoc: batBuoc.map((muc) => muc.nguoiDungId ?? null),
            idsNamThongTin: namThongTin.map((muc) => muc.nguoiDungId ?? null),
            yeuCauChuanBi: doc('yeuCauChuanBi'),
          },
          phamViCuocHop: phamVi,
          phongBanChuTriId: noiBo
            ? Number(lanhDao ? duLieu.get('phongBanChuTriId') : nguoiDung.phongBanId) || null
            : null,
          coKhachMoiBenNgoai: phamVi === 'BEN_NGOAI' || duLieu.has('coKhachMoiBenNgoai'),
          thuKyCuocHopId: thuKyChon?.nguoiDungId ?? null,
          guiNgay,
        },
        token,
        tepDeXuat,
      )
      form.reset()
      setMauSaoChep(null)
      setKhoaForm((k) => k + 1)
      setTepDeXuat([])
      setSoKhungGio(1)
      setLoaiHinh('TRUC_TIEP')
      setPhamVi('NOI_BO')
      setBatBuoc([])
      setNamThongTin([])
      setLocPhong('')
      setLocVaiTro('')
      setThuKyChon(null)
      setLocPhongThuKy('')
      setPhongHopChon('')
      setLanTao((lan) => lan + 1)
      chuyenManHinh(false)
      return ketQua
    })
  }

  return {
    luaChon,
    guiNhap,
    tenDiaDiem,
    moForm,
    banNhapSua,
    setBanNhapSua,
    mauSaoChep,
    khoaForm,
    lanTao,
    loi,
    setLoi,
    thongBao,
    dangGui,
    tepDeXuat,
    setTepDeXuat,
    loaiHinh,
    setLoaiHinh,
    soKhungGio,
    setSoKhungGio,
    phamVi,
    setPhamVi,
    chuyenManHinh,
    xuLyDeXuat,
    moBanNhapSua,
    saoChepDeXuat,
    luuBanNhap,
    chonTepDeXuat,
    taoDeXuat,
  }
}
