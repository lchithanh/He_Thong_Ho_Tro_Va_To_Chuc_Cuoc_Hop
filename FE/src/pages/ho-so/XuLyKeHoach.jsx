import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import { TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_NUT_CHINH } from '../../components/giaoDienPhongHop.js'

export default function XuLyKeHoach({
  setTabHienTai,
}) {
  return (
    <section data-giao-dien={import.meta.env.DEV ? 'pages/ho-so/XuLyKeHoach.jsx' : undefined} className="rounded-xl border border-blue-100 bg-blue-50 p-4">
      <TieuDeHoSo Icon={CalendarDays} cap="h2"
        phu="Xem lịch, nội dung và tài liệu của lần trình đang chờ bạn."
        thaoTac={<button type="button" className={LOP_NUT_CHINH} onClick={() => setTabHienTai('ke-hoach')}>
          Mở hồ sơ để duyệt
        </button>}>
        Kế hoạch và lịch chờ bạn duyệt
      </TieuDeHoSo>
    </section>
  )
}
