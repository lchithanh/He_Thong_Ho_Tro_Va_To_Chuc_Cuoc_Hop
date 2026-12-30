import NhapTuDong from '../van-ban/NhapTuDong.jsx'
import { useRef } from 'react'
import { useSoanBienBan } from './useSoanBienBan.js'
import { TEN_TRANG_THAI } from './hienThiBienBan.js'
import { NoiDungBienBanDaLuu } from './NoiDungBienBanDaLuu.jsx'
import { LOP_TRUONG_BIEU_MAU_TOI as LOP_TRUONG } from '../../components/giao-dien/quyChuanGiaoDien.js'
import TrinhSoanThaoBienBan from './TrinhSoanThaoBienBan.jsx'
import TroLyBienBan from './TroLyBienBan.jsx'
import KetQuaBoPhieu from './KetQuaBoPhieu.jsx'
import NhapXuatWord from './NhapXuatWord.jsx'
import { ChoDuLieu } from '../../components/TrangThaiCho.jsx'
import SoSanhPhienBan from '../../components/SoSanhPhienBan.jsx'
import HieuLucVanBan from '../../components/HieuLucVanBan.jsx'
import { nhanHieuLuc } from '../../components/nhanHieuLuc.js'
import SoanThaoVanBan, { NoiDungSoanThao } from '../../components/SoanThaoVanBan.jsx'
import PhatHanhKemTep from '../../components/PhatHanhKemTep.jsx'
import BanXemTruocVanBan from '../van-ban/BanXemTruocVanBan.jsx'
import KhongGianVanBan from '../van-ban/KhongGianVanBan.jsx'
import ChiaKhungVanBan from '../van-ban/ChiaKhungVanBan.jsx'
import BienBanDaPhatHanh from './BienBanDaPhatHanh.jsx'

export default function BienBanThuKy({ cuocHopId, tieuDeCuocHop, token, tenChuTri, onPhatHanh }) {
  const sidebarBB = useRef(null)
  const soan = useSoanBienBan({ sidebarBB, cuocHopId, tieuDeCuocHop, token, onPhatHanh })
  if (soan.bienBan?.trangThai === 'DA_PHAT_HANH')
    return (
      <BienBanDaPhatHanh
        key={cuocHopId}
        bienBan={soan.bienBan}
        cuocHopId={cuocHopId}
        token={token}
        tenChuTri={tenChuTri}
        phienBan={soan.phienBan}
        loiPhienBan={soan.loiPhienBan}
        ghiChuGoc={soan.ghiChu.ghiChuGoc}
        loiGhiChuGoc={soan.ghiChu.loiGhiChuGoc}
        lanTai={soan.lanTai}
        onTaiLai={() => {
          soan.setLanTai((n) => n + 1)
          soan.ghiChu.setLanTaiGhiChu((n) => n + 1)
        }}
        onTaiGhiChu={() => soan.ghiChu.setLanTaiGhiChu((n) => n + 1)}
      />
    )
  const dangSoanBB = soan.bienBan === null || (soan.dangSua && soan.coTheSua)
  const banXemBB = soan.bienBan !== undefined && (
    <BanXemTruocVanBan
      token={token}
      cheDoDoc
      tenLoai="Biên bản cuộc họp"
      tenNguoiKy={tenChuTri}
      tieuDe={
        dangSoanBB
          ? (soan.banNhapXemTruoc?.tieuDe ??
            soan.bienBan?.tieuDe ??
            `Biên bản cuộc họp: ${tieuDeCuocHop || cuocHopId}`.slice(0, 255))
          : (soan.bienBan?.hieuLuc?.tieuDe ?? soan.bienBan?.tieuDe ?? tieuDeCuocHop)
      }
      noiDung={
        dangSoanBB
          ? (soan.banNhapXemTruoc?.noiDung ?? soan.bienBan?.noiDungChinhThuc)
          : (soan.bienBan?.hieuLuc?.noiDung ?? soan.bienBan?.noiDungChinhThuc)
      }
      trangThai={nhanHieuLuc(soan.bienBan, TEN_TRANG_THAI[soan.bienBan?.trangThai] || 'Bản nháp')}
      ngayPhatHanh={soan.bienBan?.hieuLuc?.lichSu?.at(-1)?.thoiDiem ?? soan.bienBan?.ngayPhatHanh}
    />
  )
  return (
    <section className="min-w-0 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="sr-only">Biên bản cuộc họp</h3>
        {!soan.dangSua && (
          <button
            type="button"
            className="rounded-md border px-3 py-1.5 text-sm font-semibold"
            disabled={soan.dangLuu || soan.dangTrinh}
            onClick={() => soan.setLanTai((lan) => lan + 1)}
          >
            Làm mới trạng thái
          </button>
        )}
      </div>

      <KhongGianVanBan
        coCheDo
        tenLoai="Biên bản"
        trangThai={nhanHieuLuc(soan.bienBan, TEN_TRANG_THAI[soan.bienBan?.trangThai] || 'Bản nháp')}
        mucNguon={
          soan.bienBan === null || (soan.dangSua && soan.coTheSua)
            ? [
                ['ghi-chu-goc', 'Ghi chú gốc'],
                ['ket-qua', 'Kết quả bỏ phiếu'],
                ['trinh', 'Lưu / trình duyệt'],
                ...(soan.bienBanId ? [['lich-su', 'Lịch sử phiên bản']] : []),
              ]
            : soan.bienBanId
              ? [
                  ['thong-tin', 'Thông tin văn bản'],
                  ['tai-lieu', 'Tệp đính kèm'],
                  ...(soan.coTheSua ? [['trinh', 'Trình duyệt']] : []),
                  ['lich-su', 'Lịch sử phiên bản'],
                ]
              : []
        }
        anDieuHuong={dangSoanBB}
        banXem={dangSoanBB ? undefined : banXemBB}
      >
        {!dangSoanBB && (
          <details data-vb-muc="ghi-chu-goc" className="em-document-tools">
            <summary>Nhật ký ghi chú gốc · Chỉ đọc</summary>
            <p className="text-xs text-slate-500">
              Dữ liệu ghi nhận trong cuộc họp, không chỉnh sửa từ biên bản.
            </p>
            {soan.ghiChu.loiGhiChuGoc && <p role="alert">{soan.ghiChu.loiGhiChuGoc}</p>}
            {!soan.ghiChu.loiGhiChuGoc && soan.ghiChu.ghiChuGoc === null && <p>Đang tải…</p>}
            {soan.ghiChu.ghiChuGoc?.length === 0 && <p>Chưa có ghi chú.</p>}
            {soan.ghiChu.ghiChuGoc?.map((g) => (
              <article key={g.ghiChuId} className="border-b py-2 text-sm">
                <strong>{g.nguoiPhatBieu || 'Chưa chỉ định'}</strong>
                {g.chuDe && <p className="text-xs text-slate-500">{g.chuDe}</p>}
                <p className="whitespace-pre-wrap">{g.yKienChinh}</p>
                <p className="whitespace-pre-wrap">{g.noiDungChot}</p>
              </article>
            ))}
          </details>
        )}
        <HieuLucVanBan vanBan={soan.bienBan} token={token} cuocHopId={cuocHopId} loai="bien-ban" />
        {soan.loiTai && (
          <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">
            {soan.loiTai}
          </p>
        )}
        {soan.bienBan === undefined ? (
          !soan.loiTai && <ChoDuLieu>Đang tải biên bản…</ChoDuLieu>
        ) : soan.bienBan === null || (soan.dangSua && soan.coTheSua) ? (
          <form
            data-vb-muc="noi-dung"
            onSubmit={soan.xuLyLuu}
            onChange={(event) => soan.capNhatBanXemTruoc(event.currentTarget)}
            className="em-bb-form"
          >
            <NhapTuDong loai="bien-ban" hop={cuocHopId} xemTruoc={soan.capNhatBanXemTruoc} />
            <div className="em-bb-viewbar">
              <div role="group" aria-label="Bố cục soạn biên bản">
                {[
                  ['song-song', 'Hai cột'],
                  ['soan', 'Soạn rộng'],
                  ['xem', 'Đọc rộng'],
                ].map(([id, ten]) => (
                  <button
                    type="button"
                    key={id}
                    aria-pressed={soan.boCucBB === id}
                    onClick={() => {
                      soan.setBoCucBB(id)
                      if (id === 'xem') soan.setTabBB('xem-truoc')
                    }}
                  >
                    {ten}
                  </button>
                ))}
              </div>
              <div className="em-bb-quick">
                <button
                  type="button"
                  className="em-bb-ai-shortcut"
                  onClick={() => soan.moTabBB('ai')}
                >
                  {soan.troLy.dangTaoDuThaoAI
                    ? 'Đang tạo dự thảo…'
                    : soan.troLy.duThaoAI
                      ? 'Đã có dự thảo'
                      : soan.troLy.nhapTrongHop
                        ? '✦ Nháp AI đã lưu'
                        : '✦ Trợ lý AI'}
                </button>
                <button type="button" onClick={() => soan.moTabBB('nguon')}>
                  Công cụ &amp; nguồn
                </button>
              </div>
            </div>
            {soan.nguon.thongBaoGhiChu && (
              <p role="status" className="em-bb-notice">
                {soan.nguon.thongBaoGhiChu}
              </p>
            )}
            {soan.loiLuu && (
              <p role="alert" className="em-bb-notice em-bb-error">
                {soan.loiLuu}
              </p>
            )}
            <ChiaKhungVanBan
              className={'em-bb-grid em-bb-' + soan.boCucBB}
              haiCot={soan.boCucBB === 'song-song'}
              tyLeMacDinh={59}
              khoaLuu="bien-ban-soan"
            >
              <TrinhSoanThaoBienBan
                boCucBB={soan.boCucBB}
                bienBan={soan.bienBan}
                tieuDeCuocHop={tieuDeCuocHop}
                cuocHopId={cuocHopId}
                LOP_TRUONG={LOP_TRUONG}
                capNhatBanXemTruoc={soan.capNhatBanXemTruoc}
                dangSua={soan.dangSua}
              />
              <aside className="em-bb-sidebar" ref={sidebarBB} hidden={soan.boCucBB === 'soan'}>
                <div className="em-bb-tabs" role="group" aria-label="Công cụ hỗ trợ soạn biên bản">
                  {[
                    ['xem-truoc', 'Xem trước'],
                    ['ai', '✦ AI'],
                    ['nguon', 'Nguồn'],
                    ['ket-qua', 'Bỏ phiếu'],
                    ['docx', 'Word'],
                  ].map(([id, ten]) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={soan.tabBB === id}
                      onClick={() => {
                        soan.setTabBB(id)
                        if (soan.boCucBB === 'xem' && id !== 'xem-truoc')
                          soan.setBoCucBB('song-song')
                      }}
                    >
                      {ten}
                    </button>
                  ))}
                </div>
                <div className="em-bb-tool-body">
                  <div hidden={soan.tabBB !== 'xem-truoc'}>{banXemBB}</div>
                  <div hidden={soan.tabBB !== 'ai'}>
                    <TroLyBienBan
                      nhapTrongHop={soan.troLy.nhapTrongHop}
                      dungNhapTrongHop={soan.troLy.dungNhapTrongHop}
                      dangDungNhap={soan.troLy.dangDungNhap}
                      dangLuu={soan.dangLuu}
                      dangTrinh={soan.dangTrinh}
                      dangTaoDuThaoAI={soan.troLy.dangTaoDuThaoAI}
                      cheDoAI={soan.troLy.cheDoAI}
                      setCheDoAI={soan.troLy.setCheDoAI}
                      setXacNhanGuiAI={soan.troLy.setXacNhanGuiAI}
                      taoLaiAI={soan.troLy.taoLaiAI}
                      setTaoLaiAI={soan.troLy.setTaoLaiAI}
                      xacNhanGuiAI={soan.troLy.xacNhanGuiAI}
                      taoDuThaoAI={soan.troLy.taoDuThaoAI}
                      dangTongHopHeThong={soan.troLy.dangTongHopHeThong}
                      tacVuBB={soan.troLy.tacVuBB}
                      loiDuThaoAI={soan.troLy.loiDuThaoAI}
                      duThaoAI={soan.troLy.duThaoAI}
                      phucHoiDuThaoAI={soan.troLy.phucHoiDuThaoAI}
                      lichSuDuThaoAI={soan.troLy.lichSuDuThaoAI}
                      taiLichSuDuThaoAI={soan.troLy.taiLichSuDuThaoAI}
                      dangTaiLichSuAI={soan.troLy.dangTaiLichSuAI}
                    />
                  </div>
                  <div hidden={soan.tabBB !== 'nguon'} className="space-y-3">
                    <h3 className="font-semibold">Nguồn dữ liệu cuộc họp</h3>
                    <div className="em-bb-source-actions">
                      <button
                        type="button"
                        onClick={soan.nguon.nhapGhiChu}
                        disabled={soan.nguon.dangNhapGhiChu || soan.dangLuu}
                        className="rounded-lg border border-slate-300 phong-toi:border-phong-vien px-4 py-2 text-sm font-semibold disabled:opacity-60"
                      >
                        {soan.nguon.dangNhapGhiChu
                          ? 'Đang lấy dữ liệu…'
                          : 'Lấy thông tin, điểm danh & ghi chú'}
                      </button>
                      <button
                        type="button"
                        disabled={
                          soan.nguon.dangNhapGhiChu ||
                          soan.dangLuu ||
                          !soan.ghiChu.ghiChuGoc?.length
                        }
                        onClick={(event) => soan.nguon.nhapGhiChu(event, true)}
                        className="rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-60"
                      >
                        Chèn ghi chú gốc
                      </button>
                    </div>

                    <details data-vb-muc="ghi-chu-goc" className="em-document-tools">
                      <summary>Nhật ký ghi chú gốc · Chỉ đọc</summary>
                      <p className="text-xs text-slate-500">
                        Dữ liệu ghi nhận trong cuộc họp, không chỉnh sửa từ biên bản.
                      </p>
                      {soan.ghiChu.loiGhiChuGoc && <p role="alert">{soan.ghiChu.loiGhiChuGoc}</p>}
                      {!soan.ghiChu.loiGhiChuGoc && soan.ghiChu.ghiChuGoc === null && (
                        <p>Đang tải…</p>
                      )}
                      {soan.ghiChu.ghiChuGoc?.length === 0 && <p>Chưa có ghi chú.</p>}
                      {soan.ghiChu.ghiChuGoc?.map((g) => (
                        <article key={g.ghiChuId} className="border-b py-2 text-sm">
                          <strong>
                            {g.chuDe} · {g.nguoiPhatBieu}
                          </strong>
                          <p className="whitespace-pre-wrap">{g.yKienChinh}</p>
                          <p className="whitespace-pre-wrap">{g.noiDungChot}</p>
                        </article>
                      ))}
                    </details>

                    <details data-vb-muc="ghi-chu" className="em-document-tools">
                      <summary>Ghi chú kèm biên bản</summary>
                      <SoanThaoVanBan
                        nhan="Ghi chú kèm biên bản"
                        name="noiDungGoc"
                        defaultValue={soan.bienBan?.noiDungGoc ?? ''}
                        rows={8}
                      />
                    </details>
                  </div>
                  <div hidden={soan.tabBB !== 'ket-qua'}>
                    <KetQuaBoPhieu
                      taiGoiY={soan.nguon.taiGoiY}
                      dangTaiGoiY={soan.nguon.dangTaiGoiY}
                      dangLuu={soan.dangLuu}
                      goiY={soan.nguon.goiY}
                      loiGoiY={soan.nguon.loiGoiY}
                      chenTatCaKetQua={soan.nguon.chenTatCaKetQua}
                      chenGoiY={soan.nguon.chenGoiY}
                    />
                  </div>
                  <div hidden={soan.tabBB !== 'docx'}>
                    <NhapXuatWord
                      xuatDocxDangSoan={soan.word.xuatDocxDangSoan}
                      dangLuu={soan.dangLuu}
                      docxDuocChon={soan.word.docxDuocChon}
                      dangDocx={soan.word.dangDocx}
                      dangTrinh={soan.dangTrinh}
                      loiDocx={soan.word.loiDocx}
                      docxDoiChieu={soan.word.docxDoiChieu}
                      xacNhanNhapDocx={soan.word.xacNhanNhapDocx}
                      nutDangLuu={soan.nutDangLuu}
                      setDocxDoiChieu={soan.word.setDocxDoiChieu}
                    />
                  </div>
                </div>
              </aside>
            </ChiaKhungVanBan>
            <div
              hidden={soan.boCucBB === 'xem'}
              className="em-drafting-save em-bb-save"
              data-vb-muc="trinh"
            >
              <span className="em-bb-save-status">
                {soan.dangLuu || soan.dangTrinh
                  ? 'Đang xử lý…'
                  : soan.banNhapXemTruoc
                    ? 'Có nội dung đang soạn'
                    : soan.bienBanId
                      ? 'Bản đã lưu'
                      : 'Chưa lưu biên bản'}
              </span>
              <button
                value="luu"
                aria-busy={soan.nutDangLuu === 'luu'}
                type="submit"
                disabled={soan.dangLuu || soan.dangTrinh || soan.nguon.dangNhapGhiChu}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-60"
              >
                {soan.nutDangLuu === 'luu'
                  ? 'Đang lưu…'
                  : soan.dangSua
                    ? 'Lưu chỉnh sửa'
                    : 'Lưu nháp biên bản'}
              </button>
              <button
                type="submit"
                value="trinh"
                aria-busy={soan.nutDangLuu === 'trinh'}
                disabled={
                  soan.dangLuu || soan.dangTrinh || soan.nguon.dangNhapGhiChu || soan.coTepChuaLuu
                }
                className="rounded-lg border border-teal-700 bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {soan.dangTrinh
                  ? 'Đang trình…'
                  : soan.nutDangLuu === 'trinh'
                    ? 'Đang lưu và trình…'
                    : 'Lưu và trình duyệt'}
              </button>
              {soan.dangSua && (
                <button
                  type="button"
                  className="em-action"
                  disabled={soan.dangLuu || soan.nguon.dangNhapGhiChu}
                  onClick={() => {
                    if (window.confirm('Hủy chỉnh sửa biên bản chưa lưu?')) {
                      soan.setDangSua(false)
                      soan.setBanNhapXemTruoc(null)
                      soan.setLoiLuu('')
                      soan.nguon.xoaGoiY()
                    }
                  }}
                >
                  Hủy chỉnh sửa
                </button>
              )}
            </div>
          </form>
        ) : (
          <NoiDungBienBanDaLuu
            bienBan={soan.bienBan}
            gio={soan.gio}
            cuocHopId={cuocHopId}
            token={token}
            coTheSua={soan.coTheSua}
            dangTrinh={soan.dangTrinh}
            lanTai={soan.lanTai}
            setCoTepChuaLuu={soan.setCoTepChuaLuu}
            dangSua={soan.dangSua}
            coTepChuaLuu={soan.coTepChuaLuu}
            dangLuu={soan.dangLuu}
            setBoCucBB={soan.setBoCucBB}
            setTabBB={soan.setTabBB}
            setDangSua={soan.setDangSua}
            xuLyTrinh={soan.trinhDuyet.xuLyTrinh}
            kiemTraTruocTrinh={soan.trinhDuyet.kiemTraTruocTrinh}
            dangDoiChieu={soan.trinhDuyet.dangDoiChieu}
            baoCaoDoiChieu={soan.trinhDuyet.baoCaoDoiChieu}
            loiTrinh={soan.trinhDuyet.loiTrinh}
            yeuCauPheDuyetId={soan.trinhDuyet.yeuCauPheDuyetId}
          />
        )}

        {soan.bienBan?.trangThai === 'DA_PHE_DUYET' && (
          <div className="space-y-2">
            <PhatHanhKemTep
              tenLoai="biên bản"
              dangXuLy={soan.dangPhatHanh}
              onPhatHanh={soan.xuLyPhatHanh}
            />
            {soan.loiPhatHanh && (
              <p role="alert" className="text-sm text-red-800">
                {soan.loiPhatHanh}
              </p>
            )}
          </div>
        )}

        {soan.bienBanId && (
          <details data-vb-muc="lich-su" className="em-document-tools space-y-2">
            <summary>Lịch sử phiên bản · {soan.phienBan.length} bản đã lưu</summary>
            <p className="text-xs text-slate-500">
              So sánh nội dung chính thức đã lưu; không bao gồm tệp đính kèm hoặc ghi chú gốc.
            </p>

            {soan.loiPhienBan && (
              <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">
                {soan.loiPhienBan}
              </p>
            )}

            <SoSanhPhienBan phienBan={soan.phienBan} />
            {soan.phienBan.map((muc) => (
              <details
                key={muc.phienBanId}
                className="rounded-lg border border-slate-200 phong-toi:border-phong-vien p-3 text-sm"
              >
                <summary className="cursor-pointer font-medium">
                  Phiên bản {muc.soPhienBan}
                  {muc.ghiChuThayDoi ? ` · ${muc.ghiChuThayDoi}` : ''}
                </summary>
                <NoiDungSoanThao className="mt-2" noiDung={muc.noiDung} />
              </details>
            ))}
          </details>
        )}
      </KhongGianVanBan>
    </section>
  )
}
