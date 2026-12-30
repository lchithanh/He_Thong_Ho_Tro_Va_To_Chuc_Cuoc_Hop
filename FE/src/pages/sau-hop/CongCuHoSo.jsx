import { useEffect, useRef, useState } from 'react'
import apiClient from '../../api/apiClient.js'
import { layHoSoPhongHop } from '../../api/hoSoPhongHopApi.js'
import { layThanhVienCuocHop } from '../../api/thanhVienCuocHopApi.js'
import { layKhachNgoaiCuocHop } from '../../api/khachNgoaiCuocHopApi.js'
import { taoUrl } from '../../layouts/dieuHuongUrl.js'
import { dongGoi, excelDiemDanh } from './xuatHoSo.js'

const nut = 'rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-50'

export default function CongCuHoSo({ hop, token }) {
  const [dangTai, setDangTai] = useState('')
  const [tin, setTin] = useState('')
  const yeuCau = useRef(null)
  useEffect(() => () => yeuCau.current?.abort(), [token, hop.id])
  const link = location.origin + location.pathname + taoUrl({
    loai: 'phong', id: hop.id, tab: 'luu-tru', tu: 'ho-so-sau-hop',
  })
  const mail = 'mailto:?subject=' + encodeURIComponent('Hồ sơ cuộc họp #' + hop.id) +
    '&body=' + encodeURIComponent('Mời anh/chị đăng nhập eMeeting để xem hồ sơ cuộc họp.\n' + link)

  async function gui() {
    if (!window.confirm('Gửi thông báo kèm liên kết hồ sơ cho các thành viên nội bộ có lời mời hợp lệ?')) return
    setDangTai('gui')
    setTin('')
    try {
      const { data } = await apiClient.post(
        '/api/cuoc-hop/' + hop.id + '/ho-so-phong-hop/thong-bao', null,
        { token, thongBaoLoi: 'Không gửi được thông báo hồ sơ.' },
      )
      setTin('Đã gửi thông báo trong eMeeting cho ' + data.soNguoiNhan + ' thành viên.')
    } catch (loi) {
      setTin(loi.message || 'Không gửi được thông báo.')
    } finally {
      setDangTai('')
    }
  }

  async function tai(kieu) {
    const c = new AbortController()
    const { signal } = c
    yeuCau.current = c
    setDangTai(kieu)
    setTin('')
    try {
      const [tv, khach] = await Promise.all([
        layThanhVienCuocHop(hop.id, token, signal),
        layKhachNgoaiCuocHop(hop.id, token, signal),
      ])
      const bang = await excelDiemDanh(hop, tv, khach)
      const zip = kieu === 'zip'
      const file = zip ? await dongGoi(hop, bang,
        () => layHoSoPhongHop(hop.id, token, signal),
        async (url, pdf) => (await apiClient.get(url, {
          token, signal, responseType: pdf ? 'blob' : 'json',
          thongBaoLoi: 'Không tải được văn bản phát hành.',
        })).data,
      ) : bang
      if (signal.aborted) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(file)
      a.download = (zip ? 'HoSoCuocHop_' : 'DanhSachDiemDanh_') + hop.id + '.' + kieu
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
      setTin('Đã tạo ' + a.download)
    } catch (loi) {
      if (!signal.aborted) setTin(loi.message || 'Không thể xuất hồ sơ.')
    } finally {
      if (!signal.aborted) setDangTai('')
    }
  }

  return (
    <section className="space-y-2 rounded-xl border p-4 text-sm">
      <h3 className="font-semibold">Xuất và chia sẻ hồ sơ</h3>
      <div className="flex flex-wrap gap-2">
        {hop.dieuHanh && <>
          <button type="button" className={nut} disabled={!!dangTai} onClick={() => tai('xlsx')}>
            Excel điểm danh
          </button>
          <button type="button" className={nut} disabled={!!dangTai || !hop.coBienBan || !hop.coKetLuan}
            onClick={() => tai('zip')}>Tải hồ sơ ZIP</button>
          <button type="button" className={nut} disabled={!!dangTai || !hop.coBienBan || !hop.coKetLuan}
            onClick={gui}>Thông báo cho thành viên</button>
        </>}
        <button type="button" className={nut} onClick={async () => {
          try {
            await navigator.clipboard.writeText(link)
            setTin('Đã sao chép liên kết.')
          } catch {
            setTin('Hãy chọn và sao chép đường dẫn bên dưới.')
          }
        }}>Sao chép liên kết</button>
        <a className={nut} href={mail}>Soạn email</a>
      </div>
      {hop.dieuHanh && <p>ZIP gồm điểm danh và hai văn bản còn hiệu lực. Khi chưa có PDF chính thức, hệ thống xuất bản sao nội dung.</p>}
      <p>Người nhận cần đăng nhập và có quyền xem hồ sơ.</p>
      <input className="w-full rounded border bg-transparent p-2" aria-label="Liên kết hồ sơ"
        readOnly value={link} onFocus={(e) => e.target.select()} />
      <p role="status">{dangTai === 'gui' ? 'Đang gửi thông báo…' : dangTai ? 'Đang tạo tệp…' : tin}</p>
    </section>
  )
}
