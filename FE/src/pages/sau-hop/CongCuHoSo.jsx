import { useEffect, useRef, useState } from 'react'
import apiClient from '../../api/apiClient.js'
import { layHoSoPhongHop } from '../../api/hoSoPhongHopApi.js'
import { layThanhVienCuocHop } from '../../api/thanhVienCuocHopApi.js'
import { layKhachNgoaiCuocHop } from '../../api/khachNgoaiCuocHopApi.js'
import { taoUrl } from '../../layouts/dieuHuongUrl.js'
import { dongGoi, excelDiemDanh } from './xuatHoSo.js'

const nut = 'rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-50'

export default function CongCuHoSo({ hop, token, moRong = true, chiExcel = false }) {
  const [dangTai, setDangTai] = useState('')
  const [tin, setTin] = useState('')
  const yeuCau = useRef(null)
  useEffect(() => () => yeuCau.current?.abort(), [token, hop.id])
  const link = (typeof window === 'undefined' ? '' : window.location.origin + window.location.pathname) + taoUrl({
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

  const duVanBan = hop.coBienBan && hop.coKetLuan
  const coTheXuat = hop.dieuHanh
  if (!moRong && !coTheXuat) return null

  return (
    <section aria-label="Xuất hồ sơ" className="w-full space-y-2 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        {coTheXuat && (
          <button type="button" className={nut + ' border-emerald-700 bg-emerald-700 text-white'}
            disabled={!!dangTai} onClick={() => tai('xlsx')}>
            Xuất Excel điểm danh
          </button>
        )}
        {coTheXuat && !chiExcel && (
          <button type="button" className={nut + ' border-blue-700 bg-blue-700 text-white'}
            disabled={!!dangTai || !duVanBan} onClick={() => tai('zip')}>
            Tải hồ sơ ZIP
          </button>
        )}
        {moRong && coTheXuat && !chiExcel && (
          <button type="button" className={nut} disabled={!!dangTai || !duVanBan}
            onClick={gui}>Thông báo cho thành viên</button>
        )}
        {moRong && !chiExcel && (
          <>
            <button type="button" className={nut} onClick={async () => {
              try {
                await navigator.clipboard.writeText(link)
                setTin('Đã sao chép liên kết.')
              } catch {
                setTin('Hãy chọn và sao chép đường dẫn bên dưới.')
              }
            }}>Sao chép liên kết</button>
            <a className={nut} href={mail}>Soạn email</a>
          </>
        )}
      </div>
      {coTheXuat && !chiExcel && !duVanBan && (
        <p>Để tải ZIP, cần có biên bản và kết luận đã phát hành, còn hiệu lực và bạn có quyền xem.</p>
      )}
      {moRong && !chiExcel && (
        <>
          {coTheXuat && duVanBan && (
            <p>ZIP gồm điểm danh và hai văn bản còn hiệu lực. Khi chưa có PDF chính thức, hệ thống xuất bản sao nội dung.</p>
          )}
          {!coTheXuat && <p>Chỉ chủ trì và thư ký tổ chức được xuất Excel và tải ZIP.</p>}
          <p>Người nhận cần đăng nhập và có quyền xem hồ sơ.</p>
          <input className="w-full rounded border bg-transparent p-2" aria-label="Liên kết hồ sơ"
            readOnly value={link} onFocus={(e) => e.target.select()} />
        </>
      )}
      <p role="status" className="empty:hidden">
        {dangTai === 'gui' ? 'Đang gửi thông báo…' : dangTai ? 'Đang tạo tệp…' : tin}
      </p>
    </section>
  )
}
