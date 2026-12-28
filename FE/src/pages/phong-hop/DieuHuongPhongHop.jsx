export default function DieuHuongPhongHop({
  cacNhom,
  nhomHienTai,
  chonNhom,
  mucQuyetDinh,
  soViec,
}) {
  function demSoViec(id) {
    if (id !== 'quyet-dinh') return soViec[id] || 0
    let tong = 0
    for (const muc of mucQuyetDinh) tong += soViec[muc.id] || 0
    return tong
  }

  function diChuyen(event, viTri) {
    const soMuc = cacNhom.length
    let dich
    switch (event.key) {
      case 'ArrowRight':
        dich = (viTri + 1) % soMuc
        break
      case 'ArrowLeft':
        dich = (viTri + soMuc - 1) % soMuc
        break
      case 'Home':
        dich = 0
        break
      case 'End':
        dich = soMuc - 1
        break
      default:
        return
    }
    event.preventDefault()
    chonNhom(cacNhom[dich].id)
    event.currentTarget.parentElement.children[dich].focus()
  }

  return (
    <nav aria-label="Các khu vực phòng họp" className="em-live-tabs" role="tablist">
      {cacNhom.map(({ id, ten, Icon }, i) => {
        const soLuong = demSoViec(id)
        return (
          <button
            key={id}
            id={`phong-hop-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={nhomHienTai === id}
            aria-controls="noi-dung-muc-phong-hop"
            tabIndex={nhomHienTai === id ? 0 : -1}
            onKeyDown={(event) => diChuyen(event, i)}
            onClick={() => chonNhom(id)}
            className="em-live-tab"
          >
            <Icon size={15} aria-hidden="true" />
            {ten}
            {soLuong > 0 && <span className="em-view-badge">{soLuong}</span>}
          </button>
        )
      })}
    </nav>
  )
}
