import Award from 'lucide-react/dist/esm/icons/award.mjs'
import CuocHopDangDienRa from '../phong-hop/CuocHopDangDienRa.jsx'
import { TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_NUT_CHINH, LOP_THE } from '../../components/giaoDienPhongHop.js'

export default function BauChonCuaToi(props) {
  const luotCanBau = (props.luotCanBau ?? []).filter(muc => muc.cuocHopId != null)
  return (
    <div data-giao-dien={import.meta.env.DEV ? 'pages/bau-chon/TrangBauChonCuaToi.jsx' : undefined} className="space-y-4">
      {luotCanBau.length > 0 && (
        <section className={LOP_THE + ' space-y-3'}>
          <TieuDeHoSo Icon={Award} cap="h2">Lượt bầu cần bạn bỏ phiếu ({luotCanBau.length})</TieuDeHoSo>
          <ul className="divide-y divide-slate-200 phong-toi:divide-phong-vien">
            {luotCanBau.map((muc) => (
              <li key={muc.vongId} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <strong>{muc.tieuDe}</strong>
                <button type="button" className={LOP_NUT_CHINH} onClick={() => {
                  if (muc.cuocHopId != null) props.onMoPhongHop(`${muc.cuocHopId}/bau-chon`)
                }}>Mở lượt bầu</button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <CuocHopDangDienRa oTongQuan token={props.token} onMoPhongHop={(id) => props.onMoPhongHop(`${id}/bau-chon`)} />
    </div>
  )
}
