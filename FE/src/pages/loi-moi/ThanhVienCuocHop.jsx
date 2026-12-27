import { TEN_TRANG_THAI_MOI, TEN_VAI_TRO } from './hienThiThanhVien.js'
import { LOAI_THAM_DU } from './hienThiThanhVien.js'
import { NhanLoai } from './NhanLoai.jsx'
import { useTaiThanhVien } from './useTaiThanhVien.js'
import { useGuiLaiLoiMoi } from './useGuiLaiLoiMoi.js'
import { DanhSachThanhVien } from './DanhSachThanhVien.jsx'
import BieuMauMoiThanhVien from './BieuMauMoiThanhVien.jsx'
import BieuMauGuiLaiLoiMoi from './BieuMauGuiLaiLoiMoi.jsx'
import BoLocThanhPhan from './BoLocThanhPhan.jsx'
import { khopTuKhoa } from '../../components/giaoDienPhongHop.js'
import { useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import Users from 'lucide-react/dist/esm/icons/users.mjs'
import {
  moiDanhSachThanhVienCuocHop,
  phanLoaiLoiMoiCu,
  thuHoiLoiMoiNoiBo,
} from '../../api/thanhVienCuocHopApi.js'
import { themTepVaoThuMoi } from '../thu-ky/taoGiayMoi.js'

const TRUONG_LOC_NOI_BO = [
  ['tenPhongBan', 'Phòng ban'],
  ['chucVu', 'Chức vụ'],
]

const TRUONG_LOC_THANH_VIEN = [
  ...TRUONG_LOC_NOI_BO,
  ['vaiTroTaiCuocHop', 'Vai trò cuộc họp', TEN_VAI_TRO],
  ['loaiThamDu', 'Loại tham dự', LOAI_THAM_DU],
  ['trangThaiMoi', 'Trạng thái lời mời', TEN_TRANG_THAI_MOI],
]

export default function ThanhVienCuocHopThuKy({
  cuocHopId,
  token,
  choPhepMoi = true,
  onLapLich,
  lichHopIdKeHoachDaDuyet,
  thongTinCuocHop,
}) {
  const phienDongBo = useDongBoDuLieu()

  const [nguoiChonIds, setNguoiChonIds] = useState([])
  const [phanLoaiMoi, setPhanLoaiMoi] = useState({})

  const [locLoaiMoi, setLocLoaiMoi] = useState('')
  const [dangPhanLoai, setDangPhanLoai] = useState(null)
  const [tuKhoa, setTuKhoa] = useState('')
  const [locNguoiMoi, setLocNguoiMoi] = useState({})
  const [locThanhVien, setLocThanhVien] = useState({})
  const [xacNhanMoi, setXacNhanMoi] = useState(false)
  const [dangMoi, setDangMoi] = useState(false)
  const [nguoiGuiLai, setNguoiGuiLai] = useState(null)

  const [dangThuHoi, setDangThuHoi] = useState(null)

  const [loiMoi, setLoiMoi] = useState('')
  const [thongBao, setThongBao] = useState('')

  const {
    danhSach,
    setDanhSach,
    setLanTai,
    phanHoiDoiLich,
    loiTai,
    nguoiCoTheMoi,
    coLichDaXacNhan,
    lichKeHoachDaDuyet,
    lichKeHoachQuaHan,
    loiNguoiCoTheMoi,
  } = useTaiThanhVien({
    cuocHopId,
    token,
    choPhepMoi,
    thongTinCuocHop,
    lichHopIdKeHoachDaDuyet,
    phienDongBo,
  })

  const phanHoiTheoNguoi = phanHoiDoiLich?.cuocHopId === cuocHopId ? phanHoiDoiLich.theoNguoi : null
  const nguoiChon = (nguoiCoTheMoi ?? []).filter((nguoi) =>
    nguoiChonIds.includes(nguoi.nguoiDungId),
  )
  const ketQuaTim = nguoiCoTheMoi?.filter(
    (nguoi) =>
      khopTuKhoa(
        [nguoi.hoTen, nguoi.chucVu, nguoi.tenPhongBan].filter(Boolean).join(' '),
        tuKhoa,
      ) &&
      (!locLoaiMoi || (nguoi.loaiThamDuDeXuat ?? 'BO_SUNG') === locLoaiMoi) &&
      Object.entries(locNguoiMoi).every(([khoa, giaTri]) => !giaTri || nguoi[khoa] === giaTri),
  )
  const thanhVienHienThi = danhSach?.filter((nguoi) =>
    Object.entries(locThanhVien).every(([khoa, giaTri]) => !giaTri || nguoi[khoa] === giaTri),
  )

  const loaiCuaNguoi = (nguoi) =>
    nguoi.loaiThamDuDeXuat ?? phanLoaiMoi[nguoi.nguoiDungId] ?? 'NAM_THONG_TIN'
  const tongMoi = danhSach?.filter((muc) => muc.vaiTroTaiCuocHop === 'THAM_DU') ?? []
  const soBatBuocVang = tongMoi.filter(
    (muc) => muc.loaiThamDu === 'BAT_BUOC' && ['TU_CHOI', 'DA_HUY'].includes(muc.trangThaiMoi),
  ).length

  async function phanLoaiCu(thanhVien, loai) {
    if (!loai || dangPhanLoai != null) return
    setDangPhanLoai(thanhVien.nguoiDungId)
    setLoiMoi('')
    setThongBao('')
    try {
      await phanLoaiLoiMoiCu(
        cuocHopId,
        thanhVien.nguoiDungId,
        loai,
        thanhVien.phienBanLoiMoi,
        token,
      )
      setThongBao(`Đã cập nhật loại tham dự của ${thanhVien.hoTen}.`)
      setLanTai((lan) => lan + 1)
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
      setDanhSach((ds) =>
        ds?.map((muc) =>
          muc.nguoiDungId === thanhVien.nguoiDungId ? { ...muc, trangThaiMoi: 'DA_HUY' } : muc,
        ),
      )
      setNguoiGuiLai((muc) => (muc?.nguoiDungId === thanhVien.nguoiDungId ? null : muc))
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
    setNguoiChonIds((hienTai) => (daChon ? [...hienTai, id] : hienTai.filter((muc) => muc !== id)))
  }

  const { giayMoiCho, guiLaiLoiMoi, loaiMoiLai, setLoaiMoiLai, dangGuiLai } = useGuiLaiLoiMoi({
    thongTinCuocHop,
    nguoiGuiLai,
    choPhepMoi,
    coLichDaXacNhan,
    setLoiMoi,
    setThongBao,
    cuocHopId,
    token,
    setLanTai,
    setNguoiGuiLai,
  })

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
      await moiDanhSachThanhVienCuocHop(
        cuocHopId,
        nguoiChon.map((nguoi) => nguoi.nguoiDungId),
        email,
        token,
        Object.fromEntries(nguoiChon.map((nguoi) => [nguoi.nguoiDungId, loaiCuaNguoi(nguoi)])),
      )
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
        <p role="status" className="text-sm text-slate-600">
          Đang kiểm tra lịch họp…
        </p>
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
        <BieuMauMoiThanhVien
          xuLyMoi={xuLyMoi}
          tuKhoa={tuKhoa}
          setTuKhoa={setTuKhoa}
          dangMoi={dangMoi}
          locLoaiMoi={locLoaiMoi}
          setLocLoaiMoi={setLocLoaiMoi}
          nguoiCoTheMoi={nguoiCoTheMoi}
          setNguoiChonIds={setNguoiChonIds}
          setXacNhanMoi={setXacNhanMoi}
          nguoiChon={nguoiChon}
          TRUONG_LOC_NOI_BO={TRUONG_LOC_NOI_BO}
          locNguoiMoi={locNguoiMoi}
          setLocNguoiMoi={setLocNguoiMoi}
          ketQuaTim={ketQuaTim}
          nguoiChonIds={nguoiChonIds}
          chonNguoi={chonNguoi}
          NhanLoai={NhanLoai}
          loaiCuaNguoi={loaiCuaNguoi}
          setPhanLoaiMoi={setPhanLoaiMoi}
          xacNhanMoi={xacNhanMoi}
          thongTinCuocHop={thongTinCuocHop}
          giayMoiCho={giayMoiCho}
        />
      )}

      {choPhepMoi && loiNguoiCoTheMoi && (
        <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-xs leading-5 text-red-800">
          {loiNguoiCoTheMoi}
        </p>
      )}
      {loiMoi && (
        <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-xs leading-5 text-red-800">
          {loiMoi}
        </p>
      )}
      {loiTai && (
        <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-xs leading-5 text-red-800">
          {loiTai}
        </p>
      )}
      {thongBao && (
        <p
          role="status"
          className="rounded-lg bg-emerald-50 p-2.5 text-xs leading-5 text-emerald-800"
        >
          {thongBao}
        </p>
      )}

      <div className="border-t border-slate-100 pt-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900">Danh sách thành viên và lời mời</h3>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
            <Users size={13} />
            {danhSach?.length ?? '—'}
          </span>
        </div>

        {danhSach && (
          <div className="grid grid-cols-2 gap-2 mb-3 sm:grid-cols-4">
            {[
              ['Chờ phản hồi', 'CHO_PHAN_HOI'],
              ['Đã xác nhận', 'DA_XAC_NHAN'],
              ['Từ chối / xin vắng', 'TU_CHOI'],
              ['Đã thu hồi', 'DA_HUY'],
            ].map(([ten, ma]) => (
              <button
                key={ma}
                type="button"
                aria-pressed={locThanhVien.trangThaiMoi === ma}
                className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-left text-xs phong-toi:bg-phong-mat-noi"
                onClick={() =>
                  setLocThanhVien((ds) => ({
                    ...ds,
                    trangThaiMoi: ds.trangThaiMoi === ma ? '' : ma,
                  }))
                }
              >
                <span className="block text-lg font-bold tabular-nums">
                  {tongMoi.filter((muc) => muc.trangThaiMoi === ma).length}
                </span>
                {ten}
              </button>
            ))}
          </div>
        )}
        {soBatBuocVang > 0 && (
          <div role="status" className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            <strong>{soBatBuocVang} người bắt buộc đã từ chối, xin vắng hoặc bị thu hồi.</strong>{' '}
            Kiểm tra lý do và xử lý trước khi tổ chức họp.
          </div>
        )}
        {!loiTai && danhSach === null && (
          <p role="status" className="text-sm text-slate-500">
            Đang tải thành viên…
          </p>
        )}
        {danhSach?.length === 0 && (
          <p className="text-sm text-slate-500">Chưa có thành viên được mời.</p>
        )}
        {nguoiGuiLai && choPhepMoi && coLichDaXacNhan && (
          <BieuMauGuiLaiLoiMoi
            guiLaiLoiMoi={guiLaiLoiMoi}
            nguoiGuiLai={nguoiGuiLai}
            loaiMoiLai={loaiMoiLai}
            setLoaiMoiLai={setLoaiMoiLai}
            NhanLoai={NhanLoai}
            thongTinCuocHop={thongTinCuocHop}
            dangGuiLai={dangGuiLai}
            giayMoiCho={giayMoiCho}
            setNguoiGuiLai={setNguoiGuiLai}
          />
        )}
        {danhSach?.length > 0 && (
          <>
            <BoLocThanhPhan
              danhSach={danhSach}
              cacTruong={TRUONG_LOC_THANH_VIEN}
              giaTri={locThanhVien}
              onDoi={setLocThanhVien}
              soKetQua={thanhVienHienThi.length}
            />
            {!thanhVienHienThi.length && <p className="text-sm">Không có thành viên phù hợp.</p>}
            <DanhSachThanhVien
              thanhVienHienThi={thanhVienHienThi}
              phanHoiTheoNguoi={phanHoiTheoNguoi}
              choPhepMoi={choPhepMoi}
              coLichDaXacNhan={coLichDaXacNhan}
              dangPhanLoai={dangPhanLoai}
              dangGuiLai={dangGuiLai}
              dangThuHoi={dangThuHoi}
              phanLoaiCu={phanLoaiCu}
              dangMoi={dangMoi}
              setNguoiGuiLai={setNguoiGuiLai}
              setLoaiMoiLai={setLoaiMoiLai}
              thuHoi={thuHoi}
            />
          </>
        )}
      </div>
    </section>
  )
}
