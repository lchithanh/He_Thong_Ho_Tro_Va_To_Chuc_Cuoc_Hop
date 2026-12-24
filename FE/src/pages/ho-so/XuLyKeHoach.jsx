import NutBam from '../../components/giao-dien/NutBam.jsx'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import { TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'

export default function XuLyKeHoach({ setTabHienTai }) {
  return (
    <section className="rounded-xl border border-blue-100 bg-blue-50 p-4">
      <TieuDeHoSo
        Icon={CalendarDays}
        cap="h2"
        phu="Xem lịch, nội dung và tài liệu của lần trình đang chờ bạn."
        thaoTac={
          <NutBam type="button" kieu="chinh" onClick={() => setTabHienTai('ke-hoach')}>
            Mở hồ sơ để duyệt
          </NutBam>
        }
      >
        Kế hoạch và lịch chờ bạn duyệt
      </TieuDeHoSo>
    </section>
  )
}
