import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { dsNguoiHop, deMucKeHoach } from './soTay.js'
import { buttons } from './styles.js'

export default function ThongTinPhienHop({ hop, thanhVien, onChonChuDe }) {
  if (!hop) return <p className="text-sm text-slate-500">Chưa có thông tin cuộc họp.</p>
  const ds = dsNguoiHop(thanhVien)
  const coMat = ds.filter((m) => m.trangThaiThamDu === 'CO_MAT' && !m.thoiGianRoiCuocHop).length
  const cacMuc = deMucKeHoach(hop.noiDungDuKien)
  return (
    <div className="space-y-3 text-sm">
      <section className="border-l-4 border-teal-500 bg-slate-50 p-3 phong-toi:bg-phong-mat-noi">
        <p className="text-xs font-semibold uppercase text-teal-700 phong-toi:text-phong-xanh">
          Hồ sơ phiên họp
        </p>
        <h4 className="mt-1 break-words font-bold">{hop.tieuDe}</h4>
        <dl className="mt-3 space-y-2">
          {[
            ['Chủ trì', hop.tenChuTri],
            ['Thời gian theo lịch', hop.thoiGianBatDau && dinhDangNgayGio(hop.thoiGianBatDau)],
            ['Hình thức', { TRUC_TIEP: 'Trực tiếp', TRUC_TUYEN: 'Trực tuyến' }[hop.loaiHinh]],
            ['Địa điểm', hop.tenPhongHop],
          ].map(([nhan, v]) => (
            <div key={nhan} className="grid grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)] gap-2">
              <dt className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">{nhan}</dt>
              <dd className="wrap-anywhere font-medium">{v || 'Chưa ghi nhận'}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="border border-slate-200 p-3 phong-toi:border-phong-vien">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-semibold">Tham dự nội bộ</h4>
          <strong className="text-teal-700 phong-toi:text-phong-xanh">
            {thanhVien == null ? '—' : coMat + '/' + ds.length}
          </strong>
        </div>
        {thanhVien != null && ds.length > 0 && (
          <>
            <progress className="mt-2 h-2 w-full accent-teal-600" value={coMat} max={ds.length} />
            <p className="mt-1 text-xs text-slate-500 phong-toi:text-phong-chu-phu">
              Có mặt hiện tại / thành viên chưa từ chối hoặc hủy lời mời; không tính khách ngoài.
            </p>
          </>
        )}
        {thanhVien == null && (
          <p className="mt-1 text-xs text-slate-500">Chưa tải được danh sách.</p>
        )}
      </section>
      <section className="border border-slate-200 p-3 phong-toi:border-phong-vien">
        <h4 className="font-semibold">Mục tiêu</h4>
        <p className="mt-2 whitespace-pre-wrap wrap-anywhere">
          {hop.mucTieu || 'Chưa có mục tiêu.'}
        </p>
      </section>
      <section className="border border-slate-200 p-3 phong-toi:border-phong-vien">
        <h4 className="font-semibold">Chương trình dự kiến</h4>
        <p className="mt-2 whitespace-pre-wrap wrap-anywhere">
          {hop.noiDungDuKien || 'Chưa có nội dung dự kiến.'}
        </p>
        {cacMuc.length > 0 && onChonChuDe && (
          <div className="mt-3 space-y-2">
            <p className="text-xs text-slate-500">Chọn mục nghị trình làm chủ đề ghi chú</p>
            {cacMuc.map((t) => (
              <button
                key={t}
                type="button"
                className={buttons.secondary + ' w-full justify-start text-left wrap-anywhere'}
                onClick={() => onChonChuDe(t)}
              >
                {t}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
