export default function NoiDungPhanHoi({ phanHoi, onChinhSua }) {
  const biTraLai = phanHoi.trangThai === 'TRA_LAI'
  return (
    <section className={`space-y-2 rounded-xl border p-4 text-sm ${biTraLai
      ? 'border-amber-200 bg-amber-50 text-amber-950' : 'border-slate-200 bg-slate-50 text-slate-900'}`}>
      <p className="font-semibold">{biTraLai ? 'Yêu cầu chỉnh sửa kế hoạch' : 'Phản hồi xử lý kế hoạch'}</p>
      <p className="whitespace-pre-wrap break-words"><strong>{biTraLai ? 'Nội dung cần chỉnh sửa:' : 'Lý do:'}</strong> {phanHoi.lyDo || 'Chưa có lý do được ghi nhận.'}</p>
      <p className="text-xs opacity-80">
        {[phanHoi.nguoiXuLy, phanHoi.thoiGian && new Date(phanHoi.thoiGian).toLocaleString('vi-VN')].filter(Boolean).join(' · ')}
      </p>
      {biTraLai && onChinhSua && (
        <button type="button" onClick={onChinhSua}
          className="rounded-lg bg-amber-900 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800">
          Chỉnh sửa kế hoạch
        </button>
      )}
    </section>
  )
}
