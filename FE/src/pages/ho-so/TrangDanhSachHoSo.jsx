import DanhSachRaSoat from './DanhSachRaSoat.jsx'
import DanhSachPhanHoi from './DanhSachPhanHoi.jsx'
import DanhSachChuyenCap from './DanhSachChuyenCap.jsx'
import DanhSachBanGiao from './DanhSachBanGiao.jsx'
import DanhSachHoSo from './DanhSachHoSo.jsx'
import DeXuatPhanTrang from './DeXuatPhanTrang.jsx'
import useBoLocHoSo from './useBoLocHoSo.js'

import { LocHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'
import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { khopTuKhoa } from '../../components/giaoDienPhongHop.js'
import { layDanhSachDeXuat } from '../../api/deXuatApi.js'
import { layHoSoThuKyLanhDao } from '../../api/phanCongThuKyApi.js'

import { canChinhSuaKeHoach, canChuanBiCuocHopDuocGiao } from '../thu-ky/hienThiDeXuat.js'
import ChiTietDeXuat from './TrangChiTietHoSo.jsx'

export { ChiTietDeXuat }
export { default as LichCuaHoSo } from '../lich-hop/LichCuaHoSo.jsx'

export { default as HoSoDaTrinh } from './HoSoDaTrinh.jsx'

export default function DanhSachDeXuatThuKy(props) {
  const { chiXemPhanHoi, chiXemBanGiao, chiXemRaSoat, chiXemChuyenCap } = props
  if (chiXemPhanHoi || chiXemBanGiao || chiXemRaSoat || chiXemChuyenCap) {
    return <DanhSachDeXuatThuKyCu {...props} />
  }
  return <DeXuatPhanTrang {...props} />
}

function DanhSachDeXuatThuKyCu({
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
  const boLoc = useBoLocHoSo()
  const { tuKhoa, setTuKhoa, trangThai, setTrangThai, khoangNgay, setKhoangNgay } = boLoc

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
      khopTuKhoa([muc.tieuDe, muc.maCuocHop], tuKhoa) &&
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

  return <DanhSachHoSo danhSach={danhSach} loi={loi} boLoc={boLoc} onMoHoSo={setCuocHopDangXem} />
}
