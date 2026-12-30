import TaiZipPhanPhoi from '../sau-hop/TaiZipPhanPhoi.jsx'
import { TEN_HINH_THUC } from '../../utils/nhanCuocHop.js'
import DieuHuongVanBan from './DieuHuongVanBan.jsx'
import { taoUrl } from '../../layouts/dieuHuongUrl.js'
import { ChoDuLieu } from '../../components/TrangThaiCho.jsx'
import { Fragment } from 'react'
import HieuLucVanBan from '../../components/HieuLucVanBan.jsx'
import { nhanHieuLuc } from '../../components/nhanHieuLuc.js'
import { LocHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { khopTuKhoa } from '../../components/giaoDienPhongHop.js'
import { dinhDangNgayGio, khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'
import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { layBienBanDaPhatHanhCuaToi } from '../../api/bienBanApi.js'
import { layKetLuanDaPhatHanhCuaToi } from '../../api/ketLuanCuocHopApi.js'
import TaiLieuKetLuan from '../ket-luan/TaiLieuKetLuan.jsx'
import BanXemTruocVanBan from './BanXemTruocVanBan.jsx'
import ChiaKhungVanBan from './ChiaKhungVanBan.jsx'
import LichCuaHoSo from '../lich-hop/LichCuaHoSo.jsx'
import { TEN_PHAM_VI } from '../thu-ky/hienThiDeXuat.js'

const LOAI_VAN_BAN = {
  'bien-ban': {
    ten: 'Biên bản',
    layDanhSach: layBienBanDaPhatHanhCuaToi,
    truongId: 'bienBanId',
  },
  'ket-luan': {
    ten: 'Kết luận',
    layDanhSach: layKetLuanDaPhatHanhCuaToi,
    truongId: 'ketLuanId',
  },
}

function dinhDangThoiGian(giaTri) {
  return giaTri ? new Date(giaTri).toLocaleString('vi-VN') : null
}

function ChiTietBienBanDaPhatHanh({ bienBan, token, onDaXuLy }) {
  const { cuocHopId, cuocHop, taiLieu } = bienBan
  const thongTin = [
    ['Cuộc họp', bienBan.tieuDeCuocHop],
    ['Mã cuộc họp', cuocHop?.maCuocHop],
    ['Chủ trì', cuocHop?.tenNguoiChuTri],
    ['Hình thức', TEN_HINH_THUC[cuocHop?.loaiHinh] || cuocHop?.loaiHinh],
    ['Phạm vi', TEN_PHAM_VI[cuocHop?.phamViCuocHop] || cuocHop?.phamViCuocHop],
    ['Bắt đầu thực tế', dinhDangThoiGian(cuocHop?.thoiGianBatDauThucTe)],
    ['Kết thúc thực tế', dinhDangThoiGian(cuocHop?.thoiGianKetThucThucTe)],
    ['Phiên bản', bienBan.hieuLuc?.phienBan ?? bienBan.soPhienBan],
    ['Thời điểm duyệt', dinhDangThoiGian(bienBan.ngayDuyet)],
  ].filter(([, giaTri]) => giaTri != null && giaTri !== '')

  return (
    <div className="em-published-minutes">
      <ChiaKhungVanBan className="em-published-grid" tyLeMacDinh={69} khoaLuu="bien-ban-phat-hanh">
        <BanXemTruocVanBan
          cheDoDoc
          vanBanDaPhatHanh
          tenLoai="Biên bản cuộc họp"
          tieuDe={bienBan.hieuLuc?.tieuDe ?? bienBan.tieuDe}
          noiDung={bienBan.hieuLuc ? bienBan.hieuLuc.noiDung : bienBan.noiDungChinhThuc}
          trangThai={nhanHieuLuc(bienBan)}
          ngayPhatHanh={bienBan.hieuLuc?.lichSu?.at(-1)?.thoiDiem ?? bienBan.ngayPhatHanh}
          tenNguoiKy={cuocHop?.tenNguoiChuTri}
          thongTin={thongTin}
        />
        <aside className="em-published-side">
          <div className="em-published-side-body space-y-3">
            <HieuLucVanBan
              vanBan={bienBan}
              token={token}
              cuocHopId={cuocHopId}
              loai="bien-ban"
              onDaXuLy={onDaXuLy}
            />
            <details className="em-document-tools">
              <summary>Lịch cuộc họp</summary>
              <LichCuaHoSo cuocHopId={cuocHopId} loaiHinh={cuocHop?.loaiHinh} token={token} />
            </details>
            <details className="em-document-tools">
              <summary>Tệp đính kèm gốc</summary>
              <TaiLieuKetLuan
                loai="bien-ban"
                cuocHopId={cuocHopId}
                token={token}
                danhSachCoSan={taiLieu}
              />
            </details>
          </div>
        </aside>
      </ChiaKhungVanBan>
    </div>
  )
}

export function DanhSachVanBanDaPhatHanh({ token, loai, cuocHopDich }) {
  const phienDongBo = useDongBoDuLieu()
  const { ten, layDanhSach, truongId } = LOAI_VAN_BAN[loai]
  const tenVietThuong = ten.toLocaleLowerCase('vi')
  const [danhSach, setDanhSach] = useState(null)
  const [loi, setLoi] = useState('')
  const [idDaChon, setIdDangXem] = useState(undefined)
  const dich =
    cuocHopDich == null
      ? null
      : danhSach?.find((vb) => String(vb.cuocHopId) === String(cuocHopDich))
  const idDangXem = idDaChon === undefined ? dich?.[truongId] : idDaChon
  const [tuKhoa, setTuKhoa] = useState('')
  const [khoangNgay, setKhoangNgay] = useState({})
  const [locHieuLuc, setLocHieuLuc] = useState('')
  const daLoc = danhSach?.filter(
    (muc) =>
      khopTuKhoa([muc.hieuLuc?.tieuDe ?? muc.tieuDe, muc.tieuDeCuocHop], tuKhoa) &&
      khopKhoangNgay(muc.ngayPhatHanh, khoangNgay) &&
      (!locHieuLuc || muc.hieuLuc?.trangThai === locHieuLuc),
  )

  if (dich && daLoc.includes(dich)) {
    daLoc.splice(daLoc.indexOf(dich), 1)
    daLoc.unshift(dich)
  }

  useEffect(() => {
    const controller = new AbortController()

    layDanhSach(token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setDanhSach(duLieu)
          setLoi('')
        }
      })
      .catch((loiTai) => {
        if (!controller.signal.aborted) {
          setDanhSach(null)
          setLoi(loiTai.message)
        }
      })

    return () => controller.abort()
  }, [token, layDanhSach, phienDongBo])

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold">{ten} đã phát hành</h2>

      {loi && (
        <p role="alert" className="text-sm text-red-800">
          {loi}
        </p>
      )}
      {!loi && danhSach === null && <ChoDuLieu>Đang tải {tenVietThuong}…</ChoDuLieu>}
      {cuocHopDich != null && danhSach && !dich && (
        <p role="status">Văn bản trong thông báo không còn trong danh sách bạn được phép xem.</p>
      )}
      {cuocHopDich == null && danhSach?.length === 0 && (
        <p className="text-sm text-slate-600">Bạn chưa có {tenVietThuong} đã phát hành.</p>
      )}

      {danhSach?.length > 0 && (
        <LocHoSo
          tuKhoa={tuKhoa}
          onTuKhoa={setTuKhoa}
          nhanTim="Tìm tên văn bản hoặc cuộc họp"
          boLoc={locHieuLuc}
          onBoLoc={setLocHieuLuc}
          cacMuc={[
            ['', 'Tất cả'],
            ['HIEN_HANH', 'Hiện hành'],
            ['DA_THU_HOI', 'Đã thu hồi'],
          ]}
          khoangNgay={khoangNgay}
          onKhoangNgay={setKhoangNgay}
          tenKhoangNgay="Ngày phát hành"
        />
      )}
      {danhSach?.length > 0 && !daLoc.length && <p>Không tìm thấy văn bản phù hợp.</p>}
      {daLoc?.length > 0 && (
        <div className="em-registry">
          <table>
            <thead>
              <tr>
                <th>Cuộc họp</th>
                <th>Hiệu lực</th>
                <th>Ngày phát hành</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {daLoc.map((vanBan) => {
                const id = vanBan[truongId]
                const dangXem = idDangXem === id

                return (
                  <Fragment key={id}>
                    <tr>
                      <th scope="row">{vanBan.tieuDeCuocHop || `Cuộc họp #${vanBan.cuocHopId}`}</th>
                      <td>{nhanHieuLuc(vanBan)}</td>
                      <td>{dinhDangNgayGio(vanBan.ngayPhatHanh)}</td>
                      <td>
                        <button
                          type="button"
                          aria-expanded={dangXem}
                          onClick={() => setIdDangXem(dangXem ? null : id)}
                          className="mt-2 text-sm font-semibold text-emerald-800"
                        >
                          {dangXem ? 'Đóng chi tiết' : `Xem ${tenVietThuong}`}
                        </button>

                        {vanBan.cuocHopId && vanBan.hieuLuc?.duocTaiZip && (
                          <TaiZipPhanPhoi id={vanBan.cuocHopId} token={token} />
                        )}
                        {vanBan.cuocHopId && (
                          <a
                            href={taoUrl({
                              loai: 'phong',
                              id: vanBan.cuocHopId,
                              tab: 'luu-tru',
                              tu: 'van-ban-da-phat-hanh',
                            })}
                            className="ml-4 inline-block text-sm font-semibold text-blue-800 underline"
                          >
                            Tài liệu cuộc họp
                          </a>
                        )}
                      </td>
                    </tr>
                    {dangXem && (
                      <tr>
                        <td colSpan={4}>
                          <div className="mt-3 space-y-4 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:p-6">
                            {loai === 'bien-ban' ? (
                              <ChiTietBienBanDaPhatHanh
                                bienBan={vanBan}
                                token={token}
                                onDaXuLy={(hl) =>
                                  setDanhSach((ds) =>
                                    (ds ?? []).map((v) =>
                                      v[truongId] === id ? { ...v, hieuLuc: hl } : v,
                                    ),
                                  )
                                }
                              />
                            ) : (
                              <div className="em-published-minutes">
                                <ChiaKhungVanBan
                                  className="em-published-grid"
                                  tyLeMacDinh={69}
                                  khoaLuu="ket-luan-phat-hanh"
                                >
                                  <BanXemTruocVanBan
                                    cheDoDoc
                                    vanBanDaPhatHanh
                                    tenLoai="Kết luận cuộc họp"
                                    tieuDe={vanBan.hieuLuc?.tieuDe ?? vanBan.tieuDe}
                                    noiDung={
                                      vanBan.hieuLuc ? vanBan.hieuLuc.noiDung : vanBan.noiDung
                                    }
                                    trangThai={nhanHieuLuc(vanBan)}
                                    ngayPhatHanh={
                                      vanBan.hieuLuc?.lichSu?.at(-1)?.thoiDiem ??
                                      vanBan.ngayPhatHanh
                                    }
                                    thongTin={[['Cuộc họp', vanBan.tieuDeCuocHop]]}
                                  />
                                  <aside className="em-published-side">
                                    <div className="em-published-side-body space-y-3">
                                      <HieuLucVanBan
                                        vanBan={vanBan}
                                        token={token}
                                        cuocHopId={vanBan.cuocHopId}
                                        loai={loai}
                                        onDaXuLy={(hl) =>
                                          setDanhSach((ds) =>
                                            ds.map((v) =>
                                              v[truongId] === id ? { ...v, hieuLuc: hl } : v,
                                            ),
                                          )
                                        }
                                      />
                                      <details className="em-document-tools">
                                        <summary>Tệp đính kèm gốc</summary>
                                        <TaiLieuKetLuan
                                          cuocHopId={vanBan.cuocHopId}
                                          token={token}
                                        />
                                      </details>
                                    </div>
                                  </aside>
                                </ChiaKhungVanBan>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default function VanBanDaPhatHanh({
  token,
  dichThongBao,
  mucVanBanBanDau,
  onChonTabVanBan,
}) {
  const [loaiNoiBo, setLoaiNoiBo] = useState(
    dichThongBao?.loai === 'bien-ban' ? 'bien-ban' : 'ket-luan',
  )
  const loai = onChonTabVanBan
    ? mucVanBanBanDau === 'bien-ban'
      ? 'bien-ban'
      : 'ket-luan'
    : loaiNoiBo
  const setLoai = (id) => (onChonTabVanBan ? onChonTabVanBan(id) : setLoaiNoiBo(id))

  return (
    <div className="space-y-4">
      <DieuHuongVanBan LOAI_VAN_BAN={LOAI_VAN_BAN} loai={loai} setLoai={setLoai} />
      <DanhSachVanBanDaPhatHanh
        key={`${loai}:${token}`}
        token={token}
        loai={loai}
        cuocHopDich={loai === dichThongBao?.loai ? dichThongBao.cuocHopId : undefined}
      />
    </div>
  )
}
