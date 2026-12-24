import { useState } from 'react'
import NutBam from '../../components/giao-dien/NutBam.jsx'
import { LOP_TRUONG } from '../../components/giaoDienPhongHop.js'
import { ten } from './quyTrinh.js'

export default function BieuMauDieuChinh({ hl, buoc, cu, gui }) {
  const sua = buoc === 'SUA'
  const giao = buoc === 'GIAO'
  const [chon, setChon] = useState(sua ? cu.thaoTac : '')
  const loai = hl.trangThai === 'DA_THU_HOI' ? ['THAY_THE'] : Object.keys(ten)
  return (
    <div className="space-y-3">
      <h5 className="font-semibold">
        {giao ? 'Giao thư ký xử lý' : sua ? 'Hoàn thiện yêu cầu' : 'Lập đề nghị trình chủ trì'}
      </h5>
      {!sua && (
        <div className="flex flex-wrap gap-2">
          {loai.map((t) => (
            <button
              type="button"
              key={t}
              aria-pressed={chon === t}
              className={
                'rounded-lg border px-3 py-2 text-sm font-medium ' +
                (chon === t ? 'bg-teal-700 text-white' : 'border-slate-300')
              }
              onClick={() => {
                if (!chon || chon === t || window.confirm('Bỏ nội dung đang nhập để đổi thao tác?'))
                  setChon(t)
              }}
            >
              {ten[t]}
            </button>
          ))}
        </div>
      )}
      {chon && (
        <form
          key={chon}
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            gui(giao ? 'GIAO' : 'TRINH', chon, new FormData(e.currentTarget))
          }}
        >
          <label className="block text-sm">
            {giao ? 'Nội dung yêu cầu và lý do' : 'Lý do ' + ten[chon].toLowerCase()}
            <textarea
              name="lyDo"
              required
              maxLength={1000}
              rows={3}
              className={LOP_TRUONG}
              defaultValue={sua ? cu.lyDo : ''}
            />
          </label>
          {!giao && chon !== 'THU_HOI' && (
            <>
              <label className="block text-sm">
                Tiêu đề bản mới
                <input
                  name="tieuDe"
                  className={LOP_TRUONG}
                  required
                  maxLength={255}
                  defaultValue={(sua && cu.tieuDe) || hl.tieuDe}
                />
              </label>
              <label className="block text-sm">
                Toàn bộ nội dung sau khi sửa
                <textarea
                  className={LOP_TRUONG}
                  rows={12}
                  name="noiDung"
                  required
                  maxLength={200000}
                  defaultValue={
                    (sua && cu.noiDung) ||
                    hl.noiDung ||
                    hl.lichSu?.findLast((m) => m.noiDung)?.noiDung ||
                    ''
                  }
                />
              </label>
            </>
          )}
          {!giao && (
            <label className="block text-sm">
              {chon === 'THU_HOI' ? 'Quyết định thu hồi' : 'Tệp bản sửa'} (PDF/DOCX, tối đa 10 MB,
              tùy chọn)
              <input type="file" name="tep" accept=".pdf,.docx" className="mt-2 block w-full" />
              {sua && cu.tep && (
                <span>Hãy chọn lại tệp cần trình. Để trống sẽ trình bản mới không kèm tệp.</span>
              )}
            </label>
          )}
          <NutBam type="submit" kieu="chinh">
            {giao ? 'Gửi yêu cầu cho thư ký' : 'Trình chủ trì phê duyệt'}
          </NutBam>
        </form>
      )}
    </div>
  )
}
