import ChevronDown from 'lucide-react/dist/esm/icons/chevron-down.mjs'
import PanelLeftClose from 'lucide-react/dist/esm/icons/panel-left-close.mjs'
import PanelLeftOpen from 'lucide-react/dist/esm/icons/panel-left-open.mjs'
import NutDieuHuong from './NutDieuHuong.jsx'
import { MUC_TONG_QUAN } from './mucTongQuan.js'

export default function ThanhBen({
  moDieuHuong,
  dongKhiNhanEscape,
  thuGon,
  setThuGon,
  mucDangChon,
  denMuc,
  nhomMenu,
  nhomThuGon,
  setNhomThuGon,
  soMuc,
}) {
  return (
    <aside className={`em-sidebar ${moDieuHuong ? 'em-sidebar-open' : ''}`}>
      <nav id="dieu-huong-chinh" aria-label="Điều hướng chính" onKeyDown={dongKhiNhanEscape}>
        <div className="em-nav-home">
          <div className="em-nav-caption">
            <span>Tổng quan</span>
            <button
              type="button"
              className="em-header-action em-nav-toggle focus-visible:outline-2 focus-visible:outline-blue-600"
              aria-label={thuGon ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
              aria-controls="dieu-huong-chinh"
              aria-pressed={thuGon}
              onClick={() => setThuGon((hienTai) => !hienTai)}
            >
              {thuGon ? (
                <PanelLeftOpen size={18} aria-hidden="true" />
              ) : (
                <PanelLeftClose size={18} aria-hidden="true" />
              )}
            </button>
          </div>
          <NutDieuHuong
            muc={MUC_TONG_QUAN}
            dangChon={mucDangChon === MUC_TONG_QUAN.id}
            onChon={denMuc}
          />
        </div>
        <div className="em-nav-groups">
          {nhomMenu.map(({ id, ten, muc }) => {
            const coMucDangChon = muc.some((mucMenu) => mucMenu.id === mucDangChon)
            const mocThuGon = nhomThuGon[id]
            const anNhom = mocThuGon !== undefined && (!coMucDangChon || mocThuGon === mucDangChon)
            return (
              <div key={id} className="em-nav-section" data-active={coMucDangChon || undefined}>
                <button
                  type="button"
                  className="em-nav-group focus-visible:outline-2 focus-visible:outline-blue-600"
                  aria-expanded={!anNhom}
                  aria-controls={`menu-${id}`}
                  onClick={() =>
                    setNhomThuGon((hienTai) => ({
                      ...hienTai,
                      [id]: anNhom ? undefined : mucDangChon,
                    }))
                  }
                >
                  <span>{ten}</span>
                  <ChevronDown size={15} aria-hidden="true" />
                </button>
                <ul id={`menu-${id}`} className="em-nav-items" data-collapsed={anNhom || undefined}>
                  {muc.map((mucMenu) => (
                    <li key={mucMenu.id}>
                      <NutDieuHuong
                        muc={mucMenu}
                        dangChon={mucDangChon === mucMenu.id}
                        onChon={denMuc}
                        so={soMuc[mucMenu.id]}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </nav>
    </aside>
  )
}
