import { useState } from 'react'
import NutBam from '../../components/giao-dien/NutBam.jsx'
import { NoiDungSoanThao } from '../../components/SoanThaoVanBan.jsx'
import { LOP_TRUONG } from '../../components/giaoDienPhongHop.js'

export default function QuyetDinhChuTri({ cu, hl, gui, huy }) {
  const [phanHoi, setPhanHoi] = useState('')
  const luaChon = huy
    ? { HUY: 'Hủy yêu cầu' }
    : { TRA_LAI: 'Yêu cầu chỉnh sửa', TU_CHOI: 'Từ chối' }
  return (
    <div className="space-y-3">
      {!huy &&
        (cu.thaoTac === 'THU_HOI' ? (
          <p className="font-medium text-rose-700">
            Khi duyệt, văn bản sẽ ngừng hiệu lực. Bản gốc vẫn còn trong lịch sử.
          </p>
        ) : (
          <div className="grid gap-3 xl:grid-cols-2">
            {[hl, cu].map((item, i) => (
              <section key={i} className="min-w-0 rounded-lg border p-3">
                <h5 className="font-semibold">{i ? 'Bản thư ký trình' : 'Bản hiện hành'}</h5>
                <div className="mt-2 max-h-96 overflow-auto break-words text-sm">
                  <strong>{item.tieuDe}</strong>
                  {item.noiDung ? <NoiDungSoanThao noiDung={item.noiDung} /> : <p>Đã thu hồi</p>}
                </div>
              </section>
            ))}
          </div>
        ))}
      <div className="flex flex-wrap gap-2">
        {!huy && (
          <NutBam type="button" kieu="chinh" onClick={() => gui('DUYET', cu.thaoTac)}>
            Phê duyệt
          </NutBam>
        )}
        {Object.entries(luaChon).map(([k, label]) => (
          <NutBam key={k} type="button" kieu="phu" onClick={() => setPhanHoi(k)}>
            {label}
          </NutBam>
        ))}
      </div>
      {phanHoi && (
        <form
          key={phanHoi}
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault()
            gui(phanHoi, cu.thaoTac, new FormData(e.currentTarget))
          }}
        >
          <label className="block text-sm">
            Lý do / nội dung phản hồi
            <textarea name="lyDo" required rows={3} maxLength={1000} className={LOP_TRUONG} />
          </label>
          <NutBam type="submit" kieu="phu">
            Xác nhận {luaChon[phanHoi].toLowerCase()}
          </NutBam>
        </form>
      )}
    </div>
  )
}
