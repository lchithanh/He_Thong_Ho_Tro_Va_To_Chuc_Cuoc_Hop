import NutBam from '../../components/giao-dien/NutBam.jsx'
import ThongTinDeXuat from './ThongTinDeXuat.jsx'
import NoiDungVaThoiGian from './NoiDungVaThoiGian.jsx'
import ThanhPhanDuKien from './ThanhPhanDuKien.jsx'
import TaiLieuChuanBi from './TaiLieuChuanBi.jsx'

import { useEffect, useRef, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import FileText from 'lucide-react/dist/esm/icons/file-text.mjs'
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left.mjs'

import Send from 'lucide-react/dist/esm/icons/send.mjs'

import { HopThoaiHoSo, TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'

import DanhSachDeXuatCuaToi from './DanhSachDeXuatCuaToi.jsx'
import { mauDeXuatTuHoSo, kiemTraGioGui } from '../dexuat/mauDeXuat.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'

import { LOP_KHOI, LOP_TRUONG } from '../../components/lopBieuMau.js'
import {
  capNhatBanNhapDeXuat,
  guiDeXuatCuocHop,
  layChiTietDeXuat,
  xoaBanNhapDeXuat,
  layDanhSachDeXuat,
  layDanhMucDeXuat,
  layPhongBanChuTriCoTheChon,
  layThuKyCoTheDeXuat,
  taoDeXuatCuocHop,
} from '../../api/cuocHopApi.js'

const DINH_DANG_TAI_LIEU = /\.(pdf|docx?|xlsx?)$/i
const DUNG_LUONG_TOI_DA_TEP = 10 * 1024 * 1024
const DUNG_LUONG_TOI_DA_GOI_GUI = 12 * 1024 * 1024

const LOP_NHOM =
  'space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 phong-toi:border-phong-vien phong-toi:bg-phong-mat'
const LOP_TOM_TAT =
  'rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi'
const LOP_PHU = 'text-xs text-slate-600 phong-toi:text-phong-chu-phu'
const CAP_NHAN_SU = {
  LANH_DAO: 'Lãnh đạo',
  TRUONG_PHONG: 'Trưởng phòng',
  CAN_BO: 'Cán bộ, thư ký',
  PHONG_BAN: 'Phòng ban',
}
const DS_RONG = []

function mucNhanSu(nguoi) {
  return {
    id: 'nguoi-' + nguoi.nguoiDungId,
    nguoiDungId: nguoi.nguoiDungId,
    ten: nguoi.hoTen,
    phongBanId: nguoi.phongBanId,
    tenPhongBan: nguoi.tenPhongBan,
    cap: nguoi.capNhanSu,
    moTa: [nguoi.chucVu, CAP_NHAN_SU[nguoi.capNhanSu], nguoi.tenPhongBan]
      .filter(Boolean)
      .join(' · '),
    giaTri: [nguoi.hoTen, nguoi.tenPhongBan, nguoi.chucVu].filter(Boolean).join(' · '),
  }
}

function tenDiaDiem(phong) {
  const tenVaViTri = [phong.tenPhongHop, phong.viTri].filter(Boolean).join(' · ')
  return tenVaViTri.length <= 255 ? tenVaViTri : phong.tenPhongHop
}

export default function DeXuatCuaToi({ token, nguoiDung, onXemCuocHop }) {
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [lanTai, setLanTai] = useState(0)
  const [moForm, setMoForm] = useState(false)
  const [banNhapSua, setBanNhapSua] = useState(null)
  const [banNhapGui, setBanNhapGui] = useState(null)
  const [mauSaoChep, setMauSaoChep] = useState(null)
  const [khoaForm, setKhoaForm] = useState(0)
  const [lanTao, setLanTao] = useState(0)
  const tieuDeForm = useRef(null)
  const nutTao = useRef(null)
  const daMoForm = useRef(false)
  const [loiTai, setLoiTai] = useState('')
  const [loi, setLoi] = useState('')
  const [thongBao, setThongBao] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const [tepDeXuat, setTepDeXuat] = useState([])
  const [loaiHinh, setLoaiHinh] = useState('TRUC_TIEP')
  const [soKhungGio, setSoKhungGio] = useState(1)
  const [phamVi, setPhamVi] = useState('NOI_BO')
  const [luaChonThuKy, setLuaChonThuKy] = useState(null)
  const [loiTaiThuKy, setLoiTaiThuKy] = useState('')
  const [danhMuc, setDanhMuc] = useState(null)
  const [loiDanhMuc, setLoiDanhMuc] = useState('')
  const [lanTaiDanhMuc, setLanTaiDanhMuc] = useState(0)
  const [locPhong, setLocPhong] = useState('')
  const [locVaiTro, setLocVaiTro] = useState('')
  const [batBuoc, setBatBuoc] = useState([])
  const [namThongTin, setNamThongTin] = useState([])
  const [locPhongThuKy, setLocPhongThuKy] = useState('')
  const [thuKyChon, setThuKyChon] = useState(null)
  const [phongHopChon, setPhongHopChon] = useState('')
  const [danhSachPhongBan, setDanhSachPhongBan] = useState(null)
  const [loiTaiPhongBan, setLoiTaiPhongBan] = useState('')
  const [lanTaiPhongBan, setLanTaiPhongBan] = useState(0)
  const lanhDao = nguoiDung.maVaiTro === 'LANH_DAO'
  const coThuKy = Boolean(nguoiDung.tenThuKyMacDinh)
  const noiBo = phamVi === 'NOI_BO'
  const chuaCoPhongBan = noiBo && (lanhDao ? !danhSachPhongBan?.length : !nguoiDung.phongBanId)
  const phongBanMacDinh = danhSachPhongBan?.find(
    (phong) => Number(phong.phongBanId) === Number(nguoiDung.phongBanId),
  )
  const phongBan = danhMuc?.phongBan ?? DS_RONG
  const cungPhongBan = (phongBanId) =>
    nguoiDung.phongBanId != null && String(phongBanId) === String(nguoiDung.phongBanId)
  const nhanPhongBan = (ten, phongBanId) =>
    cungPhongBan(phongBanId) ? `${ten} — Phòng ban của bạn` : ten
  const nhanSuTheoId = new Map()
  for (const nguoi of danhMuc?.nhanSu ?? DS_RONG) {
    if (!nhanSuTheoId.has(nguoi.nguoiDungId)) nhanSuTheoId.set(nguoi.nguoiDungId, mucNhanSu(nguoi))
  }
  const capCuaToi = nhanSuTheoId.get(nguoiDung.nguoiDungId)?.cap
  const thanhPhanTheoPhong = [
    ...[...nhanSuTheoId.values()].map((muc) =>
      cungPhongBan(muc.phongBanId)
        ? { ...muc, moTa: [muc.moTa, 'Phòng ban của bạn'].filter(Boolean).join(' · ') }
        : muc,
    ),
    ...phongBan.map((phong) => ({
      id: 'phong-' + phong.phongBanId,
      ten: phong.tenPhongBan,
      phongBanId: phong.phongBanId,
      cap: 'PHONG_BAN',
      moTa: cungPhongBan(phong.phongBanId) ? 'Phòng ban của bạn' : 'Phòng ban',
      giaTri: phong.tenPhongBan,
    })),
  ].filter((muc) => !locPhong || String(muc.phongBanId) === locPhong)
  const thanhPhan = thanhPhanTheoPhong.filter((muc) => !locVaiTro || muc.cap === locVaiTro)
  const dsThuKy = (luaChonThuKy ?? DS_RONG).map(mucNhanSu)
  const phongBanThuKy = [...new Set(dsThuKy.map((muc) => muc.tenPhongBan).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, 'vi'),
  )
  const phongHop = danhMuc?.phongHop ?? DS_RONG

  useEffect(() => {
    if (!moForm) return
    const controller = new AbortController()
    layDanhMucDeXuat(token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setDanhMuc(duLieu)
        setLoiDanhMuc('')
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoiDanhMuc(error.message)
      })
    return () => controller.abort()
  }, [token, moForm, lanTaiDanhMuc])

  useEffect(() => {
    const controller = new AbortController()
    layDanhSachDeXuat(token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setDanhSach(duLieu.filter((muc) => muc.nguoiDeXuatId === nguoiDung.nguoiDungId))
        setLoiTai('')
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoiTai(error.message)
      })
    return () => controller.abort()
  }, [token, nguoiDung.nguoiDungId, lanTai, phienDongBo])

  useEffect(() => {
    if (!moForm) return
    const controller = new AbortController()
    layThuKyCoTheDeXuat(token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setLuaChonThuKy(duLieu)
          setLoiTaiThuKy('')
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoiTaiThuKy(error.message)
      })
    return () => controller.abort()
  }, [token, moForm, phienDongBo])

  useEffect(() => {
    if (!lanhDao || !noiBo) return
    const controller = new AbortController()
    layPhongBanChuTriCoTheChon(token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setDanhSachPhongBan(duLieu)
        setLoiTaiPhongBan('')
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        setDanhSachPhongBan(null)
        setLoiTaiPhongBan(error.message)
      })
    return () => controller.abort()
  }, [token, lanhDao, noiBo, lanTaiPhongBan])

  useEffect(() => {
    if (moForm) {
      daMoForm.current = true
      tieuDeForm.current?.focus()
    } else if (daMoForm.current) {
      nutTao.current?.focus()
    }
  }, [moForm])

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

  async function moXacNhanGui(id) {
    if (dangGui) return
    setDangGui(true)
    setLoi('')
    setThongBao('')
    try {
      const chiTiet = await layChiTietDeXuat(id, token)
      if (chiTiet.trangThai !== 'NHAP') throw new Error('Đề xuất không còn ở trạng thái bản nháp.')
      if (!kiemTraGioGui(chiTiet.thongTinDeXuat?.khungGioDeXuat).hopLe) {
        setBanNhapSua(chiTiet)
        setLoi('Cập nhật tất cả khung giờ họp sang thời điểm trong tương lai trước khi gửi.')
        return
      }
      setBanNhapGui(chiTiet)
    } catch (error) {
      setLoi(error.message)
    } finally {
      setDangGui(false)
    }
  }

  function xacNhanGui(event) {
    event.preventDefault()
    const gio = kiemTraGioGui(banNhapGui.thongTinDeXuat?.khungGioDeXuat)
    if (!gio.hopLe) {
      setBanNhapSua(banNhapGui)
      setBanNhapGui(null)
      setLoi('Khung giờ đã qua. Vui lòng cập nhật thời gian.')
      return
    }
    const lyDo = String(new FormData(event.currentTarget).get('lyDoGuiMuon') ?? '').trim()
    if (gio.guiMuon && !lyDo) {
      setLoi('Nhập lý do gửi dưới 72 giờ.')
      return
    }
    xuLyDeXuat(async () => {
      const kq = await guiDeXuatCuocHop(banNhapGui.cuocHopId, token, lyDo || null)
      setBanNhapGui(null)
      return kq
    })
  }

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
    if (ds.reduce((tong, tep) => tong + tep.size, 0) >= DUNG_LUONG_TOI_DA_GOI_GUI) {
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
    const diaDiemDeXuat =
      loaiHinh !== 'TRUC_TIEP'
        ? null
        : phongDangChon
          ? tenDiaDiem(phongDangChon)
          : phongHopChon === 'KHAC'
            ? doc('diaDiemKhac')
            : null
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

  return (
    <div className="w-full">
      <div hidden={moForm}>
        <DanhSachDeXuatCuaToi
          key={lanTao}
          danhSach={danhSach}
          loiTai={loiTai}
          loi={loi}
          thongBao={thongBao}
          dangGui={dangGui}
          coThuKy={coThuKy}
          nutTao={nutTao}
          onTao={() => chuyenManHinh(true)}
          onTaiLai={() => setLanTai((lan) => lan + 1)}
          onXemCuocHop={onXemCuocHop}
          onSua={moBanNhapSua}
          onSaoChep={saoChepDeXuat}
          onXoa={(muc) => {
            if (window.confirm(`Xóa bản nháp “${muc.tieuDe}”?`)) {
              xuLyDeXuat(() => xoaBanNhapDeXuat(muc.cuocHopId, token))
            }
          }}
          onGui={moXacNhanGui}
        />
      </div>
      {banNhapGui && (
        <HopThoaiHoSo
          tieuDe="Gửi đề xuất cho thư ký"
          Icon={Send}
          dangLuu={dangGui}
          onDong={() => {
            setBanNhapGui(null)
            setLoi('')
          }}
        >
          <form onSubmit={xacNhanGui} className="space-y-3">
            <p className="font-semibold">{banNhapGui.tieuDe}</p>
            <p className="text-sm">
              Khung giờ đề xuất:{' '}
              {(banNhapGui.thongTinDeXuat?.khungGioDeXuat ?? [])
                .map((gio) => dinhDangNgayGio(gio))
                .join(' · ')}
            </p>
            <p className="text-sm text-slate-600">
              Thư ký sẽ tiếp nhận hồ sơ. Sau khi gửi, bạn không thể sửa như bản nháp.
            </p>
            {kiemTraGioGui(banNhapGui.thongTinDeXuat?.khungGioDeXuat).guiMuon && (
              <label className="block text-sm font-semibold">
                Lý do gửi dưới 72 giờ (bắt buộc)
                <textarea
                  name="lyDoGuiMuon"
                  className={LOP_TRUONG}
                  rows={3}
                  required
                  maxLength={1000}
                />
              </label>
            )}
            {loi && (
              <p role="alert" className="text-sm text-rose-800">
                {loi}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <NutBam
                type="button"
                kieu="phu"
                disabled={dangGui}
                onClick={() => {
                  setBanNhapSua(banNhapGui)
                  setBanNhapGui(null)
                  setLoi('')
                }}
              >
                Sửa bản nháp
              </NutBam>
              <NutBam type="submit" kieu="chinh" disabled={dangGui}>
                {dangGui ? 'Đang gửi…' : 'Xác nhận gửi'}
              </NutBam>
            </div>
          </form>
        </HopThoaiHoSo>
      )}
      {banNhapSua && (
        <HopThoaiHoSo
          tieuDe="Sửa bản nháp đề xuất"
          Icon={FileText}
          dangLuu={dangGui}
          onDong={() => {
            setBanNhapSua(null)
            setLoi('')
          }}
        >
          <form onSubmit={luuBanNhap} className="space-y-3">
            <label className="block text-sm font-semibold">
              Tên cuộc họp
              <input
                className={LOP_TRUONG}
                name="tieuDe"
                defaultValue={banNhapSua.tieuDe}
                required
                maxLength={255}
              />
            </label>
            <label className="block text-sm font-semibold">
              Mục tiêu
              <textarea
                className={LOP_TRUONG}
                name="mucTieu"
                defaultValue={banNhapSua.mucTieu ?? ''}
                rows={2}
              />
            </label>
            <label className="block text-sm font-semibold">
              Nội dung dự kiến
              <textarea
                className={LOP_TRUONG}
                name="noiDungDuKien"
                defaultValue={banNhapSua.noiDungDuKien ?? ''}
                rows={3}
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Kết quả kỳ vọng
                <textarea
                  className={LOP_TRUONG}
                  name="ketQuaKyVong"
                  defaultValue={banNhapSua.thongTinDeXuat?.ketQuaKyVong ?? ''}
                  rows={2}
                  maxLength={4000}
                />
              </label>
              <label className="block text-sm font-semibold">
                Yêu cầu chuẩn bị
                <textarea
                  className={LOP_TRUONG}
                  name="yeuCauChuanBi"
                  defaultValue={banNhapSua.thongTinDeXuat?.yeuCauChuanBi ?? ''}
                  rows={2}
                  maxLength={4000}
                />
              </label>
            </div>
            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="text-sm font-semibold">Khung giờ đề xuất (tối đa 3)</legend>
              {[0, 1, 2].map((i) => (
                <label key={i} className="block text-sm">
                  {i === 0 ? 'Phương án ưu tiên' : 'Phương án ' + (i + 1)}
                  <input
                    className={LOP_TRUONG}
                    name="khungGioDeXuat"
                    type="datetime-local"
                    step="1"
                    defaultValue={
                      banNhapSua.thongTinDeXuat?.khungGioDeXuat?.[i]?.slice(0, 19) ?? ''
                    }
                  />
                </label>
              ))}
            </fieldset>
            <p className="text-xs text-slate-600">
              Thành phần, tài liệu và thông tin tổ chức hiện tại được giữ nguyên.
            </p>
            <label className="block text-sm font-semibold">
              Thời lượng dự kiến (phút)
              <input
                className={LOP_TRUONG}
                name="thoiLuongDuKienPhut"
                type="number"
                min="1"
                step="1"
                max="2147483647"
                defaultValue={banNhapSua.thoiLuongDuKienPhut ?? ''}
              />
            </label>
            {loi && (
              <p role="alert" className="text-sm text-rose-800">
                {loi}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <NutBam
                type="button"
                kieu="phu"
                disabled={dangGui}
                onClick={() => {
                  setBanNhapSua(null)
                  setLoi('')
                }}
              >
                Đóng
              </NutBam>
              <NutBam kieu="chinh" type="submit" disabled={dangGui}>
                {dangGui ? 'Đang lưu…' : 'Lưu bản nháp'}
              </NutBam>
            </div>
          </form>
        </HopThoaiHoSo>
      )}
      <form key={khoaForm} className="em-proposal" hidden={!moForm} onSubmit={taoDeXuat}>
        <div className={LOP_KHOI}>
          <NutBam type="button" kieu="phu" disabled={dangGui} onClick={() => chuyenManHinh(false)}>
            <ArrowLeft size={16} aria-hidden="true" /> Về danh sách đề xuất
          </NutBam>
          <TieuDeHoSo Icon={FileText} cap="h1">
            <span ref={tieuDeForm} tabIndex={-1} className="text-lg">
              Tạo đề xuất cuộc họp
            </span>
          </TieuDeHoSo>
        </div>
        {mauSaoChep && (
          <p role="status" className={LOP_TOM_TAT + ' text-sm'}>
            Đã sao chép nội dung từ hồ sơ cũ. Chọn lại ngày giờ, phòng, thành phần, thư ký và tài
            liệu trước khi gửi. Hồ sơ cũ không bị thay đổi.
          </p>
        )}
        <ThongTinDeXuat
          LOP_NHOM={LOP_NHOM}
          LOP_TOM_TAT={LOP_TOM_TAT}
          nguoiDung={nguoiDung}
          LOP_PHU={LOP_PHU}
          mauSaoChep={mauSaoChep}
          phamVi={phamVi}
          setPhamVi={setPhamVi}
          loaiHinh={loaiHinh}
          setLoaiHinh={setLoaiHinh}
          noiBo={noiBo}
          lanhDao={lanhDao}
          danhSachPhongBan={danhSachPhongBan}
          phongBanMacDinh={phongBanMacDinh}
          loiTaiPhongBan={loiTaiPhongBan}
          setLoiTaiPhongBan={setLoiTaiPhongBan}
          setLanTaiPhongBan={setLanTaiPhongBan}
        />
        <NoiDungVaThoiGian
          LOP_NHOM={LOP_NHOM}
          mauSaoChep={mauSaoChep}
          soKhungGio={soKhungGio}
          setSoKhungGio={setSoKhungGio}
          loaiHinh={loaiHinh}
          phongHopChon={phongHopChon}
          setPhongHopChon={setPhongHopChon}
          phongHop={phongHop}
          tenDiaDiem={tenDiaDiem}
          LOP_PHU={LOP_PHU}
          danhMuc={danhMuc}
          loiDanhMuc={loiDanhMuc}
        />
        <ThanhPhanDuKien
          LOP_NHOM={LOP_NHOM}
          LOP_TOM_TAT={LOP_TOM_TAT}
          locPhong={locPhong}
          setLocPhong={setLocPhong}
          danhMuc={danhMuc}
          dangGui={dangGui}
          phongBan={phongBan}
          nhanPhongBan={nhanPhongBan}
          locVaiTro={locVaiTro}
          setLocVaiTro={setLocVaiTro}
          CAP_NHAN_SU={CAP_NHAN_SU}
          capCuaToi={capCuaToi}
          thanhPhanTheoPhong={thanhPhanTheoPhong}
          loiDanhMuc={loiDanhMuc}
          setLanTaiDanhMuc={setLanTaiDanhMuc}
          LOP_PHU={LOP_PHU}
          lanTao={lanTao}
          thanhPhan={thanhPhan}
          namThongTin={namThongTin}
          batBuoc={batBuoc}
          setBatBuoc={setBatBuoc}
          setNamThongTin={setNamThongTin}
          phamVi={phamVi}
          luaChonThuKy={luaChonThuKy}
          dsThuKy={dsThuKy}
          locPhongThuKy={locPhongThuKy}
          thuKyChon={thuKyChon}
          DS_RONG={DS_RONG}
          setThuKyChon={setThuKyChon}
          setLocPhongThuKy={setLocPhongThuKy}
          phongBanThuKy={phongBanThuKy}
          loiTaiThuKy={loiTaiThuKy}
        />
        <TaiLieuChuanBi
          LOP_NHOM={LOP_NHOM}
          dangGui={dangGui}
          mauSaoChep={mauSaoChep}
          chonTepDeXuat={chonTepDeXuat}
          LOP_PHU={LOP_PHU}
          tepDeXuat={tepDeXuat}
          setTepDeXuat={setTepDeXuat}
        />
        <div className="sticky bottom-2 z-10 space-y-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
          {loi && (
            <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-900">
              {loi}
            </p>
          )}
          {!coThuKy && (
            <p className="text-sm text-slate-600">
              Bạn có thể lưu nháp và gửi sau khi có thư ký nhận đề xuất.
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <NutBam type="submit" value="nhap" disabled={dangGui || chuaCoPhongBan} kieu="phu">
              Lưu nháp
            </NutBam>
            <NutBam
              type="submit"
              value="gui"
              disabled={dangGui || !coThuKy || chuaCoPhongBan}
              kieu="chinh"
            >
              <Send size={16} aria-hidden="true" /> Gửi thư ký
            </NutBam>
          </div>
          {dangGui && (
            <p role="status" className="text-right text-sm text-slate-600">
              Đang lưu đề xuất…
            </p>
          )}
        </div>
      </form>
    </div>
  )
}
