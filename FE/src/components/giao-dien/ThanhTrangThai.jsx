import { demTheoTrangThai } from './thongKeTrangThai.js'
import { TEN_TRANG_THAI } from '../../pages/thu-ky/hienThiDeXuat.js'
import './ThanhTrangThai.css'

export default function ThanhTrangThai({ cacMuc, danhSach, dangChon, onChon, thongKe }) {
  const soLuong = thongKe ?? demTheoTrangThai(danhSach ?? [])
  return (
    <section className="thanh-trang-thai" aria-label="Thống kê trạng thái cuộc họp">
      {cacMuc.map((ma) => (
        <button
          key={ma}
          type="button"
          data-ma={ma}
          aria-pressed={dangChon === ma}
          onClick={() => onChon(ma === dangChon ? '' : ma)}
        >
          <span>{ma ? TEN_TRANG_THAI[ma] : 'Tổng số hồ sơ'}</span>
          <strong>{danhSach || thongKe ? (soLuong[ma] ?? 0) : '—'}</strong>
        </button>
      ))}
    </section>
  )
}
