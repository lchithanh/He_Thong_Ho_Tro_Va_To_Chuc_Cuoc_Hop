import Award from 'lucide-react/dist/esm/icons/award.mjs'
import RefreshCw from 'lucide-react/dist/esm/icons/refresh-cw.mjs'
import { useKetQuaBauChon } from '../../hooks/useKetQuaBauChon.js'
import KetQuaBauChonCuaToi from './KetQuaBauChonCuaToi.jsx'
import CuocHopDangDienRa from './CuocHopDangDienRa.jsx'
import { TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import Panel from '../../components/ui/Panel.jsx'
import Button from '../../components/ui/Button.jsx'
import Feedback from '../../components/ui/Feedback.jsx'
import { capNhatKhiMayChuBaoThayDoi } from '../../services/dongBoDuLieu.js'

export default function BauChonCuaToi({ duLieuBauChon, token, onMoPhongHop }) {
  const ketQua = useKetQuaBauChon(token)
  const luotCanBau = (duLieuBauChon?.hoSo ?? []).filter(muc => muc.cuocHopId != null)
  const chuaTai = !duLieuBauChon
  const loi = duLieuBauChon?.loi
  return (
    <div className="space-y-4">
      <Panel className="space-y-4" aria-label="Lượt bầu cần bạn bỏ phiếu">
        <TieuDeHoSo Icon={Award} cap="h2"
          phu="Theo dõi lượt bầu cần xử lý hoặc vào phòng họp đang diễn ra để tham gia bầu chọn. Chủ trì quản lý bầu chọn trực tiếp trong phòng họp."
          thaoTac={<Button variant="secondary" onClick={capNhatKhiMayChuBaoThayDoi}>
            <RefreshCw size={16} aria-hidden="true" /> Kiểm tra lại
          </Button>}>
          Lượt bầu cần bạn bỏ phiếu{!chuaTai && !loi && ` (${luotCanBau.length})`}
        </TieuDeHoSo>
        {loi ? (
          <Feedback variant="danger">Chưa tải được danh sách lượt bầu. Hãy kiểm tra kết nối và thử lại.</Feedback>
        ) : chuaTai ? (
          <Feedback>Đang tải danh sách lượt bầu…</Feedback>
        ) : luotCanBau.length === 0 ? (
          <div role="status" className="rounded-xl border border-dashed border-app-border bg-app-bg px-4 py-8 text-center">
            <Award size={32} className="mx-auto mb-3 text-app-muted" aria-hidden="true" />
            <p className="font-semibold">Chưa có lượt bầu cần bạn bỏ phiếu</p>
            <p className="mt-1 text-sm text-app-muted">Lượt bầu đang mở mà bạn có quyền bỏ phiếu và chưa gửi phiếu sẽ xuất hiện tại đây.</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200 phong-toi:divide-phong-vien">
            {luotCanBau.map((muc) => (
              <li key={muc.vongId} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <strong>{muc.tieuDe}</strong>
                <Button onClick={() => onMoPhongHop(`${muc.cuocHopId}/bau-chon`)}>Mở lượt bầu</Button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <KetQuaBauChonCuaToi duLieu={ketQua} />
      <CuocHopDangDienRa token={token} hienTrangTrong onMoPhongHop={(id) => onMoPhongHop(`${id}/bau-chon`)} />
    </div>
  )
}
