import { nhomXemTruoc } from './soTay.js'
import { buttons } from '../../components/ui/styles.js'
import { NoiDungSoanThao } from '../../components/SoanThaoVanBan.jsx'

export default function XemTruocBienBan({ danhSach, hop, thanhVien, onDong, onMoMuc, mucDuocMo = [], trongCongCu = false }) {
  const nhom = nhomXemTruoc(danhSach)
  const coMat = (thanhVien??[]).filter(n=>n.trangThaiThamDu==='CO_MAT').length
  return <aside aria-label="Xem trước biên bản" className={trongCongCu ? "min-w-0 rounded-lg border border-app-border bg-app-surface" : "flex min-h-0 min-w-0 flex-col border-t border-slate-200 bg-slate-50 phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi lg:w-[min(23rem,38%)] lg:shrink-0 lg:border-l lg:border-t-0"}>
    <div className="flex items-center justify-between gap-2 border-b border-slate-200 p-3 phong-toi:border-phong-vien">
      <strong className="text-sm">Dự thảo từ ghi chú</strong>
      <button type="button" className={buttons.secondary+' !min-h-8 !py-1'} onClick={onDong}>Đóng</button>
    </div>
    <div className={trongCongCu ? "space-y-4 p-3 text-sm" : "max-h-72 min-h-0 flex-1 space-y-4 overflow-y-auto p-4 text-sm lg:max-h-none"}>
      <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900 phong-toi:bg-phong-nhan-vang phong-toi:text-phong-vang">Bản xem trước tham khảo, chỉ tổng hợp ghi chú đã lưu. Không tạo hay ghi đè biên bản chính thức.</p>
      <h3 className="font-bold">{hop?.tieuDe || 'Cuộc họp'}</h3>
      <dl className="space-y-1 text-xs">
        {hop?.tenPhongHop && <div>Địa điểm: {hop.tenPhongHop}</div>}
        {hop?.tenChuTri && <div>Chủ trì: {hop.tenChuTri}</div>}
        {thanhVien?.length>0 && <div>Điểm danh nội bộ: {coMat}/{thanhVien.length} người được ghi nhận có mặt (kể cả đã rời).</div>}
      </dl>
      {!nhom.length && <p className="text-sm text-slate-500 phong-toi:text-phong-chu-phu">Chưa có nội dung đã lưu.</p>}
      {nhom.map((n,i)=><section key={n.chuDe} className="space-y-2 border-t border-slate-200 pt-3 phong-toi:border-phong-vien">
        <h4 className="font-bold">{i+1}. {n.chuDe || 'Nội dung chung'}</h4>
        {n.yKien.length>0 && <><p className="text-xs font-semibold text-slate-500 phong-toi:text-phong-chu-phu">Ý kiến</p><ul className="list-disc space-y-1 pl-4">{n.yKien.map(m=><li key={m.ghiChuId}><strong>{m.nguoiPhatBieu || 'Không chỉ định'}: </strong><NoiDungSoanThao noiDung={m.yKienChinh}/></li>)}</ul></>}
        {n.chot.length>0 && <div className="rounded-lg bg-emerald-50 p-2 phong-toi:bg-phong-nhan-luc"><p className="text-xs font-semibold text-emerald-800 phong-toi:text-phong-luc">Chủ trì chốt</p><ul className="list-disc space-y-1 pl-4">{n.chot.map(m=><li key={m.ghiChuId}><NoiDungSoanThao noiDung={m.noiDungChot}/></li>)}</ul></div>}
      </section>)}
      <section className="space-y-2 border-t border-slate-200 pt-3 phong-toi:border-phong-vien">
        <h4 className="font-bold">Biểu quyết và bầu chọn</h4>
        <p className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">Xem kết quả tại chức năng tương ứng. Kết quả chính thức được đối chiếu khi soạn biên bản sau họp.</p>
        {onMoMuc && <div className="flex flex-wrap gap-2">{mucDuocMo.includes('bieu-quyet') && <button type="button" className={buttons.secondary} onClick={()=>onMoMuc('bieu-quyet')}>Biểu quyết</button>}{mucDuocMo.includes('bau-chon') && <button type="button" className={buttons.secondary} onClick={()=>onMoMuc('bau-chon')}>Bầu chọn</button>}</div>}
      </section>
    </div>
  </aside>
}
