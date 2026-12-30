import { NoiDungSoanThao } from '../../components/SoanThaoVanBan.jsx'
import { useState } from 'react'

export default function BanXemTruocVanBan({
  token,
  tenLoai,
  tieuDe,
  noiDung,
  trangThai,
  thongTin = [],
  tenCoQuan = import.meta.env.VITE_TEN_CO_QUAN,
  tenNguoiKy,
  ngayPhatHanh,
  cheDoDoc = false,
  vanBanDaPhatHanh = false,
}) {
  const [dangXuat, setDangXuat] = useState(false)
  const [loiXuat, setLoiXuat] = useState(false)
  async function xuat(kieu) {
    if (trangThai === 'Đã thu hồi') return
    setDangXuat(true)
    setLoiXuat(false)
    try {
      const { taoBanSao } = await import('../thu-ky/xuatVanBan.js')
      const blob = await taoBanSao(
        { tenLoai, tieuDe, noiDung, trangThai, tenCoQuan, tenNguoiKy, ngayPhatHanh, thongTin },
        kieu,
        token,
      )
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'Ban-sao-' + tenLoai + '.' + kieu
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 60000)
    } catch {
      setLoiXuat(true)
    } finally {
      setDangXuat(false)
    }
  }
  const [hienViTriDau, setHienViTriDau] = useState(false)
  const [xemA4, setXemA4] = useState(true)
  const coTieuDeTrongNoiDung =
    vanBanDaPhatHanh && /^\s*BIÊN BẢN CUỘC HỌP\s*(?:\r?\n|$)/i.test(noiDung || '')
  const coChuKyTrongNoiDung =
    vanBanDaPhatHanh && /Chủ trì cuộc họp\s+Thư ký cuộc họp/i.test(noiDung || '')
  const tieuDeVanBan = tieuDe?.trim() || 'Chưa có tiêu đề'
  const ngay = ngayPhatHanh ? new Date(ngayPhatHanh) : null
  const diaDanh = import.meta.env.VITE_DIA_DANH_VAN_BAN?.trim()
  const ngayHienThi =
    ngay && !Number.isNaN(ngay.getTime())
      ? `Ngày ${ngay.getDate()} tháng ${ngay.getMonth() + 1} năm ${ngay.getFullYear()}`
      : null

  return (
    <section
      aria-label={`Xem trước ${tenLoai.toLowerCase()}`}
      className="min-w-0 overflow-hidden rounded-xl border border-slate-200 phong-toi:border-phong-vien bg-slate-100 phong-toi:bg-phong-mat-noi"
    >
      <header className="flex flex-wrap items-center gap-2 border-b border-slate-200 phong-toi:border-phong-vien bg-white phong-toi:bg-phong-mat px-4 py-3">
        <h4 className="mr-auto text-sm font-bold text-[#102a43] phong-toi:text-phong-chu">
          {xemA4 ? 'Xem trước A4' : 'Bản đọc văn bản'}
        </h4>
        {trangThai && (
          <span className="rounded-md bg-blue-50 phong-toi:bg-phong-nhan-xanh px-2 py-1 text-xs font-semibold text-blue-800 phong-toi:text-phong-xanh">
            {trangThai}
          </span>
        )}
        {cheDoDoc && (
          <div className="flex gap-1" role="group" aria-label="Kiểu xem văn bản">
            <button
              type="button"
              aria-pressed={!xemA4}
              onClick={() => setXemA4(false)}
              className="border px-2 py-1 text-xs font-semibold aria-pressed:border-teal-600 aria-pressed:text-teal-700"
            >
              Nội dung
            </button>
            <button
              type="button"
              aria-pressed={xemA4}
              onClick={() => setXemA4(true)}
              className="border px-2 py-1 text-xs font-semibold aria-pressed:border-teal-600 aria-pressed:text-teal-700"
            >
              A4
            </button>
          </div>
        )}
        {xemA4 && (
          <button
            type="button"
            aria-pressed={hienViTriDau}
            onClick={() => setHienViTriDau((hien) => !hien)}
            className="rounded-md border border-slate-300 phong-toi:border-phong-vien px-2 py-1 text-xs font-semibold text-slate-700 phong-toi:text-phong-chu-phu aria-pressed:border-red-300 aria-pressed:bg-red-50 aria-pressed:text-red-800"
          >
            Vị trí con dấu
          </button>
        )}
        {trangThai !== 'Đã thu hồi' && noiDung?.trim() && (
          <div className="flex items-center gap-2 text-xs">
            <span>
              {dangXuat
                ? 'Đang xuất…'
                : vanBanDaPhatHanh
                  ? 'Tải bản sao A4 (không phải PDF chính thức)'
                  : 'Tải bản sao A4'}
            </span>
            {['docx', 'pdf'].map((kieu) => (
              <button
                key={kieu}
                type="button"
                disabled={dangXuat}
                className="rounded border px-2 py-1 font-semibold hover:border-teal-600"
                onClick={() => xuat(kieu)}
              >
                {kieu === 'docx' ? 'Word' : 'PDF'}
              </button>
            ))}
          </div>
        )}
        {loiXuat && <p role="alert">Không thể xuất văn bản. Hãy thử lại.</p>}
      </header>
      {trangThai === 'Đã thu hồi' ? (
        <p role="status" className="bg-rose-50 p-5 text-sm font-semibold text-rose-800">
          Văn bản đã thu hồi, không còn hiệu lực. Xem bản gốc trong lịch sử phát hành.
        </p>
      ) : !xemA4 ? (
        <article className="em-reading-view bg-white px-4 py-4 text-sm leading-relaxed phong-toi:bg-phong-mat">
          {!coTieuDeTrongNoiDung && (
            <>
              <p className="text-xs font-medium uppercase text-slate-500 phong-toi:text-phong-chu-phu">
                {tenLoai}
              </p>
              <h5 className="mb-3 mt-1 break-words font-bold">{tieuDeVanBan}</h5>
            </>
          )}
          {thongTin.length > 0 && (
            <dl className="mb-4 border-b border-slate-200 pb-3 text-xs phong-toi:border-phong-vien">
              {thongTin.map(([nhan, giaTri]) => (
                <div key={nhan} className="flex flex-wrap gap-x-2 py-0.5">
                  <dt className="font-semibold">{nhan}:</dt>
                  <dd className="break-words">{giaTri}</dd>
                </div>
              ))}
            </dl>
          )}
          {trangThai === 'Đã thu hồi' && (
            <p className="mb-3 border border-red-200 p-2 text-sm font-semibold text-red-800">
              Văn bản đã thu hồi, không còn hiệu lực.
            </p>
          )}
          <NoiDungSoanThao noiDung={noiDung || 'Chưa có nội dung văn bản.'} />
        </article>
      ) : (
        <div className="vung-giay-a4 px-2 py-3 sm:px-4 sm:py-5">
          {hienViTriDau && (
            <p className="mx-auto mb-3 max-w-[210mm] rounded-md border border-red-200 phong-toi:border-phong-vien-do bg-red-50 phong-toi:bg-phong-nhan-do px-3 py-2 text-xs text-red-900 phong-toi:text-phong-do">
              Vị trí tham khảo cho văn bản giấy. Dấu treo dùng khi cơ quan có quy định.
            </p>
          )}
          <div className="giay-a4 [color-scheme:light] bg-white shadow-sm ring-1 ring-slate-200">
            <article className="noi-dung-giay-a4 leading-relaxed">
              <header className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-4 text-center font-bold leading-snug">
                <div className="relative min-w-0">
                  {tenCoQuan && <p className="break-words uppercase">{tenCoQuan}</p>}
                  {hienViTriDau && (
                    <span className="relative -left-2 mt-1 inline-flex rounded-full border border-dashed border-red-700 px-2 py-1 text-[0.72em] font-normal text-red-800">
                      Vị trí dấu treo
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                  <p className="mt-1 inline-block border-b border-current pb-1">
                    Độc lập - Tự do - Hạnh phúc
                  </p>
                  {ngayHienThi && (
                    <p className="mt-3 font-normal italic">
                      {[diaDanh, ngayHienThi].filter(Boolean).join(', ')}
                    </p>
                  )}
                </div>
              </header>
              <header className="mb-5 mt-7 text-center">
                {!coTieuDeTrongNoiDung && (
                  <>
                    <p className="font-bold uppercase">{tenLoai}</p>
                    <h5 className="mt-1 break-words font-bold">{tieuDeVanBan}</h5>
                  </>
                )}
                {(trangThai === 'Đã thu hồi' || trangThai?.startsWith('Hiện hành · Bản')) && (
                  <p className="mt-2 text-sm font-semibold">{trangThai}</p>
                )}
              </header>
              {thongTin.length > 0 && (
                <dl className="mb-4 space-y-1.5">
                  {thongTin.map(([nhan, giaTri]) => (
                    <div key={nhan} className="flex flex-wrap gap-x-1.5">
                      <dt className="font-bold">{nhan}</dt>
                      <dd className="min-w-0 break-words">{giaTri}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <NoiDungSoanThao noiDung={noiDung || 'Chưa có nội dung văn bản.'} />
              {!coChuKyTrongNoiDung && (
                <footer className="ml-auto mt-8 w-full max-w-52 text-center">
                  <p className="font-bold">Chủ trì cuộc họp</p>
                  <div className="relative mx-auto mt-2 flex h-12 w-28 items-end justify-center border-b border-slate-300 text-[0.72em] italic text-slate-600">
                    Vị trí ký
                    {hienViTriDau && (
                      <span className="absolute -left-[12%] bottom-1 flex aspect-square w-[45%] items-center justify-center rounded-full border border-dashed border-red-700 bg-red-50/90 px-1 text-center leading-tight not-italic text-red-800">
                        Vị trí dấu
                      </span>
                    )}
                  </div>
                  {tenNguoiKy && <p className="mt-2 break-words font-bold">{tenNguoiKy}</p>}
                </footer>
              )}
            </article>
          </div>
        </div>
      )}
    </section>
  )
}
