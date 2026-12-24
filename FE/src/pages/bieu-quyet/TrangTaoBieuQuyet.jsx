import { LOP_TRUONG_BIEU_MAU_TOI as LOP_TRUONG } from '../../components/giao-dien/quyChuanGiaoDien.js'
import BieuMauBieuQuyet from './BieuMauBieuQuyet.jsx'
import Vote from 'lucide-react/dist/esm/icons/vote.mjs'
import { NutTaoHoSo, TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_THE } from '../../components/giaoDienPhongHop.js'
import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { goiNghiQuyet } from '../../api/nghiepVuCuocHopApi.js'
import { capNhatBieuQuyet, layChiTietBieuQuyet, taoBieuQuyet } from '../../api/bieuQuyetApi.js'
import { layDanhSachDeXuat } from '../../api/cuocHopApi.js'
import { layThanhVienCuocHop } from '../../api/thanhVienCuocHopApi.js'
import { soPhutGiuaHaiMoc } from '../../utils/thoiGianCuocHop.js'
import DanhSachBieuQuyetChuTri from './DanhSachBieuQuyetChuTri.jsx'

const CAC_MOC_PHUT = [5, 10, 15, 30]
const PHUONG_AN_TRONG = [
  { id: 1, noiDung: '' },
  { id: 2, noiDung: '' },
]

export default function TaoBieuQuyet({
  nguoiDung,
  cuocHopId: cuocHopIdDuocChon,
  nghiQuyetGoc,
  phienCanMo,
}) {
  const phienDongBo = useDongBoDuLieu()
  const [cuocHop, setCuocHop] = useState(null)
  const [loiTai, setLoiTai] = useState('')
  const [moForm, setMoForm] = useState(false)
  const [mocPhut, setMocPhut] = useState('5')
  const [phutTuyChinh, setPhutTuyChinh] = useState('')
  const [banSua, setBanSua] = useState(null)
  const [phuongThuc, setPhuongThuc] = useState('TAN_THANH')
  const [phuongAnNhap, setPhuongAnNhap] = useState(PHUONG_AN_TRONG)
  const [loiLuu, setLoiLuu] = useState('')
  const [dangLuu, setDangLuu] = useState(false)
  const [ketQua, setKetQua] = useState(null)
  const [nghiQuyet, setNghiQuyet] = useState([])
  const [nghiQuyetId, setNghiQuyetId] = useState('')
  const [loiNghiQuyet, setLoiNghiQuyet] = useState('')
  const nghiQuyetDaChon =
    nghiQuyetGoc ??
    (banSua?.nghiQuyetId
      ? banSua
      : nghiQuyet.find((muc) => String(muc.nghiQuyetId) === nghiQuyetId))
  const [thanhVien, setThanhVien] = useState(null)
  const [loiThanhVien, setLoiThanhVien] = useState('')
  const [nguoiDuocBieuQuyetIds, setNguoiDuocBieuQuyetIds] = useState([])

  const { token, nguoiDungId } = nguoiDung

  const [cuocHopDangChon, setCuocHopDangChon] = useState(
    cuocHopIdDuocChon ? String(cuocHopIdDuocChon) : '',
  )
  const [lanTao, setLanTao] = useState(0)

  const cuocHopHienTai = cuocHop?.find((muc) => String(muc.cuocHopId) === cuocHopDangChon)
  useEffect(() => {
    const controller = new AbortController()

    layDanhSachDeXuat(token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return

        setCuocHop(
          duLieu.filter(
            (muc) =>
              Number(muc.nguoiChuTriId) === Number(nguoiDungId) &&
              ['DA_DUYET', 'DANG_DIEN_RA'].includes(muc.trangThai) &&
              (!cuocHopIdDuocChon || muc.cuocHopId === Number(cuocHopIdDuocChon)),
          ),
        )
      })
      .catch((loi) => {
        if (!controller.signal.aborted) setLoiTai(loi.message)
      })

    return () => controller.abort()
  }, [token, nguoiDungId, cuocHopIdDuocChon, phienDongBo])

  useEffect(() => {
    if (!cuocHopDangChon) {
      setThanhVien(null)
      setLoiThanhVien('')
      setNguoiDuocBieuQuyetIds([])
      return undefined
    }

    const controller = new AbortController()
    setThanhVien(null)
    setLoiThanhVien('')
    setNguoiDuocBieuQuyetIds([])

    layThanhVienCuocHop(Number(cuocHopDangChon), token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setThanhVien(duLieu)
          setLoiThanhVien('')
        }
      })
      .catch((loi) => {
        if (!controller.signal.aborted) setLoiThanhVien(loi.message)
      })

    return () => controller.abort()
  }, [cuocHopDangChon, token])

  useEffect(() => {
    if (!cuocHopDangChon) return undefined
    const controller = new AbortController()
    goiNghiQuyet(cuocHopDangChon, token, '', { signal: controller.signal })
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setNghiQuyet(
          duLieu.filter((muc) => muc.trangThai === 'NHAP' && muc.ngayCongBo && muc.taiLieuId),
        )
        setLoiNghiQuyet('')
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoiNghiQuyet(error.message)
      })
    return () => controller.abort()
  }, [cuocHopDangChon, token, phienDongBo, lanTao])

  async function xuLyTao(event) {
    event.preventDefault()
    if (dangLuu) return

    const form = event.currentTarget
    const duLieuForm = new FormData(form)
    const cuocHopId = Number(cuocHopDangChon)
    const tieuDe = (nghiQuyetDaChon?.tieuDe ?? duLieuForm.get('tieuDe') ?? '').trim()
    const thoiLuongPhut = Number(mocPhut === 'tuy-chinh' ? phutTuyChinh : mocPhut)
    const moNgay = event.nativeEvent.submitter?.value === 'mo'
    setLoiLuu('')
    setKetQua(null)

    if (!tieuDe) {
      setLoiLuu('Nhập tiêu đề biểu quyết.')
      return
    }
    if (!Number.isInteger(thoiLuongPhut) || thoiLuongPhut < 1 || thoiLuongPhut > 2147483647) {
      setLoiLuu('Nhập thời lượng theo số phút nguyên lớn hơn 0.')
      return
    }
    if (nguoiDuocBieuQuyetIds.length === 0) {
      setLoiLuu('Chọn ít nhất một thành viên có quyền tham gia biểu quyết.')
      return
    }

    const phuongAn =
      phuongThuc === 'TAN_THANH'
        ? undefined
        : phuongAnNhap.map(({ noiDung }) => noiDung.trim().normalize('NFC'))
    if (
      phuongAn &&
      (phuongAn.length < 2 ||
        phuongAn.length > 20 ||
        phuongAn.some((muc) => !muc || muc.length > 255) ||
        new Set(phuongAn.map((muc) => muc.toLowerCase())).size !== phuongAn.length)
    ) {
      setLoiLuu('Nhập từ 2 đến 20 phương án khác nhau, mỗi phương án tối đa 255 ký tự.')
      return
    }
    setDangLuu(true)

    try {
      const duLieu = {
        tieuDe,
        noiDung: duLieuForm.get('noiDung')?.trim() || null,
        cheDoBieuQuyet: duLieuForm.get('cheDoBieuQuyet'),
        phuongThuc,
        phuongAn,
        thoiLuongPhut,
        tyLeThamGiaToiThieu: Number(duLieuForm.get('tyLeThamGiaToiThieu')),
        moNgay,
        choPhepSuaPhieu: duLieuForm.get('choPhepSuaPhieu') === 'on',
        nguoiDuocBieuQuyetIds,
        nghiQuyetId: nghiQuyetDaChon?.nghiQuyetId,
      }
      if (banSua) {
        await capNhatBieuQuyet(cuocHopId, banSua.bieuQuyetId, duLieu, token)
        setKetQua({ bieuQuyetId: banSua.bieuQuyetId, daCapNhat: true })
      } else {
        const phanHoi = await taoBieuQuyet(cuocHopId, duLieu, token)
        setKetQua({ bieuQuyetId: phanHoi.bieuQuyetId, moNgay })
      }
      dongForm()
      setLanTao((hienTai) => hienTai + 1)
    } catch (loi) {
      setLoiLuu(loi.message)
    } finally {
      setDangLuu(false)
    }
  }

  async function moBanSua(id) {
    if (dangLuu) return
    setDangLuu(true)
    setLoiLuu('')
    try {
      const chiTiet = await layChiTietBieuQuyet(Number(cuocHopDangChon), id, token)
      if (chiTiet.trangThai !== 'NHAP') throw new Error('Phiên biểu quyết đã rời trạng thái nháp.')
      const soPhut =
        chiTiet.thoiLuongPhut ??
        Math.max(soPhutGiuaHaiMoc(chiTiet.thoiGianBatDau, chiTiet.thoiGianKetThuc) ?? 5, 1)
      setMocPhut(CAC_MOC_PHUT.includes(soPhut) ? String(soPhut) : 'tuy-chinh')
      setPhutTuyChinh(String(soPhut))
      setBanSua(chiTiet)
      setNghiQuyetId('')
      const laChonPhuongAn = ['CHON_MOT', 'CHON_NHIEU'].includes(chiTiet.phuongThuc)
      setPhuongThuc(laChonPhuongAn ? 'CHON_MOT' : 'TAN_THANH')
      setPhuongAnNhap(
        laChonPhuongAn
          ? chiTiet.luaChon.map((muc, index) => ({ id: index + 1, noiDung: muc.noiDung }))
          : PHUONG_AN_TRONG,
      )
      setNguoiDuocBieuQuyetIds(chiTiet.nguoiDuocBieuQuyetIds ?? [])
      setMoForm(true)
    } catch (error) {
      setLoiLuu(error.message)
    } finally {
      setDangLuu(false)
    }
  }

  function dongForm() {
    setMocPhut('5')
    setPhutTuyChinh('')
    setMoForm(false)
    setBanSua(null)
    setNghiQuyetId('')
    setPhuongThuc('TAN_THANH')
    setPhuongAnNhap(PHUONG_AN_TRONG)
    setNguoiDuocBieuQuyetIds([])
    setLoiLuu('')
  }

  const coTheTao = !nghiQuyetGoc || (nghiQuyetGoc.ngayCongBo && nghiQuyetGoc.trangThai === 'NHAP')
  const hienForm = moForm && Boolean(coTheTao || banSua) && Boolean(cuocHop?.length)
  return (
    <div className={hienForm ? 'em-vote-workbench' : 'space-y-5'}>
      {coTheTao && (
        <div className={LOP_THE}>
          <TieuDeHoSo
            Icon={Vote}
            thaoTac={
              <NutTaoHoSo
                disabled={hienForm || dangLuu || !cuocHop?.length}
                onClick={() => setMoForm(true)}
              >
                Tạo biểu quyết
              </NutTaoHoSo>
            }
          >
            Điều hành biểu quyết
          </TieuDeHoSo>
        </div>
      )}
      {!hienForm && loiLuu && (
        <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">
          {loiLuu}
        </p>
      )}

      {loiTai && (
        <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">
          {loiTai}
        </p>
      )}
      {!loiTai && cuocHop === null && <p role="status">Đang tải cuộc họp…</p>}
      {cuocHop?.length === 0 && (
        <p className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">
          Chưa có cuộc họp đủ điều kiện trong danh sách của bạn.
        </p>
      )}

      {hienForm && (
        <BieuMauBieuQuyet
          banSua={banSua}
          xuLyTao={xuLyTao}
          dangLuu={dangLuu}
          cuocHopIdDuocChon={cuocHopIdDuocChon}
          cuocHopDangChon={cuocHopDangChon}
          setNghiQuyetId={setNghiQuyetId}
          setNghiQuyet={setNghiQuyet}
          setPhuongAnNhap={setPhuongAnNhap}
          PHUONG_AN_TRONG={PHUONG_AN_TRONG}
          setCuocHopDangChon={setCuocHopDangChon}
          LOP_TRUONG={LOP_TRUONG}
          cuocHop={cuocHop}
          loiNghiQuyet={loiNghiQuyet}
          nghiQuyetGoc={nghiQuyetGoc}
          nghiQuyet={nghiQuyet}
          nghiQuyetId={nghiQuyetId}
          nghiQuyetDaChon={nghiQuyetDaChon}
          phuongThuc={phuongThuc}
          setPhuongThuc={setPhuongThuc}
          phuongAnNhap={phuongAnNhap}
          mocPhut={mocPhut}
          setMocPhut={setMocPhut}
          CAC_MOC_PHUT={CAC_MOC_PHUT}
          phutTuyChinh={phutTuyChinh}
          setPhutTuyChinh={setPhutTuyChinh}
          cuocHopHienTai={cuocHopHienTai}
          loiThanhVien={loiThanhVien}
          thanhVien={thanhVien}
          setNguoiDuocBieuQuyetIds={setNguoiDuocBieuQuyetIds}
          nguoiDuocBieuQuyetIds={nguoiDuocBieuQuyetIds}
          loiLuu={loiLuu}
          dongForm={dongForm}
        />
      )}

      {ketQua && (
        <p role="status" className="text-sm text-emerald-800 phong-toi:text-phong-xanh">
          {ketQua.daCapNhat ? 'Đã cập nhật' : ketQua.moNgay ? 'Đã tạo và mở' : 'Đã tạo bản nháp'}{' '}
          biểu quyết #{ketQua.bieuQuyetId}.
        </p>
      )}

      {cuocHopHienTai && (
        <DanhSachBieuQuyetChuTri
          key={cuocHopHienTai.cuocHopId}
          cuocHopId={cuocHopHienTai.cuocHopId}
          token={token}
          dangDienRa={cuocHopHienTai.trangThai === 'DANG_DIEN_RA'}
          lanTao={lanTao}
          phienCanMo={phienCanMo}
          nghiQuyetId={nghiQuyetGoc?.nghiQuyetId}
          onSua={moBanSua}
        />
      )}
    </div>
  )
}
