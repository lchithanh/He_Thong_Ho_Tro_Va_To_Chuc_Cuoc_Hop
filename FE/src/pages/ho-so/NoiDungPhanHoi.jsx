export default function NoiDungPhanHoi({ phanHoi, onChinhSua }) {
  const daMoLai = phanHoi.trangThai === 'MO_LAI'
  const biTraLai = phanHoi.trangThai === 'TRA_LAI'
  const biTuChoi = phanHoi.trangThai === 'TU_CHOI'
  return (
    <section
      className={`space-y-2 rounded-xl border p-4 text-sm ${
        biTuChoi
          ? 'border-red-200 bg-red-50 text-red-950'
          : biTraLai || daMoLai
            ? 'border-amber-200 bg-amber-50 text-amber-950'
            : 'border-slate-200 bg-slate-50 text-slate-900'
      }`}
    >
      <p className="font-semibold">
        {daMoLai
          ? 'Đã cho phép mở lại hồ sơ'
          : biTraLai
            ? 'Yêu cầu chỉnh sửa kế hoạch'
            : biTuChoi
              ? 'Hồ sơ đã bị từ chối và đóng'
              : 'Phản hồi xử lý kế hoạch'}
      </p>
      <p className="whitespace-pre-wrap break-words">
        <strong>
          {biTraLai ? 'Nội dung cần chỉnh sửa:' : daMoLai ? 'Ý kiến cho phép mở lại:' : 'Lý do:'}
        </strong>{' '}
        {phanHoi.lyDo || 'Chưa có lý do được ghi nhận.'}
      </p>
      <p className="text-xs opacity-80">
        {[phanHoi.nguoiXuLy, phanHoi.thoiGian && new Date(phanHoi.thoiGian).toLocaleString('vi-VN')]
          .filter(Boolean)
          .join(' · ')}
      </p>
      {biTuChoi && (
        <p>Hồ sơ không được chỉnh sửa hoặc trình lại khi chưa có quyết định cho phép mở lại.</p>
      )}
      {daMoLai && (
        <p>Quyết định từ chối cũ vẫn được lưu. Lịch đã đóng không được khôi phục tự động.</p>
      )}
      {(biTraLai || daMoLai) && onChinhSua && (
        <button
          type="button"
          onClick={onChinhSua}
          className="rounded-lg bg-amber-900 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
        >
          Chỉnh sửa kế hoạch
        </button>
      )}
    </section>
  )
}
