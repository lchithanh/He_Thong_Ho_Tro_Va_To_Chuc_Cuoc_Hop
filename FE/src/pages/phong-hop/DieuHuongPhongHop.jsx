export default function DieuHuongPhongHop({
  cacNhom,
  nhomHienTai,
  chonNhom,
  mucQuyetDinh,
  soViec,
}) {
  return (
    <nav aria-label="Các khu vực phòng họp" className="em-live-tabs" role="tablist">
      {cacNhom.map(({ id, ten, Icon }, i) => (
        <button
          key={id}
          id={`phong-hop-tab-${id}`}
          type="button"
          role="tab"
          aria-selected={nhomHienTai === id}
          aria-controls="noi-dung-muc-phong-hop"
          tabIndex={nhomHienTai === id ? 0 : -1}
          onKeyDown={(event) => {
            const next =
              event.key === 'ArrowRight'
                ? (i + 1) % cacNhom.length
                : event.key === 'ArrowLeft'
                  ? (i + cacNhom.length - 1) % cacNhom.length
                  : event.key === 'Home'
                    ? 0
                    : event.key === 'End'
                      ? cacNhom.length - 1
                      : null
            if (next === null) return
            event.preventDefault()
            chonNhom(cacNhom[next].id)
            event.currentTarget.parentElement?.children[next]?.focus({ preventScroll: true })
          }}
          onClick={() => chonNhom(id)}
          className="em-live-tab"
        >
          <Icon size={15} aria-hidden="true" />
          {ten}
          {(id === 'quyet-dinh'
            ? mucQuyetDinh.reduce((n, m) => n + (soViec[m.id] || 0), 0)
            : soViec[id] || 0) > 0 && (
            <span className="em-view-badge">
              {id === 'quyet-dinh'
                ? mucQuyetDinh.reduce((n, m) => n + (soViec[m.id] || 0), 0)
                : soViec[id]}
            </span>
          )}
        </button>
      ))}
    </nav>
  )
}
