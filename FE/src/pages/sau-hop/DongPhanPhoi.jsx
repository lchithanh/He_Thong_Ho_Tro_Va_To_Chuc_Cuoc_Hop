import { VAN_BAN } from './phanPhoi.js'
import { duocCap, tenBan, trangThaiEmail } from './quanLyPhanPhoi.js'

const cot = 'px-3 py-3 text-left align-top'

export default function DongPhanPhoi({ mau, nguoi: n, vanBan, chon, danhDau, mo, xuLy }) {
  return (
    <tr className="hover:bg-slate-50">
      <th scope="row" className={cot + ' min-w-36'}>
        {n.ten}
        <small className="block font-normal text-slate-600">{n.khach ? 'Khách ngoài' : 'Thành viên'} · {n.ma}</small>
      </th>
      {vanBan.map((ma) => {
        const ngay = mau.theoDoi[ma].daCap[n.ma]?.ngayCap
        return (
          <td key={ma} className={cot}>
            {n.daCap.includes(ma) ? (
              <label className="flex gap-2 text-teal-800">
                <input type="checkbox" aria-label={'Chọn ' + tenBan(mau, ma) + ' của ' + n.ten}
                  checked={!!chon[ma]?.includes(n.ma)} onChange={(e) => danhDau(ma, [n], e.target.checked)} />
                <span>Đã cấp<small className="block text-slate-600">
                  {ngay ? new Date(ngay).toLocaleDateString('vi-VN') : 'Chưa có ngày cấp'}
                </small></span>
              </label>
            ) : duocCap(n, ma) ? (
              <button type="button" className="whitespace-nowrap text-blue-800 underline"
                onClick={() => mo({ loai: ma, nguoi: n.ma })}>Chưa cấp</button>
            ) : 'Thiếu PDF'}
          </td>
        )
      })}
      <td className={cot + ' min-w-36'}>
        {!n.daCap.length && (n.coEmail ? 'Chưa gửi' : 'Thiếu email')}
        {n.daCap.map((ma) => {
          const tt = mau.theoDoi[ma].daCap[n.ma]?.email
          return <p key={ma} className={tt === 'LOI' ? 'text-red-700' : 'text-slate-600'}>
            {VAN_BAN[ma]} · {trangThaiEmail[tt] || 'Chưa có dữ liệu'}
          </p>
        })}
      </td>
      <td className={cot}>
        <ThaoTac mau={mau} nguoi={n} xuLy={xuLy} />
      </td>
    </tr>
  )
}

function ThaoTac({ mau, nguoi, xuLy }) {
  if (!nguoi.daCap.length) return '—'
  function guiLai(ma) {
    const kemLienKet = !!mau.lienKet && !!mau.congKhach
    const hoi = 'Gửi lại email ' + tenBan(mau, ma) + ' cho ' + nguoi.ten +
      (kemLienKet ? ' (kèm liên kết)?' : ' (chỉ thông báo)?')
    xuLy([{ guiLai: true, email: true, kemLienKet, nguoiNhan: [nguoi.ma], vanBan: [ma] }], hoi)
  }
  return (
    <details>
      <summary className="cursor-pointer text-center text-lg" aria-label={'Thao tác với ' + nguoi.ten}>⋯</summary>
      {nguoi.daCap.map((ma) => (
        <button key={ma} type="button" disabled={!nguoi.coEmail || !!mau.loiEmail}
          className="block whitespace-nowrap py-2 text-teal-800 disabled:opacity-50"
          onClick={() => guiLai(ma)}>Gửi lại {VAN_BAN[ma]}</button>
      ))}
      {!nguoi.coEmail && <small>Thiếu email</small>}
    </details>
  )
}
