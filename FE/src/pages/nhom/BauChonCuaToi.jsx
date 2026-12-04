import { useState } from 'react'
import Award from 'lucide-react/dist/esm/icons/award.mjs'
import NhomLienPhong from './NhomLienPhong.jsx'
import CuocHopDangDienRa from '../thamdu/CuocHopDangDienRa.jsx'
import { TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_NUT_CHINH, LOP_THE } from '../../components/giaoDienPhongHop.js'

export default function BauChonCuaToi(props) {
  const [hoSoChon, setHoSoChon] = useState(null)
  const dich = hoSoChon ?? props.dichThongBao
  const luotCanBau = props.luotCanBau ?? []
  return (
    <div className="space-y-4">
      {luotCanBau.length > 0 && (
        <section className={LOP_THE + ' space-y-3'}>
          <TieuDeHoSo Icon={Award} cap="h2">Lượt bầu cần bạn bỏ phiếu ({luotCanBau.length})</TieuDeHoSo>
          <ul className="divide-y divide-slate-200 phong-toi:divide-phong-vien">
            {luotCanBau.map((muc) => (
              <li key={muc.vongId} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <strong>{muc.tieuDe}</strong>
                <button type="button" className={LOP_NUT_CHINH} onClick={() => {
                  if (muc.cuocHopId != null) props.onMoPhongHop(`${muc.cuocHopId}/bau-chon`)
                  else if (muc.nhomId != null) setHoSoChon({ id: muc.vongId, nhomId: muc.nhomId, bauLaiYeuCauId: muc.yeuCauId })
                }}>Mở lượt bầu</button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {!dich?.nhomId && (
        <CuocHopDangDienRa token={props.token} onMoPhongHop={(id) => props.onMoPhongHop(`${id}/bau-chon`)} />
      )}
      <NhomLienPhong key={dich?.id ?? 'bau-chon'} {...props} dichThongBao={dich} cheDoBau />
    </div>
  )
}
