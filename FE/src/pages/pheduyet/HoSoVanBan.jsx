import Tabs from '../../components/ui/Tabs.jsx'
import { useState } from 'react'
import KeHoachChoDuyet from './KeHoachChoDuyet.jsx'
import BienBanChoDuyet from './BienBanChoDuyet.jsx'
import BienBanChoPhatHanh from './BienBanChoPhatHanh.jsx'
import KetLuanChoPhatHanh from './KetLuanChoPhatHanh.jsx'

const MUC = {
  'ke-hoach': { ten: 'Cuộc họp và lịch', Trang: KeHoachChoDuyet },
  'bien-ban-duyet': { ten: 'Biên bản', Trang: BienBanChoDuyet },
  'bien-ban-phat-hanh': { ten: 'Biên bản', Trang: BienBanChoPhatHanh },
  'ket-luan': { ten: 'Kết luận', Trang: KetLuanChoPhatHanh },
}

function HoSoVanBan({ cheDo, nguoiDung, mucVanBanBanDau, onMucVanBanChange, soTab = {}, ...props }) {
  const cacMuc = cheDo === 'duyet'
    ? ['ke-hoach', 'bien-ban-duyet', 'ket-luan']
    : ['bien-ban-phat-hanh', 'ket-luan']
  const [mucLocal, setMucLocal] = useState(() => cacMuc.includes(mucVanBanBanDau) ? mucVanBanBanDau : cacMuc[0])
  const mucHienTai = onMucVanBanChange ? (cacMuc.includes(mucVanBanBanDau) ? mucVanBanBanDau : cacMuc[0]) : mucLocal
  const setMucHienTai = onMucVanBanChange ?? setMucLocal
  const Trang = MUC[mucHienTai].Trang
  const tieuDe = cheDo === 'duyet' ? 'Hồ sơ chờ duyệt' : 'Văn bản chờ phát hành'

  return (
    <div className="space-y-4">
      <header className="rounded-card border border-app-border bg-app-surface px-5 pt-4">
        <h1 className="text-xl font-bold text-app-ink">{tieuDe}</h1>
        <Tabs label={tieuDe} className="mt-3" value={mucHienTai} onChange={setMucHienTai}
          items={cacMuc.map(id => ({ id, label: MUC[id].ten, count: soTab[id === 'ket-luan' ? `ket-luan-${cheDo}` : id] }))} />
      </header>
      <Trang key={mucHienTai} {...props} nguoiDung={nguoiDung} cheDo={cheDo} />
    </div>
  )
}

export function HoSoChoDuyet(props) {
  return <HoSoVanBan {...props} cheDo="duyet" />
}

export function VanBanChoPhatHanh(props) {
  return <HoSoVanBan {...props} cheDo="phat-hanh" />
}
