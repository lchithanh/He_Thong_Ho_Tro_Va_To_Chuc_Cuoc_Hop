import Search from 'lucide-react/dist/esm/icons/search.mjs'
import { khopTuKhoa } from '../../components/giaoDienPhongHop.js'

export default function TimKiemChucNang({ cacMuc, tuKhoa, setTuKhoa, oTimKiem, denMuc }) {
  return (
    <div className="em-search min-w-0">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const ketQua = cacMuc.find(({ ten }) => khopTuKhoa(ten, tuKhoa))
          if (tuKhoa.trim() && ketQua) denMuc(ketQua.id)
        }}
      >
        <Search size={16} aria-hidden="true" />
        <input
          ref={oTimKiem}
          type="search"
          aria-label="Tìm chức năng"
          placeholder="Tìm chức năng…"
          value={tuKhoa}
          aria-keyshortcuts="Control+K Meta+K"
          onChange={(event) => setTuKhoa(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setTuKhoa('')
          }}
        />
        <kbd className="em-search-shortcut" aria-hidden="true">
          Ctrl K
        </kbd>
      </form>
      {tuKhoa.trim() && (
        <div className="em-search-results">
          {cacMuc
            .filter(({ ten }) => khopTuKhoa(ten, tuKhoa))
            .map(({ id, ten }) => (
              <button
                type="button"
                className="focus-visible:outline-2 focus-visible:outline-blue-600"
                key={id}
                onClick={() => denMuc(id)}
              >
                {ten}
              </button>
            ))}
          {!cacMuc.some(({ ten }) => khopTuKhoa(ten, tuKhoa)) && <p>Không tìm thấy chức năng.</p>}
        </div>
      )}
    </div>
  )
}
