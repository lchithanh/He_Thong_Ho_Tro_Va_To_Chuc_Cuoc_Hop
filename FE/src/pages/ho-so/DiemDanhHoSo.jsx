import CongCuHoSo from '../sau-hop/CongCuHoSo.jsx'
import DiemDanhThuKy from '../diem-danh/TrangDiemDanh.jsx'
import KhachNgoaiCuocHop from '../loi-moi/KhachNgoaiCuocHop.jsx'

export default function DiemDanhHoSo({
  cuocHopId,
  token,
  daKetThuc,
  laThuKy,
  coKhachNgoai,
  chiTiet,
  laChuTri,
  chiXem,
}) {
  return (
    <div className="space-y-4">
      {daKetThuc && (laThuKy || laChuTri) && (
        <CongCuHoSo
          token={token}
          chiExcel
          moRong={false}
          hop={{ id: cuocHopId, tieuDe: chiTiet.tieuDe, dieuHanh: laThuKy || laChuTri }}
        />
      )}
      <DiemDanhThuKy cuocHopId={cuocHopId} token={token} readOnly={daKetThuc || !laThuKy} />
      {(coKhachNgoai || chiTiet.phamViCuocHop === 'BEN_NGOAI') && (laThuKy || laChuTri) && (
        <KhachNgoaiCuocHop
          cuocHopId={cuocHopId}
          token={token}
          laThuKy={!daKetThuc && laThuKy && !chiXem}
          choPhepMoi={false}
          cheDoDiemDanh
        />
      )}
    </div>
  )
}
