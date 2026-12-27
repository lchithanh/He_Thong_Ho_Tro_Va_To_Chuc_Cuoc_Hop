import BienBanThuKy from '../bien-ban/TrangBienBan.jsx'
import KetLuanThuKy from '../ket-luan/TrangKetLuan.jsx'
import DanhSachBieuQuyetChuTri from '../bieu-quyet/DanhSachBieuQuyetChuTri.jsx'
import TaoBieuQuyet from '../bieu-quyet/TrangTaoBieuQuyet.jsx'
import VanBanCuaHoSo from '../van-ban/VanBanCuaHoSo.jsx'
import BauChonCuocHop from '../bau-chon/BauChonCuocHop.jsx'
import NghiQuyetCuocHop from '../nghi-quyet/TrangNghiQuyet.jsx'

export function QuyetDinhVaVanBan({ hoSo, cuocHopId, token, nguoiDung, chiXem }) {
  return (
    <>
      {' '}
      {hoSo.tabHienThi === 'bau-chon' && (
        <BauChonCuocHop cuocHopId={cuocHopId} token={token} chiXem={hoSo.daKetThuc} />
      )}
      {hoSo.tabHienThi === 'nghi-quyet' && (
        <NghiQuyetCuocHop
          cuocHopId={cuocHopId}
          token={token}
          duocQuanLy={!hoSo.daKetThuc && (hoSo.laChuTri || hoSo.laThuKy)}
          chuTri={hoSo.laChuTri && !hoSo.daKetThuc ? { ...nguoiDung, token } : undefined}
        />
      )}
      {hoSo.tabHienThi === 'bieu-quyet' &&
        hoSo.laChuTri &&
        (hoSo.daKetThuc ? (
          <DanhSachBieuQuyetChuTri
            cuocHopId={cuocHopId}
            token={token}
            dangDienRa={false}
            lanTao={0}
          />
        ) : (
          <TaoBieuQuyet key={cuocHopId} nguoiDung={{ ...nguoiDung, token }} cuocHopId={cuocHopId} />
        ))}
      {(chiXem || !hoSo.laThuKy) &&
        ['bien-ban', 'ket-luan'].includes(hoSo.tabHienThi) &&
        !(
          hoSo.tabHienThi === 'ket-luan' &&
          hoSo.laThuKy &&
          hoSo.daKetThuc &&
          hoSo.moSoanKetLuan
        ) && (
          <VanBanCuaHoSo
            tenThuKy={hoSo.chiTiet.tenThuKyCuocHop}
            onSoanKetLuan={
              hoSo.laThuKy && hoSo.daKetThuc && chiXem
                ? () => hoSo.setMoSoanKetLuan(true)
                : undefined
            }
            key={hoSo.tabHienThi}
            loai={hoSo.tabHienThi}
            cuocHopId={cuocHopId}
            token={token}
            tenChuTri={hoSo.chiTiet.tenNguoiChuTri}
            choPhepDieuChinh={hoSo.laChuTri && hoSo.daKetThuc}
            choPhepXuLy={hoSo.laChuTri && hoSo.daKetThuc}
            onPhatHanh={hoSo.taiLaiChiTiet}
          />
        )}
      {!chiXem && hoSo.laThuKy && hoSo.tabHienThi === 'bien-ban' && hoSo.daKetThuc && (
        <BienBanThuKy
          onPhatHanh={hoSo.taiLaiChiTiet}
          key={`bien-ban-${cuocHopId}`}
          cuocHopId={cuocHopId}
          tieuDeCuocHop={hoSo.chiTiet.tieuDe}
          tenChuTri={hoSo.chiTiet.tenNguoiChuTri}
          token={token}
        />
      )}
      {(!chiXem || hoSo.moSoanKetLuan) &&
        hoSo.laThuKy &&
        hoSo.tabHienThi === 'ket-luan' &&
        hoSo.daKetThuc && (
          <KetLuanThuKy
            key={`ket-luan-${cuocHopId}`}
            cuocHopId={cuocHopId}
            tieuDeCuocHop={hoSo.chiTiet.tieuDe}
            tenChuTri={hoSo.chiTiet.tenNguoiChuTri}
            token={token}
          />
        )}
    </>
  )
}
