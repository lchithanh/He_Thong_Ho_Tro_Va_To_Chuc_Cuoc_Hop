import { useEffect, useId, useRef } from 'react'
import Search from 'lucide-react/dist/esm/icons/search.mjs'
import X from 'lucide-react/dist/esm/icons/x.mjs'

export function TieuDeTrang({ ten, moTa, children }) {
  return (
    <header data-giao-dien={import.meta.env.DEV ? 'pages/quan-tri/GiaoDienQuanTri.jsx' : undefined} className="adm-page-title flex flex-wrap items-center justify-between gap-[13px]">
      <div><h1>{ten}</h1>{moTa && <p>{moTa}</p>}</div>
      {children}
    </header>
  )
}

export function TimKiem({ tuKhoa, onDoi, nhan = 'Tìm kiếm' }) {
  return (
    <label data-giao-dien={import.meta.env.DEV ? 'pages/quan-tri/GiaoDienQuanTri.jsx' : undefined} className="adm-search flex w-[min(100%,290px)] items-center gap-2 rounded-lg border border-[var(--adm-line)] bg-white px-2.5 text-[var(--adm-muted)]">
      <Search size={17} aria-hidden="true" />
      <input type="search" aria-label={nhan} placeholder={nhan} value={tuKhoa}
        onChange={(event) => onDoi(event.target.value)} />
    </label>
  )
}

export function TrangThai({ ten, mau = 'xam' }) {
  return <span className="adm-status" data-mau={mau}>{ten}</span>
}

export function PhanHoi({ loi, thongBao, onTaiLai }) {
  return (
    <>
      {loi && <div data-giao-dien={import.meta.env.DEV ? 'pages/quan-tri/GiaoDienQuanTri.jsx' : undefined} className="adm-feedback m-0 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg border border-transparent px-3 py-[9px] adm-error">
        <span role="alert">{loi}</span>
        {onTaiLai && <button type="button" onClick={onTaiLai}>Thử lại</button>}
      </div>}
      {thongBao && <p role="status" className="adm-feedback m-0 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg border border-transparent px-3 py-[9px] adm-success">{thongBao}</p>}
    </>
  )
}

export function NganChinhSua({ tieuDe, moTa, dangLuu, onDong, oGiua = false, children }) {
  const cuaSo = useRef(null)
  const id = useId()

  useEffect(() => {
    const dialog = cuaSo.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog data-giao-dien={import.meta.env.DEV ? 'pages/quan-tri/GiaoDienQuanTri.jsx' : undefined} ref={cuaSo} className={oGiua ? 'adm-drawer adm-dialog' : 'adm-drawer'} aria-labelledby={id}
      onCancel={(event) => { event.preventDefault(); if (!dangLuu) onDong() }}>
      <header>
        <div>
          <h2 id={id}>{tieuDe}</h2>
          {moTa && <p>{moTa}</p>}
        </div>
        <button type="button" className="adm-icon-btn" disabled={dangLuu} onClick={onDong} aria-label="Đóng">
          <X size={20} />
        </button>
      </header>
      <div className="adm-drawer-body">{children}</div>
    </dialog>
  )
}
