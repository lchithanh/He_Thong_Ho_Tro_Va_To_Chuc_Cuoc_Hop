import { taoUrl } from './dieuHuongUrl.js'
import { dinhDangNgayGio } from '../utils/thoiGianCuocHop.js'

export function NoiDungTongQuan({
  hopVuaKetThuc,
  setHopVuaKetThuc,
  ghiChuCucBo,
  setLoiSaoChepNhap,
  loiSaoChepNhap,
  setHoSoDangXem,
}) {
  return (
    <section
      aria-label="Cuộc họp vừa kết thúc"
      className="rounded-xl border border-blue-200 phong-toi:border-phong-vien-xanh bg-blue-50 phong-toi:bg-phong-nhan-xanh p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="font-semibold">
          Cuộc họp «{hopVuaKetThuc.tieuDe}» đã kết thúc.
        </p>
        <button type="button" className="text-xs underline" onClick={() => setHopVuaKetThuc(null)}>
          Ẩn thông báo
        </button>
      </div>
      <p className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">
        {dinhDangNgayGio(hopVuaKetThuc.thoiGianKetThucThucTe)}
      </p>
      <a
        href={taoUrl({ loai: 'phong', id: hopVuaKetThuc.cuocHopId, tab: 'luu-tru' })}
        className="mt-2 inline-block text-sm font-semibold text-blue-900 underline phong-toi:text-phong-xanh"
      >
        Hồ sơ và tài liệu cuộc họp
      </a>
      {hopVuaKetThuc.laThuKyToChuc && (
        <p className="mt-2 text-sm">
          Hồ sơ đã chuyển sang giai đoạn sau họp. Ghi chú đã lưu, điểm danh, kết quả đã chốt và nháp
          AI (nếu có) sẵn sàng để đối chiếu.
        </p>
      )}
      {ghiChuCucBo && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
        >
          <p>
            Cuộc họp kết thúc khi bạn còn ghi chú chưa lưu trên trình duyệt. Nội dung này không nằm
            trong hồ sơ chính thức.
          </p>
          <details>
            <summary className="cursor-pointer">Xem nội dung chưa lưu</summary>
            <p className="whitespace-pre-wrap">
              {ghiChuCucBo.nguoi || 'Chưa chỉ định'}: {ghiChuCucBo.noiDung}
            </p>
          </details>
          <button
            type="button"
            className="font-semibold underline"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  (ghiChuCucBo.nguoi || 'Chưa chỉ định') + ': ' + ghiChuCucBo.noiDung,
                )
                setLoiSaoChepNhap('Đã sao chép. Hãy kiểm tra trước khi bổ sung vào biên bản.')
              } catch {
                setLoiSaoChepNhap('Không sao chép được, hãy chọn nội dung thủ công.')
              }
            }}
          >
            Sao chép ghi chú chưa lưu
          </button>
          {loiSaoChepNhap && <p role="status">{loiSaoChepNhap}</p>}
        </div>
      )}
      {(hopVuaKetThuc.laChuTri || hopVuaKetThuc.laThuKyToChuc) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            ['bien-ban', hopVuaKetThuc.laThuKyToChuc ? 'Soạn biên bản' : 'Xem biên bản'],
            ['ket-luan', hopVuaKetThuc.laThuKyToChuc ? 'Soạn kết luận' : 'Xem kết luận'],
          ].map(([tab, ten]) => (
            <button
              type="button"
              key={tab}
              className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-900 hover:bg-blue-100 phong-toi:border-phong-vien-xanh phong-toi:text-phong-xanh phong-toi:hover:bg-phong-mat-noi"
              onClick={() =>
                setHoSoDangXem({
                  id: hopVuaKetThuc.cuocHopId,
                  tab,
                  chiXem: !hopVuaKetThuc.laThuKyToChuc,
                })
              }
            >
              {ten}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
