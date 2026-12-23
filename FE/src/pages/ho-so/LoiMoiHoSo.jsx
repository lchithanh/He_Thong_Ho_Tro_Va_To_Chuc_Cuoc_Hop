import { dauGiaoDien } from '../../utils/dauGiaoDien.js'
import DeXuatGoc from './DeXuatGoc.jsx'
import ThanhVienCuocHopThuKy from '../loi-moi/ThanhVienCuocHop.jsx'
import KhachNgoaiCuocHop from '../loi-moi/KhachNgoaiCuocHop.jsx'

export default function LoiMoiHoSo({
  phanLoiMoiRef,
  cuocHopId,
  token,
  chiXem,
  laThuKy,
  dangToChuc,
  chiTiet,
  onLapLich,
  coKhachNgoai,
  laChuTri,
}) {
  return (
    <div {...dauGiaoDien(import.meta.url)} ref={phanLoiMoiRef} tabIndex={-1} className="em-invite-grid scroll-mt-24">
      <aside><DeXuatGoc key={cuocHopId} cuocHopId={cuocHopId} token={token} chiThanhPhan /></aside>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02]">
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">Thành viên</p>
          <h2 className="mt-1 text-lg font-bold text-slate-900">{!chiXem && laThuKy && dangToChuc ? 'Mời tham dự' : 'Thành viên cuộc họp'}</h2>
        </div>
        <ThanhVienCuocHopThuKy
          cuocHopId={cuocHopId}
          thongTinCuocHop={chiTiet.thongTinThuMoi}
          token={token}
          choPhepMoi={!chiXem && laThuKy && dangToChuc}
          onLapLich={onLapLich}
          lichHopIdKeHoachDaDuyet={chiTiet.lichHopIdKeHoachDaDuyet}
        />
      </div>
      {(coKhachNgoai || chiTiet.phamViCuocHop === 'BEN_NGOAI') && (laThuKy || laChuTri) && (
        <KhachNgoaiCuocHop
          key={cuocHopId}
          thongTinCuocHop={chiTiet.thongTinThuMoi}
          cuocHopId={cuocHopId}
          token={token}
          laThuKy={!chiXem && laThuKy}
          choPhepMoi={!chiXem && laThuKy && dangToChuc && Boolean(chiTiet.thongTinThuMoi)}
          trucTuyen={chiTiet.loaiHinh === 'TRUC_TUYEN'}
        />
      )}
    </div>
  )
}
