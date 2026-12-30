import { useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import ThanhTrangThai from '../../components/giao-dien/ThanhTrangThai.jsx'
import { MUC_TONG_QUAN } from '../../components/giao-dien/thongKeTrangThai.js'
import ViecChoXuLy from './ViecChoXuLy.jsx'
import HoSoGanDay from './HoSoGanDay.jsx'
import LichSapToi from './LichSapToi.jsx'
import VanBanSauHop from './VanBanSauHop.jsx'
import BaoCaoCuocHop from './BaoCaoCuocHop.jsx'
import useHoSoTongQuan from './useHoSoTongQuan.js'
import useLichSapToi from './useLichSapToi.js'

export default function TrangTongQuan(props) {
  const phienDongBo = useDongBoDuLieu()
  const { danhSach, loi } = useHoSoTongQuan(props.token, phienDongBo)
  const coLichHop = props.cacMucXuLy?.includes('lich-hop') ?? false
  const duLieuLich = useLichSapToi(props.token, phienDongBo, coLichHop)
  return (
    <NoiDungTongQuan
      {...props}
      danhSach={danhSach}
      loi={loi}
      coLichHop={coLichHop}
      duLieuLich={duLieuLich}
    />
  )
}

// Sắp xếp các khối trên trang ở đây. Mỗi khối tự quản lý giao diện bên trong.
export function NoiDungTongQuan({
  token,
  danhSach,
  loi,
  coLichHop,
  duLieuLich,
  nguoiDung,
  coTheMoDanhSach,
  onSoanVanBan,
  onMoDanhSach,
  onXemCuocHop,
  coTheXemMoiHoSo,
  onMoDoiLich,
  duLieuViec,
  cacMucXuLy = [],
  onMoMuc,
  cuocHopDangDienRa,
}) {
  const [locTrangThai, chonTrangThai] = useState('')
  return (
    <div className="space-y-4">
      {loi && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {loi}
        </p>
      )}

      <ThanhTrangThai
        cacMuc={MUC_TONG_QUAN}
        danhSach={danhSach}
        dangChon={locTrangThai}
        onChon={chonTrangThai}
      />
      <div
        className={
          cuocHopDangDienRa || coLichHop
            ? 'em-dashboard-grid grid items-start gap-[14px]'
            : undefined
        }
      >
        <div className="min-w-0 space-y-4">
          <ViecChoXuLy token={token} onSoanVanBan={onSoanVanBan}
            duLieuViec={duLieuViec}
            cacMucXuLy={cacMucXuLy}
            onMoMuc={onMoMuc}
            onMoDoiLich={onMoDoiLich}
          />

          <HoSoGanDay
            key={locTrangThai}
            danhSach={danhSach}
            loi={loi}
            locTrangThai={locTrangThai}
            chonTrangThai={chonTrangThai}
            coTheMoDanhSach={coTheMoDanhSach}
            onMoDanhSach={onMoDanhSach}
            coTheXemMoiHoSo={coTheXemMoiHoSo}
            onXemCuocHop={onXemCuocHop}
          />
        </div>
        {(cuocHopDangDienRa || coLichHop) && (
          <div className="min-w-0 space-y-4">
            {cuocHopDangDienRa}
            {coLichHop && <LichSapToi duLieu={duLieuLich} onXemLich={() => onMoMuc('lich-hop')} />}
          </div>
        )}
      </div>

      <VanBanSauHop danhSach={danhSach} onSoanVanBan={onSoanVanBan} />
      {danhSach && !loi && (
        <BaoCaoCuocHop
          danhSach={danhSach}
          nguoiDung={nguoiDung}
          lich={duLieuLich.loi || !coLichHop ? null : duLieuLich.lich}
        />
      )}
    </div>
  )
}
