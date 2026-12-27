import { useRef, useState } from 'react'
import {
  gioiHanTyLe,
  tyLeTuConTro,
  tyLeTuPhim,
  TY_LE_MIN,
  TY_LE_MAX,
} from '../thu-ky/tyLeChiaVanBan.js'
import '../../style/VanBanWorkspace.css'

/** Không unmount vùng soạn hoặc xem trước khi thay đổi kích thước. */
export default function ChiaKhungVanBan({
  children,
  className = '',
  haiCot = true,
  daoCot = false,
  tyLeMacDinh = 60,
  khoaLuu = 'van-ban',
}) {
  const khoa = 'emeeting:chia-van-ban:' + khoaLuu
  const [tyLe, setTyLe] = useState(() => {
    try {
      const daLuu = localStorage.getItem(khoa)
      return daLuu === null ? tyLeMacDinh : gioiHanTyLe(Number(daLuu), tyLeMacDinh)
    } catch {
      return tyLeMacDinh
    }
  })
  const [dangKeo, setDangKeo] = useState(false)
  const grid = useRef(null)
  const conTro = useRef(null)
  const tyLeHienTai = useRef(tyLe)

  function luuTyLe(giaTri) {
    try {
      localStorage.setItem(khoa, String(giaTri))
    } catch {
      /* vẫn dùng được khi storage bị chặn */
    }
  }

  function capNhat(giaTri, luu = false) {
    tyLeHienTai.current = giaTri
    setTyLe(giaTri)
    if (luu) luuTyLe(giaTri)
  }

  function batDau(event) {
    if (!event.isPrimary || event.button !== 0 || conTro.current) return
    const rect = event.currentTarget.getBoundingClientRect()
    conTro.current = { id: event.pointerId, lech: event.clientX - (rect.left + rect.width / 2) }
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.focus({ preventScroll: true })
    setDangKeo(true)
    event.preventDefault()
  }

  function diChuyen(event) {
    if (conTro.current?.id !== event.pointerId || !grid.current) return
    const rect = grid.current.getBoundingClientRect()
    const css = getComputedStyle(grid.current)
    const leTrai = parseFloat(css.paddingLeft) + parseFloat(css.borderLeftWidth)
    const lePhai = parseFloat(css.paddingRight) + parseFloat(css.borderRightWidth)
    capNhat(
      tyLeTuConTro(
        event.clientX - conTro.current.lech,
        rect.left + leTrai,
        rect.width - leTrai - lePhai,
        event.currentTarget.getBoundingClientRect().width,
        tyLeMacDinh,
      ),
    )
  }

  function ketThuc(event) {
    if (conTro.current?.id !== event.pointerId) return
    conTro.current = null
    setDangKeo(false)
    luuTyLe(tyLeHienTai.current)
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId)
  }

  function banPhim(event) {
    const moi = tyLeTuPhim(event.key, tyLeHienTai.current, tyLeMacDinh, event.shiftKey)
    if (moi === null) return
    event.preventDefault()
    capNhat(moi, true)
  }

  return (
    <div className="em-split-container">
      <div
        ref={grid}
        className={
          className +
          ' em-split' +
          (haiCot ? ' em-split-active' : '') +
          (daoCot ? ' em-split-reverse' : '') +
          (dangKeo ? ' em-split-dragging' : '')
        }
        style={{ '--em-split-left': tyLe + 'fr', '--em-split-right': 100 - tyLe + 'fr' }}
      >
        {children}
        <div
          className="em-split-handle"
          role="separator"
          aria-label="Thay đổi chiều rộng hai vùng văn bản"
          aria-orientation="vertical"
          aria-valuemin={TY_LE_MIN}
          aria-valuemax={TY_LE_MAX}
          aria-valuenow={tyLe}
          aria-valuetext={'Vùng trái ' + tyLe + '%, vùng phải ' + (100 - tyLe) + '%'}
          tabIndex={haiCot ? 0 : -1}
          hidden={!haiCot}
          title="Kéo sang trái/phải để đổi chiều rộng. Nhấp đúp để đặt lại."
          onPointerDown={batDau}
          onPointerMove={diChuyen}
          onPointerUp={ketThuc}
          onPointerCancel={ketThuc}
          onLostPointerCapture={ketThuc}
          onKeyDown={banPhim}
          onDoubleClick={() => capNhat(tyLeMacDinh, true)}
        >
          <span aria-hidden="true">⋮</span>
        </div>
      </div>
    </div>
  )
}
