import LockKeyhole from 'lucide-react/dist/esm/icons/lock-keyhole.mjs'
import Users from 'lucide-react/dist/esm/icons/users.mjs'
import Vote from 'lucide-react/dist/esm/icons/vote.mjs'
import { NhanHoSo, TieuDeHoSo } from './GiaoDienPhongHop.jsx'
import { LOP_THE } from './giaoDienPhongHop.js'
import KhungGioBieuQuyet from './KhungGioBieuQuyet.jsx'

export const TRANG_THAI_BIEU_QUYET = { NHAP: 'Bản nháp', DANG_MO: 'Đang mở', DA_DONG: 'Đã đóng' }
const MAU_TRANG_THAI = { DANG_MO: 'luc', DA_DONG: 'xanh' }
const PHUONG_THUC = {
  TAN_THANH: 'Đồng ý / Không đồng ý / Phiếu trắng',
  CHON_MOT: 'Chọn một phương án',
  CHON_NHIEU: 'Chọn nhiều phương án',
}

export default function ThePhienBieuQuyet({
  muc,
  trangThai = muc.trangThai,
  id,
  benPhai,
  children,
  hienDongHo = true,
}) {
  return (
    <article
      id={id}
      tabIndex={id ? -1 : undefined}
      className={
        LOP_THE +
        ' scroll-mt-32 space-y-3 border-s-4 ' +
        (trangThai === 'DANG_MO' ? 'border-s-emerald-500' : 'border-s-blue-300')
      }
    >
      <div
        className={
          benPhai ? 'grid gap-4 lg:grid-cols-[minmax(0,.85fr)_minmax(0,1.6fr)]' : undefined
        }
      >
        <div className="min-w-0 space-y-3">
          <TieuDeHoSo
            Icon={Vote}
            cap="h4"
            phu={PHUONG_THUC[muc.phuongThuc]}
            thaoTac={
              <NhanHoSo mau={MAU_TRANG_THAI[trangThai]}>
                {TRANG_THAI_BIEU_QUYET[trangThai] ?? trangThai}
              </NhanHoSo>
            }
          >
            {muc.tieuDeBieuQuyet ?? muc.tieuDe}
          </TieuDeHoSo>
          {['AN_DANH', 'CONG_KHAI'].includes(muc.cheDoBieuQuyet) && (
            <div className="flex flex-wrap items-center gap-2">
              <NhanHoSo mau={muc.cheDoBieuQuyet === 'AN_DANH' ? 'vang' : 'xanh'}>
                <span className="inline-flex items-center gap-1">
                  {muc.cheDoBieuQuyet === 'AN_DANH' ? (
                    <>
                      <LockKeyhole size={13} aria-hidden="true" /> Bỏ phiếu kín
                    </>
                  ) : (
                    <>
                      <Users size={13} aria-hidden="true" /> Công khai
                    </>
                  )}
                </span>
              </NhanHoSo>
            </div>
          )}
          <div className="rounded-lg bg-slate-50 px-3 py-2 phong-toi:bg-phong-mat-noi">
            <KhungGioBieuQuyet muc={muc} hienDongHo={hienDongHo} />
          </div>
          {children}
        </div>
        {benPhai && (
          <div className="min-w-0 border-t border-slate-200 pt-3 phong-toi:border-phong-vien lg:border-t-0 lg:border-s lg:ps-4 lg:pt-0">
            {benPhai}
          </div>
        )}
      </div>
    </article>
  )
}
