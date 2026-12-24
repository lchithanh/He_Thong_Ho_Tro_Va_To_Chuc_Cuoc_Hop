export default function NhapXuatWord({
  xuatDocxDangSoan,
  dangLuu,
  docxDuocChon,
  dangDocx,
  dangTrinh,
  loiDocx,
  docxDoiChieu,
  xacNhanNhapDocx,
  nutDangLuu,
  setDocxDoiChieu,
}) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Nhập / xuất Word</h3>
        <button
          type="button"
          onClick={xuatDocxDangSoan}
          disabled={dangLuu}
          className="rounded-lg border px-3 py-2 text-sm font-semibold"
        >
          Xuất bản đang soạn (.docx)
        </button>
      </div>
      <label className="block text-sm">
        Chọn DOCX thư ký đã biên tập
        <input
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={docxDuocChon}
          disabled={dangDocx || dangLuu || dangTrinh}
          className="mt-1 block w-full text-sm"
        />
      </label>
      {dangDocx && (
        <p role="status" className="text-sm text-slate-500">
          Đang đọc DOCX và đối chiếu nội dung…
        </p>
      )}
      {loiDocx && (
        <p role="alert" className="text-sm text-red-700">
          {loiDocx}
        </p>
      )}
      {docxDoiChieu && (
        <div className="space-y-2 rounded-md bg-slate-50 p-3 text-sm phong-toi:bg-phong-mat-noi">
          <strong>Đối chiếu file: {docxDoiChieu.tenFile}</strong>
          <p>
            {docxDoiChieu.thayDoi.khongDoi
              ? 'Không phát hiện khác biệt văn bản.'
              : 'Phát hiện ' +
                docxDoiChieu.thayDoi.them.length +
                ' dòng bổ sung và ' +
                docxDoiChieu.thayDoi.xoa.length +
                ' dòng bị xóa/thay thế.'}
          </p>
          {!!docxDoiChieu.thayDoi.them.length && (
            <div>
              <p className="font-semibold text-emerald-700">Nội dung bổ sung</p>
              {docxDoiChieu.thayDoi.them.slice(0, 20).map((line, i) => (
                <p key={i} className="whitespace-pre-wrap">
                  + {line}
                </p>
              ))}
            </div>
          )}
          {!!docxDoiChieu.thayDoi.xoa.length && (
            <div>
              <p className="font-semibold text-rose-700">Nội dung bị xóa/thay thế</p>
              {docxDoiChieu.thayDoi.xoa.slice(0, 20).map((line, i) => (
                <p key={i} className="whitespace-pre-wrap">
                  − {line}
                </p>
              ))}
            </div>
          )}
          <p className="text-xs text-amber-700">
            Đây là đối chiếu văn bản theo dòng, không phải xác nhận tính đúng đắn của dữ kiện. Hệ
            thống vẫn kiểm tra riêng các khối BQ/BC khi trình duyệt.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={xacNhanNhapDocx}
              disabled={dangLuu || dangTrinh}
              className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {nutDangLuu === 'docx'
                ? 'Đang lưu phiên bản…'
                : 'Xác nhận cập nhật thành phiên bản mới'}
            </button>
            <button
              type="button"
              onClick={() => setDocxDoiChieu(null)}
              disabled={dangLuu}
              className="rounded-lg border px-3 py-2 text-sm"
            >
              Hủy file này
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
