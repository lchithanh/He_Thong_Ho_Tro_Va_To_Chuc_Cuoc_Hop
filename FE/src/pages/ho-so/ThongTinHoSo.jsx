import BangKiemTraKetThuc from '../phong-hop/BangKiemTraKetThuc.jsx'
import { docNhap, khoaNhap } from '../../features/ghi-chu/nhapSoTay.js'
import { taoUrl } from '../../layouts/dieuHuongUrl.js'
import ThongTinCuocHop from './ThongTinCuocHop.jsx'
import TaiLieuTongQuanCuocHop from './TaiLieuTongQuanCuocHop.jsx'
import LichCuaHoSo from '../lich-hop/LichCuaHoSo.jsx'
import { LOP_NUT_PHU } from '../../components/giaoDienPhongHop.js'

export default function ThongTinHoSo({
  chiTiet,
  cuocHopId,
  token,
  nguoiDung,
  onMoPhongHop,
  chiXem,
  laThuKy,
  dangDienRa,
  moKiemTraKetThuc,
  baoCaoKetThuc,
  loiKetThuc,
  dangKetThuc,
  laChuTri,
  setMoKiemTraKetThuc,
  setTabHienTai,
  setLanKiemTraKetThuc,
  xuLyKetThuc,
  coTheTiepNhan,
  loiTiepNhan,
  thongBaoTiepNhan,
}) {
  return (
    <>
      <ThongTinCuocHop chiTiet={chiTiet} />
      {chiTiet.trangThai !== 'NHAP' && (
        <LichCuaHoSo
          cuocHopId={cuocHopId}
          token={token}
          loaiHinh={chiTiet.loaiHinh}
          lichHopIdKeHoachDaDuyet={chiTiet.lichHopIdKeHoachDaDuyet}
        />
      )}

      <TaiLieuTongQuanCuocHop
        key={'de-xuat/' + cuocHopId}
        cuocHopId={cuocHopId}
        token={token}
        loai="de-xuat"
        choPhepTaiLen={
          chiTiet.trangThai === 'NHAP' && nguoiDung.nguoiDungId === chiTiet.nguoiDeXuatId
        }
      />
      {chiTiet.daHoanTatHoSo && (
        <p className="text-sm font-semibold text-emerald-800">Đã hoàn tất hồ sơ.</p>
      )}

      {!onMoPhongHop &&
        !chiXem &&
        laThuKy &&
        dangDienRa &&
        (moKiemTraKetThuc ? (
          <BangKiemTraKetThuc
            baoCao={baoCaoKetThuc}
            loi={loiKetThuc}
            dangXuLy={dangKetThuc}
            ghiChuChuaLuu={!!docNhap(khoaNhap(nguoiDung?.nguoiDungId, cuocHopId))}
            laChuTri={laChuTri}
            onMoPhien={(p) => {
              setMoKiemTraKetThuc(false)
              setTabHienTai(p.loai === 'bieu-quyet' ? 'bieu-quyet' : 'bau-chon')
            }}
            onMoSoThuKy={() => {
              window.location.hash = taoUrl({ loai: 'phong', id: cuocHopId, tab: 'ghi-chu' })
            }}
            onTaiLai={() => setLanKiemTraKetThuc((n) => n + 1)}
            onDong={() => setMoKiemTraKetThuc(false)}
            onXacNhan={xuLyKetThuc}
          />
        ) : (
          <button type="button" className={LOP_NUT_PHU} onClick={() => setMoKiemTraKetThuc(true)}>
            Kết thúc cuộc họp
          </button>
        ))}

      {!coTheTiepNhan && loiTiepNhan && (
        <p role="alert" className="text-sm text-red-800">
          {loiTiepNhan}
        </p>
      )}
      {chiTiet.trangThai !== 'TU_CHOI' && thongBaoTiepNhan && (
        <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
          {thongBaoTiepNhan}
        </p>
      )}
    </>
  )
}
