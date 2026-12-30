import { useState } from 'react'
import TongHopGemini from './TongHopGemini.jsx'
import { phanBienBan } from './soTay.js'
import { buttons } from './styles.js'
import { NoiDungSoanThao } from '../../components/SoanThaoVanBan.jsx'

export default function XemTruocBienBan({
  danhSach,
  hop,
  thanhVien,
  onDong,
  onMoMuc,
  mucDuocMo = [],
  trongCongCu = false,
  cuocHopId,
  token,
}) {
  const [cheDo, setCheDo] = useState('goc')
  const nhom = phanBienBan(danhSach ?? [])
  let soYKien = 0
  let soChot = 0
  for (const muc of nhom) {
    soYKien += muc.yKien.length
    soChot += muc.chot.length
  }
  let coMat = 0
  for (const nguoi of thanhVien ?? []) {
    if (nguoi.trangThaiThamDu === 'CO_MAT') coMat++
  }
  const congCu = [
    ['bieu-quyet', 'Biểu quyết'],
    ['bau-chon', 'Bầu chọn'],
  ].filter(([id]) => mucDuocMo.includes(id))
  return (
    <aside
      aria-label="Tổng hợp nội dung cuộc họp"
      className={
        trongCongCu
          ? 'min-w-0'
          : 'flex min-h-0 min-w-0 flex-col border border-slate-200 phong-toi:border-phong-vien bg-white phong-toi:bg-phong-mat'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-3">
        <div>
          <strong className="text-sm">Tổng hợp nội dung cuộc họp</strong>
          <p className="mt-1 text-xs text-slate-500 phong-toi:text-phong-chu-phu">
            Tổng hợp tự động từ ghi chú đã lưu
          </p>
        </div>
        {!trongCongCu && onDong && (
          <button type="button" className={buttons.secondary + ' !min-h-8 !py-1'} onClick={onDong}>
            Đóng
          </button>
        )}
      </div>
      {cuocHopId && token && (
        <div className="flex flex-wrap gap-2 pb-3">
          {[
            ['goc', 'Tổng hợp gốc'],
            ['ai', '✦ Tổng hợp Gemini'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={cheDo === id}
              className={cheDo === id ? buttons.primary : buttons.secondary}
              onClick={() => setCheDo(id)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {cheDo === 'ai' && cuocHopId && token ? (
        <TongHopGemini key={cuocHopId} danhSach={danhSach} cuocHopId={cuocHopId} token={token} />
      ) : (
        <div className="space-y-4 border border-slate-200 phong-toi:border-phong-vien bg-slate-50 p-3 text-sm phong-toi:bg-phong-mat-noi sm:p-4">
          <p className="border-l-2 border-blue-500 pl-2 text-xs text-slate-500 phong-toi:text-phong-chu-phu">
            Bản tham khảo, không phải kết quả AI và không thay thế biên bản chính thức.
          </p>
          <section aria-label="Tổng quan cuộc họp" className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wide">I. Tổng quan cuộc họp</h4>
            <h3 className="break-words font-semibold">{hop?.tieuDe || 'Cuộc họp'}</h3>
            <dl className="space-y-1 text-xs text-slate-500 phong-toi:text-phong-chu-phu">
              {hop?.tenPhongHop && <div>Địa điểm: {hop.tenPhongHop}</div>}
              {hop?.tenChuTri && <div>Chủ trì: {hop.tenChuTri}</div>}
              {thanhVien?.length > 0 && (
                <div>
                  Điểm danh nội bộ: {coMat}/{thanhVien.length} người được ghi nhận có mặt (kể cả đã
                  rời).
                </div>
              )}
              <div>
                {danhSach === null
                  ? 'Đang chờ dữ liệu ghi chú…'
                  : `${soYKien} ý kiến · ${soChot} nội dung chủ trì chốt`}
              </div>
            </dl>
          </section>
          <section
            aria-label="Diễn biến và ý kiến thảo luận"
            className="space-y-3 border-t border-slate-200 phong-toi:border-phong-vien pt-3"
          >
            <h4 className="text-xs font-bold uppercase tracking-wide">
              II. Diễn biến & ý kiến thảo luận
            </h4>
            {!soYKien && (
              <p className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">
                {danhSach === null ? 'Chưa tải được dữ liệu.' : 'Chưa có ý kiến đã lưu.'}
              </p>
            )}
            {nhom
              .filter((n) => n.yKien.length)
              .map((n) => (
                <div key={n.chuDe} className="space-y-1">
                  <h5 className="font-semibold">{n.tieuDe}</h5>
                  <ul className="list-disc space-y-2 pl-4">
                    {n.yKien.map((m) => (
                      <li key={m.ghiChuId} className="break-words">
                        <strong>{m.nguoiPhatBieu || 'Không chỉ định'}: </strong>
                        <NoiDungSoanThao noiDung={m.yKienChinh} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
          </section>
          <section
            aria-label="Kết luận của chủ trì"
            className="space-y-3 border-t border-slate-200 phong-toi:border-phong-vien pt-3"
          >
            <h4 className="text-xs font-bold uppercase tracking-wide">III. Kết luận của chủ trì</h4>
            {!soChot && (
              <p className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">
                {danhSach === null
                  ? 'Chưa tải được dữ liệu.'
                  : 'Chưa ghi nhận nội dung chủ trì chốt.'}
              </p>
            )}
            {nhom
              .filter((n) => n.chot.length)
              .map((n) => (
                <div
                  key={n.chuDe}
                  className="space-y-1 border-l-2 border-emerald-500 bg-emerald-50 p-2 phong-toi:bg-phong-nhan-luc"
                >
                  <h5 className="font-semibold text-emerald-800 phong-toi:text-phong-luc">
                    {n.tieuDe}
                  </h5>
                  <ul className="list-disc space-y-1 pl-4">
                    {n.chot.map((m) => (
                      <li key={m.ghiChuId} className="break-words">
                        {m.nguoiPhatBieu && <strong>{m.nguoiPhatBieu}: </strong>}
                        <NoiDungSoanThao noiDung={m.noiDungChot} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
          </section>
          {congCu.length > 0 && (
            <section
              aria-label="Kết quả bỏ phiếu"
              className="space-y-2 border-t border-slate-200 phong-toi:border-phong-vien pt-3"
            >
              <h4 className="text-xs font-bold uppercase tracking-wide">IV. Kết quả bỏ phiếu</h4>
              <p className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">
                Xem dữ liệu tại công cụ tương ứng. Kết quả chính thức được đối chiếu khi soạn biên
                bản sau họp.
              </p>
              {onMoMuc && (
                <div className="flex flex-wrap gap-2">
                  {congCu.map(([id, ten]) => (
                    <button
                      key={id}
                      type="button"
                      className={buttons.secondary}
                      onClick={() => onMoMuc(id)}
                    >
                      {ten}
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
      <p className="px-2 pt-3 text-xs text-slate-500 phong-toi:text-phong-chu-phu">
        Chỉnh sửa trực tiếp trong nhật ký ghi chú. Việc lập và trình duyệt biên bản vẫn thực hiện
        theo quy trình sau họp.
      </p>
    </aside>
  )
}
