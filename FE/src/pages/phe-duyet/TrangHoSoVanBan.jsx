import { dauGiaoDien } from '../../utils/dauGiaoDien.js'
import DieuHuongPheDuyet from './DieuHuongPheDuyet.jsx'
import { useState } from 'react'
import KeHoachChoDuyet from './KeHoachChoDuyet.jsx'
import HoSoMoLaiChoDuyet from './HoSoMoLaiChoDuyet.jsx'
import HoSoDeNghiHuyChoDuyet from './HoSoDeNghiHuyChoDuyet.jsx'
import BienBanChoDuyet from './BienBanChoDuyet.jsx'
import BienBanChoPhatHanh from './BienBanChoPhatHanh.jsx'
import KetLuanChoPhatHanh from './KetLuanChoPhatHanh.jsx'

const MUC = {
  'ke-hoach': { ten: 'Cuộc họp và lịch', Trang: KeHoachChoDuyet },
  'de-nghi-huy': { ten: 'Đề nghị hủy', Trang: HoSoDeNghiHuyChoDuyet },
  'mo-lai': { ten: 'Đề nghị mở lại', Trang: HoSoMoLaiChoDuyet },
  'bien-ban-duyet': { ten: 'Biên bản', Trang: BienBanChoDuyet },
  'bien-ban-phat-hanh': { ten: 'Biên bản', Trang: BienBanChoPhatHanh },
  'ket-luan': { ten: 'Kết luận', Trang: KetLuanChoPhatHanh },
}

function HoSoVanBan({ cheDo, nguoiDung, mucVanBanBanDau, onChonTabVanBan, soTab = {}, ...props }) {
  const cacMuc = cheDo === 'duyet'
    ? ['ke-hoach', 'mo-lai', 'de-nghi-huy', 'bien-ban-duyet', 'ket-luan']
    : ['bien-ban-phat-hanh', 'ket-luan']
  const [mucNoiBo, setMucNoiBo] = useState(() => cacMuc.includes(mucVanBanBanDau) ? mucVanBanBanDau : cacMuc[0])
  const mucHienTai = onChonTabVanBan ? (cacMuc.includes(mucVanBanBanDau) ? mucVanBanBanDau : cacMuc[0]) : mucNoiBo
  const setMucHienTai = id => onChonTabVanBan ? onChonTabVanBan(id) : setMucNoiBo(id)
  const Trang = MUC[mucHienTai].Trang
  const tieuDe = cheDo === 'duyet' ? 'Hồ sơ chờ duyệt' : 'Văn bản chờ phát hành'

  return (
    <div {...dauGiaoDien(import.meta.url)} className="space-y-4">
      <DieuHuongPheDuyet
        tieuDe={tieuDe}
        cacMuc={cacMuc}
        mucHienTai={mucHienTai}
        setMucHienTai={setMucHienTai}
        MUC={MUC}
        soTab={soTab}
        cheDo={cheDo}
      />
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
