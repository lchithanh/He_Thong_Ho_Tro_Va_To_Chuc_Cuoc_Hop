import Vote from 'lucide-react/dist/esm/icons/vote.mjs'
import { NhanHoSo, TieuDeHoSo } from './GiaoDienPhongHop.jsx'
import { LOP_THE } from './giaoDienPhongHop.js'
import KhungGioBieuQuyet from './KhungGioBieuQuyet.jsx'

export const TRANG_THAI_BIEU_QUYET = { NHAP: 'Bản nháp', DANG_MO: 'Đang mở', DA_DONG: 'Đã đóng' }
const MAU_TRANG_THAI = { DANG_MO: 'luc', DA_DONG: 'xanh' }
const PHUONG_THUC = { TAN_THANH: 'Đồng ý / Không đồng ý / Phiếu trắng', CHON_MOT: 'Chọn một phương án', CHON_NHIEU: 'Chọn nhiều phương án' }

export default function ThePhienBieuQuyet({ muc, trangThai = muc.trangThai, children }) {
  return (
    <article className={LOP_THE + ' space-y-3 border-s-4 ' + (trangThai === 'DANG_MO' ? 'border-s-emerald-500' : 'border-s-blue-300')}>
      <TieuDeHoSo Icon={Vote} cap="h4" phu={PHUONG_THUC[muc.phuongThuc]}
        thaoTac={<NhanHoSo mau={MAU_TRANG_THAI[trangThai]}>{TRANG_THAI_BIEU_QUYET[trangThai] ?? trangThai}</NhanHoSo>}>
        {muc.tieuDeBieuQuyet ?? muc.tieuDe}
      </TieuDeHoSo>
      <div className="rounded-lg bg-slate-50 px-3 py-2 phong-toi:bg-phong-mat-noi">
        <KhungGioBieuQuyet muc={muc} />
      </div>
      {children}
    </article>
  )
}
