import NhomLienPhong from './NhomLienPhong.jsx'
import CuocHopDangDienRa from '../thamdu/CuocHopDangDienRa.jsx'

export default function BauChonCuaToi(props) {
  return (
    <div className="space-y-4">
      {!props.dichThongBao?.nhomId && (
        <CuocHopDangDienRa token={props.token} onMoPhongHop={(id) => props.onMoPhongHop(`${id}/bau-chon`)} />
      )}
      <NhomLienPhong {...props} cheDoBau />
    </div>
  )
}
