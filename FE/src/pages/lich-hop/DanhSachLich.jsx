import { TEN_TRANG_THAI, dinhDangThoiGian } from './hienThiLichHoSo.js'
import { canhBaoPhongLich } from '../../lich-hop/lichHopHienThi.js'
import { NhanHoSo } from '../../components/GiaoDienPhongHop.jsx'

function DanhSachLich({ lich, loaiHinh, onTrinhLai, dangTrinh, thoiDiemTai }) {
  return (
    <ul className="divide-y divide-slate-100">
      {lich.map((muc) => (
        <li key={muc.lichHopId} className="space-y-1.5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <strong>
              {muc.laLichDoi && muc.trangThai === 'DE_XUAT'
                ? 'Chờ xác nhận dời lịch'
                : TEN_TRANG_THAI[muc.trangThai] || muc.trangThai}
            </strong>
            {canhBaoPhongLich(muc) && <NhanHoSo mau="do">{canhBaoPhongLich(muc)}</NhanHoSo>}
            {onTrinhLai &&
              !muc.laLichDoi &&
              muc.trangThai === 'DE_XUAT' &&
              Date.parse(muc.thoiGianBatDau) > thoiDiemTai && (
                <button
                  type="button"
                  disabled={dangTrinh != null}
                  className="rounded-lg bg-emerald-800 px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
                  onClick={() => onTrinhLai(muc.lichHopId)}
                >
                  {dangTrinh === muc.lichHopId ? 'Đang trình…' : 'Trình duyệt lại lịch'}
                </button>
              )}
          </div>
          <dl className="grid gap-x-3 gap-y-1.5 sm:grid-cols-2">
            {[
              ['Bắt đầu', dinhDangThoiGian(muc.thoiGianBatDau)],
              ['Kết thúc', dinhDangThoiGian(muc.thoiGianKetThuc)],
              [
                'Địa điểm',
                muc.tenPhongHop ||
                  (loaiHinh === 'TRUC_TUYEN' ? 'Trực tuyến' : 'Chưa có thông tin phòng'),
              ],
              ['Người đề xuất lịch', muc.tenNguoiDeXuat],
              ['Người xác nhận lịch', muc.tenNguoiXacNhan],
              ['Thời điểm xác nhận', muc.thoiGianXacNhan && dinhDangThoiGian(muc.thoiGianXacNhan)],
              ['Lý do thay đổi', muc.lyDoThayDoi],
            ]
              .filter(([, giaTri]) => giaTri)
              .map(([nhan, giaTri]) => (
                <div key={nhan} className="min-w-0">
                  <dt className="text-xs text-slate-500">{nhan}</dt>
                  <dd className="whitespace-pre-wrap break-words">{giaTri}</dd>
                </div>
              ))}
          </dl>
        </li>
      ))}
    </ul>
  )
}

export { DanhSachLich }
