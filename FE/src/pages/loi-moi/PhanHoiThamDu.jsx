import NutBam from '../../components/giao-dien/NutBam.jsx'
import Check from 'lucide-react/dist/esm/icons/check.mjs'
import Mail from 'lucide-react/dist/esm/icons/mail.mjs'
import X from 'lucide-react/dist/esm/icons/x.mjs'
import { TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_CHU_PHU, LOP_THE } from '../../components/giaoDienPhongHop.js'

export default function PhanHoiThamDu({
  daXacNhan,
  xacNhanTuChoi,
  loiMoi,
  lyDo,
  setLyDo,
  dangGui,
  LOP_THAO_TAC,
  setXacNhanTuChoi,
  gui,
}) {
  return (
    <section className={LOP_THE + ' space-y-3'}>
      <TieuDeHoSo Icon={Mail}>{daXacNhan ? 'Thay đổi phản hồi' : 'Phản hồi lời mời'}</TieuDeHoSo>
      {xacNhanTuChoi ? (
        <>
          <p className={LOP_CHU_PHU}>
            {daXacNhan
              ? 'Báo xin vắng sẽ thay đổi xác nhận tham dự thành không tham dự.'
              : 'Bạn xác nhận không thể tham dự cuộc họp?'}{' '}
            Thư ký và chủ trì sẽ nhận được thông báo cùng lý do.
          </p>
          {loiMoi.loaiThamDu === 'BAT_BUOC' && (
            <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              Bạn thuộc thành phần bắt buộc. Hãy cung cấp lý do rõ ràng để người tổ chức xử lý.
            </p>
          )}
          <label className="grid gap-1 text-sm font-medium">
            Lý do {daXacNhan ? 'xin vắng' : 'từ chối'}{' '}
            <span className="text-rose-700">(bắt buộc)</span>
            <textarea
              rows={3}
              maxLength={500}
              value={lyDo}
              onChange={(e) => setLyDo(e.target.value)}
              disabled={dangGui}
              className="rounded-lg border border-slate-300 p-3"
              placeholder="Ví dụ: Trùng lịch công tác đã được phân công…"
            />
            <span className={LOP_CHU_PHU + ' text-right'}>{lyDo.length}/500</span>
          </label>
          <div className={LOP_THAO_TAC}>
            <NutBam
              type="button"
              kieu="phu"
              disabled={dangGui}
              onClick={() => {
                setXacNhanTuChoi(false)
                setLyDo('')
              }}
            >
              Quay lại
            </NutBam>
            <NutBam
              type="button"
              kieu="nguyHiem"
              disabled={dangGui || !lyDo.trim()}
              onClick={() => gui(false)}
            >
              {daXacNhan ? 'Gửi báo xin vắng' : 'Xác nhận từ chối'}
            </NutBam>
          </div>
        </>
      ) : (
        <div className={LOP_THAO_TAC}>
          {!daXacNhan && (
            <NutBam type="button" kieu="chinh" disabled={dangGui} onClick={() => gui(true)}>
              <Check size={16} aria-hidden="true" /> Đồng ý tham gia
            </NutBam>
          )}
          <NutBam
            type="button"
            kieu="nguyHiem"
            disabled={dangGui}
            onClick={() => setXacNhanTuChoi(true)}
          >
            <X size={16} aria-hidden="true" /> {daXacNhan ? 'Báo xin vắng' : 'Từ chối'}
          </NutBam>
        </div>
      )}
      {dangGui && (
        <p role="status" className={LOP_CHU_PHU}>
          Đang gửi phản hồi…
        </p>
      )}
    </section>
  )
}
