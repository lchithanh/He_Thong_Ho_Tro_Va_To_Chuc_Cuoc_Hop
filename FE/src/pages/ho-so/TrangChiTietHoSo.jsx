import { QuyetDinhVaVanBan } from './QuyetDinhVaVanBan.jsx'
import { useChiTietHoSo } from './useChiTietHoSo.js'
import { TieuDeHoSoHop } from './TieuDeHoSoHop.jsx'
import XuLyKeHoach from './XuLyKeHoach.jsx'
import ThongTinHoSo from './ThongTinHoSo.jsx'
import KeHoachHoSo from './KeHoachHoSo.jsx'
import LichSuHoSo from './LichSuHoSo.jsx'
import LoiMoiHoSo from './LoiMoiHoSo.jsx'
import DiemDanhHoSo from './DiemDanhHoSo.jsx'
import { taoUrl } from '../../layouts/dieuHuongUrl.js'
import { ChoDuLieu } from '../../components/TrangThaiCho.jsx'
import { layChiTietDeXuat } from '../../api/deXuatApi.js'
import TheoDoiTyLeThamDu from '../loi-moi/TheoDoiTyLeThamDu.jsx'
import DieuKienBatDau from './DieuKienBatDau.jsx'
import DeNghiHuyCuocHop from './DeNghiHuyCuocHop.jsx'
import NhanTrangThai from './NhanTrangThaiDeXuat.jsx'
import { layNhanTrangThaiHoSo } from '../thu-ky/hienThiDeXuat.js'
import NoiDungPhanHoi from './NoiDungPhanHoi.jsx'
import DeNghiMoLaiKeHoach from '../ke-hoach/DeNghiMoLaiKeHoach.jsx'
import ChuyenKeHoachCapTren from '../ke-hoach/ChuyenKeHoachCapTren.jsx'
import TienDoCuocHop from './TienDoCuocHop.jsx'
import TiepNhanDeXuatAction from '../ke-hoach/TiepNhanDeXuatThaoTac.jsx'

export default function ChiTietDeXuat({
  cuocHopId,
  token,
  nguoiDung,
  onQuayLai,
  onDaTiepNhan,
  onLapLich,
  onMoPhongHop,
  tabBanDau,
  onChonTab,
  chiXem = false,
}) {
  const hoSo = useChiTietHoSo({
    cuocHopId,
    token,
    nguoiDung,
    onDaTiepNhan,
    onMoPhongHop,
    tabBanDau,
    onChonTab,
    chiXem,
  })
  return (
    <div className={hoSo.laTabVanBan ? 'em-ho-so-van-ban min-w-0 space-y-2' : 'space-y-5'}>
      <button
        type="button"
        onClick={onQuayLai}
        disabled={hoSo.dangTiepNhan}
        className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 disabled:opacity-60"
      >
        <span aria-hidden="true">←</span> Quay lại danh sách
      </button>

      {hoSo.duLieu.loi && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {hoSo.duLieu.loi}
        </p>
      )}
      {hoSo.chiTiet === null ? (
        !hoSo.duLieu.loi && <ChoDuLieu>Đang tải chi tiết cuộc họp…</ChoDuLieu>
      ) : (
        <>
          <section className="em-dossier min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
            {hoSo.laTabVanBan && (
              <div className="em-ho-so-van-ban-header">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Hồ sơ sau họp</p>
                  <h1 className="break-words text-base font-bold sm:text-xl">
                    {hoSo.chiTiet.tieuDe}
                  </h1>
                </div>
                <NhanTrangThai trangThai={layNhanTrangThaiHoSo(hoSo.chiTiet)} />
                <button
                  type="button"
                  aria-expanded={hoSo.moThongTinVanBan}
                  aria-controls="thong-tin-ho-so-van-ban"
                  className="em-view-switch px-3 py-2 text-sm font-semibold"
                  onClick={() => hoSo.setMoThongTinVanBan((v) => !v)}
                >
                  {hoSo.moThongTinVanBan ? 'Thu gọn thông tin họp' : 'Thông tin và tiến độ họp'}
                </button>
              </div>
            )}
            <div
              id="thong-tin-ho-so-van-ban"
              hidden={hoSo.laTabVanBan && !hoSo.moThongTinVanBan}
              className="em-ho-so-thong-tin"
            >
              <TieuDeHoSoHop
                chiTiet={hoSo.chiTiet}
                coQuyenBatDau={hoSo.coQuyenBatDau}
                coLichXacNhan={hoSo.coLichXacNhan}
                moBuoc={hoSo.moBuoc}
                loiBatDau={hoSo.loiBatDau}
              />

              <div className="px-5 pt-4 sm:px-7">
                <TienDoCuocHop
                  chiTiet={hoSo.chiTiet}
                  onChonBuoc={hoSo.moBuoc}
                  diemDen={hoSo.diemDenBuoc}
                />
              </div>

              {hoSo.coQuyenBatDau && (
                <div className="px-5 pt-4 sm:px-7">
                  <DieuKienBatDau
                    key={`${cuocHopId}/${hoSo.lanCapNhatDieuKien}`}
                    cuocHopId={cuocHopId}
                    token={token}
                    dangBatDau={hoSo.dangBatDau}
                    onBatDau={hoSo.xuLyBatDau}
                    onMoLich={
                      !chiXem && hoSo.laThuKy
                        ? () => hoSo.moPhanXuLy('ke-hoach', hoSo.phanLichRef)
                        : undefined
                    }
                    onMoLoiMoi={
                      hoSo.hienThanhVien
                        ? () => hoSo.moPhanXuLy('loi-moi', hoSo.phanLoiMoiRef)
                        : undefined
                    }
                    onCapNhatPhanCong={
                      !chiXem && hoSo.laThuKy && !hoSo.chiTiet.choXuLyDoiLich
                        ? () => hoSo.moPhanXuLy('ke-hoach', hoSo.formKeHoachRef, true)
                        : undefined
                    }
                    onMoHuy={
                      hoSo.laThuKy || hoSo.chiTiet.duocHuyCuocHop
                        ? () => {
                            const el = document.getElementById('xu-ly-de-nghi-huy')
                            el?.scrollIntoView({ block: 'start', behavior: 'smooth' })
                            el?.focus({ preventScroll: true })
                          }
                        : undefined
                    }
                  />
                </div>
              )}

              {hoSo.dangToChuc &&
                (hoSo.laThuKy || hoSo.chiTiet.duocHuyCuocHop || hoSo.laChuTri) && (
                  <div className="px-5 pt-4 sm:px-7">
                    <DeNghiHuyCuocHop
                      key={cuocHopId}
                      cuocHopId={cuocHopId}
                      token={token}
                      duocHuy={hoSo.chiTiet.duocHuyCuocHop}
                      onDaCapNhat={hoSo.taiLaiSauXuLyHuy}
                    />
                  </div>
                )}

              {hoSo.duLieu.yeuCauDuyet?.cuocHopId === hoSo.chiTiet.cuocHopId &&
                ['CHO_TRUONG_PHONG', 'CHO_TRUONG_NHOM', 'CHO_LANH_DAO'].includes(hoSo.buocXuLy) &&
                hoSo.tabHienThi !== 'ke-hoach' && (
                  <div className="px-5 pt-4 sm:px-7">
                    <XuLyKeHoach setTabHienTai={hoSo.setTabHienTai} />
                  </div>
                )}

              {hoSo.coTheTiepNhan && (
                <div className="px-5 pt-4 sm:px-7">
                  <TiepNhanDeXuatAction onClick={hoSo.xuLyTiepNhan} disabled={hoSo.dangTiepNhan} />
                  {hoSo.loiTiepNhan && (
                    <p role="alert" className="mt-2 text-sm text-rose-800">
                      {hoSo.loiTiepNhan}
                    </p>
                  )}
                </div>
              )}

              {(hoSo.dangDienRa || hoSo.daKetThuc) && (hoSo.laChuTri || hoSo.laThuKy) && (
                <div className="px-5 pt-4 sm:px-7">
                  <TheoDoiTyLeThamDu
                    key={cuocHopId}
                    cuocHopId={cuocHopId}
                    token={token}
                    daKetThuc={hoSo.daKetThuc}
                  />
                </div>
              )}

              {hoSo.dangDienRa && (hoSo.laChuTri || hoSo.laThuKy) && (
                <div className="px-5 pt-4 sm:px-7">
                  <a
                    href={taoUrl({ loai: 'phong', id: cuocHopId })}
                    onClick={
                      onMoPhongHop
                        ? (event) => {
                            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
                              return
                            event.preventDefault()
                            onMoPhongHop(cuocHopId)
                          }
                        : undefined
                    }
                    className="inline-flex rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
                  >
                    Mở phòng họp đang diễn ra
                  </a>
                </div>
              )}

              {(hoSo.chiTiet.yeuCauChoGuiCapTrenId != null || hoSo.thongBaoChuyenCap) && (
                <div className="space-y-3 px-5 pt-4 sm:px-7">
                  {hoSo.thongBaoChuyenCap && (
                    <p
                      role="status"
                      className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"
                    >
                      {hoSo.thongBaoChuyenCap}
                    </p>
                  )}
                  {hoSo.chiTiet.yeuCauChoGuiCapTrenId != null && (
                    <ChuyenKeHoachCapTren
                      key={hoSo.chiTiet.yeuCauChoGuiCapTrenId}
                      cuocHopId={cuocHopId}
                      yeuCauId={hoSo.chiTiet.yeuCauChoGuiCapTrenId}
                      token={token}
                      onDaGui={async (ketQua) => {
                        const chiTietMoi = await layChiTietDeXuat(cuocHopId, token)
                        hoSo.setChiTiet(chiTietMoi)
                        onDaTiepNhan?.(cuocHopId, chiTietMoi)
                        hoSo.setThongBaoChuyenCap(
                          ketQua?.message || 'Đã chuyển hồ sơ lên cấp trên.',
                        )
                      }}
                    />
                  )}
                </div>
              )}

              {hoSo.chiTiet.phanHoiKeHoach && (
                <div className="space-y-3 px-5 pt-3">
                  <NoiDungPhanHoi
                    phanHoi={hoSo.chiTiet.phanHoiKeHoach}
                    onChinhSua={
                      !chiXem && hoSo.dangLapKeHoach
                        ? () => {
                            hoSo.setTabHienTai('ke-hoach')
                            requestAnimationFrame(() =>
                              hoSo.formKeHoachRef.current?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'start',
                              }),
                            )
                          }
                        : undefined
                    }
                  />
                  {hoSo.chiTiet.trangThai === 'TU_CHOI' &&
                    hoSo.chiTiet.phanHoiKeHoach.yeuCauPheDuyetId != null && (
                      <DeNghiMoLaiKeHoach
                        key={hoSo.chiTiet.phanHoiKeHoach.yeuCauPheDuyetId}
                        cuocHopId={cuocHopId}
                        yeuCauId={hoSo.chiTiet.phanHoiKeHoach.yeuCauPheDuyetId}
                        token={token}
                        chiXem={chiXem}
                        onDaXuLy={async (thongBao) => {
                          const moi = await layChiTietDeXuat(cuocHopId, token)
                          hoSo.setChiTiet(moi)
                          hoSo.setThongBaoTiepNhan(thongBao)
                          onDaTiepNhan?.(cuocHopId, moi)
                          hoSo.setTabHienTai('ke-hoach')
                        }}
                      />
                    )}
                </div>
              )}

              {hoSo.dangToChuc &&
                hoSo.hienThanhVien &&
                hoSo.laThuKy &&
                !chiXem &&
                hoSo.tabHienThi !== 'loi-moi' && (
                  <div className="px-5 pt-4 sm:px-7">
                    <button
                      type="button"
                      onClick={() => hoSo.setTabHienTai('loi-moi')}
                      className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-950 hover:bg-blue-100"
                    >
                      Quản lý lời mời và thành viên
                    </button>
                  </div>
                )}
            </div>
            <nav
              role="tablist"
              aria-label="Chi tiết cuộc họp"
              className="flex gap-1 overflow-x-auto border-b border-slate-100 px-4 pt-3 sm:px-6"
            >
              {hoSo.cacTab.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={hoSo.tabHienThi === tab.id}
                  aria-controls={`panel-${tab.id}`}
                  onClick={() => hoSo.setTabHienTai(tab.id)}
                  className={`shrink-0 border-b-2 px-3 py-3 text-sm font-semibold transition ${
                    hoSo.tabHienThi === tab.id
                      ? 'border-emerald-700 text-emerald-800'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.ten}
                </button>
              ))}
            </nav>

            <div
              role="tabpanel"
              id={`panel-${hoSo.tabHienThi}`}
              aria-labelledby={`tab-${hoSo.tabHienThi}`}
              className={hoSo.laTabVanBan ? 'min-w-0 space-y-2 p-2 sm:p-3' : 'space-y-5 p-5 sm:p-6'}
            >
              {hoSo.tabHienThi === 'thong-tin' && (
                <ThongTinHoSo
                  chiTiet={hoSo.chiTiet}
                  cuocHopId={cuocHopId}
                  token={token}
                  nguoiDung={nguoiDung}
                  onMoPhongHop={onMoPhongHop}
                  chiXem={chiXem}
                  laThuKy={hoSo.laThuKy}
                  dangDienRa={hoSo.dangDienRa}
                  moKiemTraKetThuc={hoSo.ketThuc.moKiemTraKetThuc}
                  baoCaoKetThuc={hoSo.ketThuc.baoCaoKetThuc}
                  loiKetThuc={hoSo.ketThuc.loiKetThuc}
                  dangKetThuc={hoSo.ketThuc.dangKetThuc}
                  laChuTri={hoSo.laChuTri}
                  setMoKiemTraKetThuc={hoSo.ketThuc.setMoKiemTraKetThuc}
                  setTabHienTai={hoSo.setTabHienTai}
                  setLanKiemTraKetThuc={hoSo.ketThuc.setLanKiemTraKetThuc}
                  xuLyKetThuc={hoSo.ketThuc.xuLyKetThuc}
                  coTheTiepNhan={hoSo.coTheTiepNhan}
                  loiTiepNhan={hoSo.loiTiepNhan}
                  thongBaoTiepNhan={hoSo.thongBaoTiepNhan}
                />
              )}

              {hoSo.tabHienThi === 'ke-hoach' && (
                <KeHoachHoSo
                  thongBaoTiepNhan={hoSo.thongBaoTiepNhan}
                  dangLapKeHoach={hoSo.dangLapKeHoach}
                  chiXem={chiXem}
                  choDoiLich={hoSo.choDoiLich}
                  onLapLich={onLapLich}
                  cuocHopId={cuocHopId}
                  moLichTaiHoSo={hoSo.moLichTaiHoSo}
                  setMoLichTaiHoSo={hoSo.setMoLichTaiHoSo}
                  moFormLich={hoSo.moFormLich}
                  tieuDeFormLich={hoSo.tieuDeFormLich}
                  chiTiet={hoSo.chiTiet}
                  token={token}
                  setLichMoiTao={hoSo.setLichMoiTao}
                  laThuKy={hoSo.laThuKy}
                  dangToChuc={hoSo.dangToChuc}
                  moFormCapNhatKeHoach={hoSo.moFormCapNhatKeHoach}
                  setMoFormCapNhatKeHoach={hoSo.setMoFormCapNhatKeHoach}
                  dangMoCapNhatKeHoach={hoSo.dangMoCapNhatKeHoach}
                  phanLichRef={hoSo.phanLichRef}
                  setChoDoiLich={hoSo.setChoDoiLich}
                  setChiTiet={hoSo.setChiTiet}
                  setThongBaoTiepNhan={hoSo.setThongBaoTiepNhan}
                  onDaTiepNhan={onDaTiepNhan}
                  hienFormKeHoach={hoSo.hienFormKeHoach}
                  loiLuaChon={hoSo.loiLuaChon}
                  formKeHoachRef={hoSo.formKeHoachRef}
                  luaChonKeHoach={hoSo.luaChonKeHoach}
                  setLuaChonKeHoach={hoSo.setLuaChonKeHoach}
                  lichMoiTao={hoSo.lichMoiTao}
                  buocXuLy={hoSo.buocXuLy}
                  buocThuKyLanhDao={hoSo.buocThuKyLanhDao}
                  yeuCauDuyet={hoSo.duLieu.yeuCauDuyet}
                  setYeuCauDuyet={hoSo.duLieu.setYeuCauDuyet}
                  loiHoSo={hoSo.duLieu.loiHoSo}
                  yeuCauThuKy={hoSo.duLieu.yeuCauThuKy}
                  setDangTiepNhan={hoSo.setDangTiepNhan}
                  loiTaiQuyenDuyet={hoSo.duLieu.loiTaiQuyenDuyet}
                  coTheTiepNhan={hoSo.coTheTiepNhan}
                  loiTiepNhan={hoSo.loiTiepNhan}
                />
              )}

              {hoSo.tabHienThi === 'lich-su' && <LichSuHoSo cuocHopId={cuocHopId} token={token} />}

              {hoSo.tabHienThi === 'loi-moi' && (
                <LoiMoiHoSo
                  phanLoiMoiRef={hoSo.phanLoiMoiRef}
                  cuocHopId={cuocHopId}
                  token={token}
                  chiXem={chiXem}
                  laThuKy={hoSo.laThuKy}
                  dangToChuc={hoSo.dangToChuc}
                  chiTiet={hoSo.chiTiet}
                  onLapLich={onLapLich}
                  coKhachNgoai={hoSo.coKhachNgoai}
                  laChuTri={hoSo.laChuTri}
                />
              )}

              {hoSo.tabHienThi === 'diem-danh' && (hoSo.dangDienRa || hoSo.daKetThuc) && (
                <DiemDanhHoSo
                  cuocHopId={cuocHopId}
                  token={token}
                  daKetThuc={hoSo.daKetThuc}
                  laThuKy={hoSo.laThuKy}
                  coKhachNgoai={hoSo.coKhachNgoai}
                  chiTiet={hoSo.chiTiet}
                  laChuTri={hoSo.laChuTri}
                  chiXem={chiXem}
                />
              )}

              <QuyetDinhVaVanBan
                hoSo={hoSo}
                cuocHopId={cuocHopId}
                token={token}
                nguoiDung={nguoiDung}
                chiXem={chiXem}
              />
            </div>
          </section>
        </>
      )}
    </div>
  )
}
