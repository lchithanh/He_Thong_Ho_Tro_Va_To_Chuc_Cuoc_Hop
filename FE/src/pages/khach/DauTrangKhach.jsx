export default function DauTrangKhach({ token, online, tai, ban, id, thoat }) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-6 py-4">
        <strong className="text-xl text-emerald-900">eMeeting</strong>
        <span className="text-sm text-slate-600">Cổng khách mời</span>
        {token && (
          <span className="text-xs text-slate-600" role="status">
            {online ? '● Trực tuyến' : 'Đồng bộ định kỳ'}
          </span>
        )}
        <div className="ml-auto flex gap-4 text-sm font-semibold text-emerald-800">
          {token ? (
            <>
              <button onClick={tai} disabled={ban}>
                {id ? '← Danh sách cuộc họp' : 'Tải lại'}
              </button>
              <button onClick={thoat}>Đăng xuất</button>
            </>
          ) : (
            <a href="/">Đăng nhập nội bộ</a>
          )}
        </div>
      </div>
    </header>
  )
}
