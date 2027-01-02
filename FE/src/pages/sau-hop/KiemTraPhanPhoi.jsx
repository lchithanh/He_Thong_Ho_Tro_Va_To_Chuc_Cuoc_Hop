import { VAN_BAN, phienBan } from './phanPhoi.js'

export default function KiemTraPhanPhoi({ mau, vanBan, nhan, thongBao, email, zip, guiLienKet }) {
  const coKhach = nhan.some((n) => n.khach)
  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <h3 className="text-lg font-bold">Kiểm tra trước khi cấp quyền</h3>
      <p>{vanBan.map((ma) => VAN_BAN[ma] + ' · phiên bản ' + phienBan(mau, ma)).join(' / ')}</p>
      {coKhach && (
        <p className="rounded-lg bg-amber-50 p-3 text-amber-900">
          Có khách ngoài đơn vị. Hãy kiểm tra cả quyền tải bảng điểm danh.
        </p>
      )}
      <ul className="divide-y divide-slate-200">
        {nhan.map((n) => (
          <li key={n.ma} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <div>
              <strong>{n.ten}</strong> · {n.ma} · {n.khach ? 'Khách ngoài' : 'Nội bộ'}
            </div>
            <span className="text-blue-900">
              Cấp quyền {thongBao && !n.khach && ' · Thông báo nội bộ'} {email && ' · Email'}
            </span>
          </li>
        ))}
      </ul>
      {guiLienKet && <p>Email có liên kết truy cập.</p>}
      {zip && (
        <p className="font-semibold text-amber-900">
          Email kèm ZIP văn bản và điểm danh. Không thể thu hồi tệp đã gửi.
        </p>
      )}
    </section>
  )
}
