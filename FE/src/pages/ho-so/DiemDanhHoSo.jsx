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
    <div data-giao-dien={import.meta.env.DEV ? 'pages/ho-so/DiemDanhHoSo.jsx' : undefined} className="space-y-4">
      <DiemDanhThuKy cuocHopId={cuocHopId} token={token} readOnly={daKetThuc || !laThuKy} />
      {(coKhachNgoai || chiTiet.phamViCuocHop === 'BEN_NGOAI') && (laThuKy || laChuTri) && (
        <KhachNgoaiCuocHop cuocHopId={cuocHopId} token={token}
          laThuKy={!daKetThuc && laThuKy && !chiXem} choPhepMoi={false} cheDoDiemDanh />
      )}
    </div>
  )
}
