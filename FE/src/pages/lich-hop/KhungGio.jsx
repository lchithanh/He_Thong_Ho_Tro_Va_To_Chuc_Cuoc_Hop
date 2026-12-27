import { canhBaoPhongLich } from '../../lich-hop/lichHopHienThi.js'
import { NhanHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_CHU_PHU, LOP_NOI } from '../../components/giaoDienPhongHop.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'

function KhungGio({ nhan, lich, loaiHinh }) {
  return (
    <div className={LOP_NOI}>
      <p className="text-xs font-semibold">{nhan}</p>
      {lich ? (
        <>
          <p className="mt-1 font-semibold">
            {dinhDangNgayGio(lich.thoiGianBatDau)} – {dinhDangNgayGio(lich.thoiGianKetThuc)}
          </p>
          <p className={LOP_CHU_PHU}>
            {lich.tenPhongHop ||
              (loaiHinh === 'TRUC_TUYEN' ? 'Trực tuyến' : 'Chưa có thông tin phòng')}
          </p>
          {canhBaoPhongLich(lich) && <NhanHoSo mau="do">{canhBaoPhongLich(lich)}</NhanHoSo>}
        </>
      ) : (
        <p className={LOP_CHU_PHU}>Chưa có thông tin lịch.</p>
      )}
    </div>
  )
}

export { KhungGio }
