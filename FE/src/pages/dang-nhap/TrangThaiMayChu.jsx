export default function TrangThaiMayChu({ trangThai, thuLai }) {
  if (trangThai === 'SAN_SANG') return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-4 rounded-xl border border-blue-200 bg-blue-50 p-3.5 text-sm text-blue-900"
    >
      {trangThai === 'HET_HAN' ? (
        <>
          <p>Chưa kết nối được máy chủ. Hãy kiểm tra kết nối và thử lại.</p>
          <button
            type="button"
            onClick={thuLai}
            className="mt-2 font-semibold underline"
          >
            Kiểm tra lại
          </button>
        </>
      ) : (
        <>
          <p className="font-semibold">
            {trangThai === 'KIEM_TRA' ? 'Đang kiểm tra kết nối…' : 'Đang chờ máy chủ khởi động…'}
          </p>
          <p className="mt-1">
            Bạn có thể nhập tài khoản và mật khẩu trong lúc chờ.
          </p>
        </>
      )}
    </div>
  )
}
