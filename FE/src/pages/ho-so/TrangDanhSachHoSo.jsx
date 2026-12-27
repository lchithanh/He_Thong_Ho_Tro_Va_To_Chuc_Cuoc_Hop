import DanhSachRaSoat from './DanhSachRaSoat.jsx'
import DanhSachPhanHoi from './DanhSachPhanHoi.jsx'
import DanhSachChuyenCap from './DanhSachChuyenCap.jsx'
import DanhSachBanGiao from './DanhSachBanGiao.jsx'
import BangDeXuatDuocGiao from './BangDeXuatDuocGiao.jsx'

import { LocHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'
import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import CheckCircle2 from 'lucide-react/dist/esm/icons/check-circle-2.mjs'
import CircleDot from 'lucide-react/dist/esm/icons/circle-dot.mjs'
import { khopTuKhoa } from '../../components/giaoDienPhongHop.js'
import Clock3 from 'lucide-react/dist/esm/icons/clock-3.mjs'
import FileClock from 'lucide-react/dist/esm/icons/file-clock.mjs'
import Inbox from 'lucide-react/dist/esm/icons/inbox.mjs'
import { layDanhSachDeXuat } from '../../api/deXuatApi.js'
import { layHoSoThuKyLanhDao } from '../../api/phanCongThuKyApi.js'
import { layTrangThaiHienThiCuocHop } from '../../api/dieuHanhApi.js'

import {
  canChinhSuaKeHoach,
  canChuanBiCuocHopDuocGiao,
  khopTrangThaiHoSo,
} from '../thu-ky/hienThiDeXuat.js'
import ChiTietDeXuat from './TrangChiTietHoSo.jsx'

export { ChiTietDeXuat }
export { default as LichCuaHoSo } from '../lich-hop/LichCuaHoSo.jsx'

export { default as HoSoDaTrinh } from './HoSoDaTrinh.jsx'

export default function DanhSachDeXuatThuKy({
  token,
  nguoiDung,
  onLapLich,
  onMoPhongHop,
  onMoHoSo,
  tuViecChoXuLy,
  chiXemPhanHoi = false,
  chiXemBanGiao = false,
  chiXemRaSoat = false,
  chiXemChuyenCap = false,
}) {
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [loi, setLoi] = useState('')
  const [lanTai, setLanTai] = useState(0)
  const [cuocHopDangXem, setCuocHopNoiBo] = useState(null)
  const setCuocHopDangXem = (id) => (id != null && onMoHoSo ? onMoHoSo(id) : setCuocHopNoiBo(id))
  const [tuKhoa, setTuKhoa] = useState('')
  const [phamVi, setPhamVi] = useState('')
  const [trangThai, setTrangThai] = useState('')
  const [khoangNgay, setKhoangNgay] = useState({})

  useEffect(() => {
    if (!token) return

    const controller = new AbortController()

    async function taiDanhSach() {
      try {
        const taiDuLieu = chiXemRaSoat ? layHoSoThuKyLanhDao : layDanhSachDeXuat
        const duLieu = await taiDuLieu(token, controller.signal)
        if (!controller.signal.aborted) {
          setDanhSach(duLieu)
          setLoi('')
        }
      } catch (loiTaiDanhSach) {
        if (controller.signal.aborted) return

        setLoi(
          loiTaiDanhSach.status === 403
            ? 'Tài khoản không có quyền xem danh sách đề xuất.'
            : 'Không tải được danh sách đề xuất. Hãy tải lại trang để thử lại.',
        )
      }
    }

    taiDanhSach()
    return () => controller.abort()
  }, [token, lanTai, chiXemRaSoat, phienDongBo])

  if (cuocHopDangXem !== null) {
    return (
      <ChiTietDeXuat
        cuocHopId={cuocHopDangXem}
        token={token}
        nguoiDung={nguoiDung}
        onLapLich={onLapLich}
        onMoPhongHop={onMoPhongHop}
        tabBanDau={chiXemRaSoat || chiXemChuyenCap || chiXemPhanHoi ? 'ke-hoach' : 'thong-tin'}
        onQuayLai={() => {
          setCuocHopDangXem(null)
          setLanTai((lan) => lan + 1)
        }}
        onDaTiepNhan={(cuocHopId, thayDoi) => {
          setDanhSach((danhSachHienTai) =>
            danhSachHienTai.map((deXuat) =>
              deXuat.cuocHopId === cuocHopId ? { ...deXuat, ...thayDoi } : deXuat,
            ),
          )
        }}
      />
    )
  }

  function locHoSo(muc, ngay, maTrangThai) {
    return (
      khopTuKhoa([muc.tieuDe, muc.maCuocHop].filter(Boolean).join(' '), tuKhoa) &&
      khopKhoangNgay(ngay, khoangNgay) &&
      (!trangThai || maTrangThai === trangThai)
    )
  }

  function boLocHoSo(tenNgay, cacMuc = []) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <LocHoSo
          tuKhoa={tuKhoa}
          onTuKhoa={setTuKhoa}
          nhanTim="Tìm theo tên cuộc họp"
          boLoc={trangThai}
          onBoLoc={setTrangThai}
          cacMuc={cacMuc}
          khoangNgay={khoangNgay}
          onKhoangNgay={setKhoangNgay}
          tenKhoangNgay={tenNgay}
        />
      </div>
    )
  }

  if (chiXemRaSoat) {
    const daLoc = danhSach?.filter((muc) => locHoSo(muc, muc.thoiGianTrinh))
    return (
      <DanhSachRaSoat
        loi={loi}
        danhSach={danhSach}
        boLocHoSo={boLocHoSo}
        daLoc={daLoc}
        setCuocHopDangXem={setCuocHopDangXem}
      />
    )
  }

  if (chiXemPhanHoi) {
    const phanHoi = danhSach
      ?.filter((muc) => (tuViecChoXuLy ? canChinhSuaKeHoach(muc) : Boolean(muc.phanHoiKeHoach)))
      .sort((a, b) =>
        (b.phanHoiKeHoach.thoiGian ?? '').localeCompare(a.phanHoiKeHoach.thoiGian ?? ''),
      )
    return (
      <DanhSachPhanHoi
        tuViecChoXuLy={tuViecChoXuLy}
        setLanTai={setLanTai}
        loi={loi}
        phanHoi={phanHoi}
        boLocHoSo={boLocHoSo}
        locHoSo={locHoSo}
        setCuocHopDangXem={setCuocHopDangXem}
      />
    )
  }

  if (chiXemChuyenCap) {
    const choChuyenCap = danhSach?.filter((muc) => muc.yeuCauChoGuiCapTrenId != null)
    return (
      <DanhSachChuyenCap
        loi={loi}
        choChuyenCap={choChuyenCap}
        boLocHoSo={boLocHoSo}
        locHoSo={locHoSo}
        setCuocHopDangXem={setCuocHopDangXem}
      />
    )
  }

  if (chiXemBanGiao) {
    const daGiao = danhSach?.filter((muc) =>
      tuViecChoXuLy ? canChuanBiCuocHopDuocGiao(muc) : muc.yeuCauBanGiaoId != null,
    )
    return (
      <DanhSachBanGiao
        tuViecChoXuLy={tuViecChoXuLy}
        loi={loi}
        daGiao={daGiao}
        boLocHoSo={boLocHoSo}
        tuKhoa={tuKhoa}
        trangThai={trangThai}
        khoangNgay={khoangNgay}
        locHoSo={locHoSo}
        setCuocHopDangXem={setCuocHopDangXem}
      />
    )
  }

  const timKiem = tuKhoa.trim().toLocaleLowerCase('vi')
  const danhSachHienThi = danhSach?.filter((deXuat) => {
    if (!khopKhoangNgay(deXuat.ngayTao, khoangNgay)) return false
    const thongTin = `${deXuat.tieuDe ?? ''} ${deXuat.maCuocHop || deXuat.cuocHopId}`
    return (
      (!phamVi || deXuat.phamViCuocHop === phamVi) &&
      khopTrangThaiHoSo(deXuat, trangThai) &&
      thongTin.toLocaleLowerCase('vi').includes(timKiem)
    )
  })

  return (
    <div className="space-y-5">
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800">
              Quản lý hồ sơ
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Đề xuất cuộc họp
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Theo dõi tiến độ xử lý từ lúc tiếp nhận đến khi kết thúc.
            </p>
          </div>
          {danhSach && (
            <span className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200">
              {danhSachHienThi.length} / {danhSach.length} hồ sơ
            </span>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          {[
            {
              ten: 'Chờ tiếp nhận',
              ma: 'CHO_TIEP_NHAN',
              BieuTuong: Inbox,
              mau: 'bg-amber-50 text-amber-700',
            },
            {
              ten: 'Đang chuẩn bị',
              ma: 'DANG_CHUAN_BI',
              BieuTuong: FileClock,
              mau: 'bg-sky-50 text-sky-700',
            },
            {
              ten: 'Chờ duyệt',
              ma: 'CHO_DUYET',
              BieuTuong: Clock3,
              mau: 'bg-violet-50 text-violet-700',
            },
            {
              ten: 'Đã duyệt',
              ma: 'DA_DUYET',
              BieuTuong: CheckCircle2,
              mau: 'bg-emerald-50 text-emerald-700',
            },
            {
              ten: 'Đang diễn ra',
              ma: 'DANG_DIEN_RA',
              BieuTuong: CircleDot,
              mau: 'bg-rose-50 text-rose-700',
            },
            {
              ten: 'Đã kết thúc',
              ma: 'DA_KET_THUC',
              BieuTuong: CalendarDays,
              mau: 'bg-slate-100 text-slate-600',
            },
          ].map(({ ten, ma, BieuTuong, mau }) => (
            <button
              key={ma}
              type="button"
              onClick={() => setTrangThai((hienTai) => (hienTai === ma ? '' : ma))}
              aria-pressed={trangThai === ma}
              className={`rounded-2xl border p-4 text-left shadow-sm shadow-slate-900/[0.02] transition hover:-translate-y-0.5 hover:shadow-md ${
                trangThai === ma
                  ? 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-100'
                  : 'border-slate-200/80 bg-white'
              }`}
            >
              <span className={`grid size-9 place-items-center rounded-xl ${mau}`}>
                <BieuTuong size={18} />
              </span>
              <span className="mt-3 block text-2xl font-bold tabular-nums text-slate-900">
                {danhSach
                  ? danhSach.filter((deXuat) => layTrangThaiHienThiCuocHop(deXuat) === ma).length
                  : '—'}
              </span>
              <span className="mt-1 block text-xs font-semibold text-slate-600">{ten}</span>
            </button>
          ))}
        </div>
      </section>

      <BangDeXuatDuocGiao
        danhSach={danhSach}
        tuKhoa={tuKhoa}
        setTuKhoa={setTuKhoa}
        phamVi={phamVi}
        setPhamVi={setPhamVi}
        trangThai={trangThai}
        setTrangThai={setTrangThai}
        khoangNgay={khoangNgay}
        setKhoangNgay={setKhoangNgay}
        loi={loi}
        danhSachHienThi={danhSachHienThi}
        timKiem={timKiem}
        setCuocHopDangXem={setCuocHopDangXem}
      />
    </div>
  )
}
