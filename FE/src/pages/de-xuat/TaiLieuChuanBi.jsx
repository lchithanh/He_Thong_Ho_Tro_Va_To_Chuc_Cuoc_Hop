import TepHoSo from '../../components/TepHoSo.jsx'
import ListChecks from 'lucide-react/dist/esm/icons/list-checks.mjs'
import Paperclip from 'lucide-react/dist/esm/icons/paperclip.mjs'
import { TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_TRUONG } from '../../components/lopBieuMau.js'

export default function TaiLieuChuanBi({
  LOP_NHOM,
  dangGui,
  mauSaoChep,
  chonTepDeXuat,
  LOP_PHU,
  tepDeXuat,
  setTepDeXuat,
}) {
  return (
    <section className={LOP_NHOM} aria-label="Tài liệu chuẩn bị">
      <TieuDeHoSo Icon={ListChecks} cap="h2">
        Tài liệu chuẩn bị
      </TieuDeHoSo>
      <fieldset disabled={dangGui} className="space-y-3">
        <label className="block text-sm font-medium">
          Yêu cầu chuẩn bị trước
          <textarea
            className={LOP_TRUONG}
            name="yeuCauChuanBi"
            rows={2}
            maxLength={4000}
            defaultValue={mauSaoChep?.yeuCauChuanBi ?? ''}
            placeholder="Ghi rõ đơn vị hoặc cá nhân chuẩn bị và tài liệu cần gửi"
          />
        </label>
        <label className="block text-sm font-semibold">
          <span className="inline-flex items-center gap-2">
            <Paperclip size={16} aria-hidden="true" /> Tệp liên quan
          </span>
          <input
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.xls,.xlsx"
            onChange={chonTepDeXuat}
            className={
              LOP_TRUONG +
              ' file:mr-3 file:rounded file:border-0 file:bg-blue-50 file:px-2 file:py-1 file:text-blue-900'
            }
          />
        </label>
        <p className={LOP_PHU}>PDF, Word, Excel · tối đa 10 MB mỗi tệp, tổng dưới 12 MB.</p>
        {tepDeXuat.length > 0 && (
          <ul className="space-y-2">
            {tepDeXuat.map((tep, i) => (
              <li
                key={`${tep.name}-${tep.lastModified}-${i}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <TepHoSo
                    file={tep}
                    ten={tep.name}
                    tomTat={<span className="wrap-anywhere text-sm">{tep.name}</span>}
                  />
                </div>
                <button
                  type="button"
                  aria-label={`Bỏ tệp ${tep.name}`}
                  className="text-sm font-semibold text-rose-800 hover:underline"
                  onClick={() => setTepDeXuat((ds) => ds.filter((_, viTri) => viTri !== i))}
                >
                  Bỏ tệp
                </button>
              </li>
            ))}
          </ul>
        )}
      </fieldset>
    </section>
  )
}
