import { useEffect, useRef } from 'react'
import { useDeXuatCuaToi } from './useDeXuatCuaToi.js'
import { CAP_NHAN_SU, DS_RONG } from './nhanSuDeXuat.js'
import { SuaBanNhapDeXuat } from './SuaBanNhapDeXuat.jsx'
import NutBam from '../../components/giao-dien/NutBam.jsx'
import ThongTinDeXuat from './ThongTinDeXuat.jsx'
import NoiDungVaThoiGian from './NoiDungVaThoiGian.jsx'
import ThanhPhanDuKien from './ThanhPhanDuKien.jsx'
import TaiLieuChuanBi from './TaiLieuChuanBi.jsx'
import FileText from 'lucide-react/dist/esm/icons/file-text.mjs'
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left.mjs'
import Send from 'lucide-react/dist/esm/icons/send.mjs'
import { HopThoaiHoSo, TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import DanhSachDeXuatCuaToi from './DanhSachDeXuatCuaToi.jsx'
import { kiemTraGioGui } from './mauDeXuat.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { LOP_KHOI, LOP_TRUONG } from '../../components/lopBieuMau.js'
import { xoaBanNhapDeXuat } from '../../api/deXuatApi.js'

const LOP_NHOM =
  'space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 phong-toi:border-phong-vien phong-toi:bg-phong-mat'

const LOP_TOM_TAT =
  'rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi'

const LOP_PHU = 'text-xs text-slate-600 phong-toi:text-phong-chu-phu'

export default function DeXuatCuaToi({ token, nguoiDung, onXemCuocHop }) {
  const nutTao = useRef(null)
  const tieuDeForm = useRef(null)
  const deXuat = useDeXuatCuaToi({ token, nguoiDung })
  const daMoForm = useRef(false)
  useEffect(() => {
    if (deXuat.moForm) {
      daMoForm.current = true
      tieuDeForm.current?.focus()
    } else if (daMoForm.current) {
      nutTao.current?.focus()
    }
  }, [deXuat.moForm])

  return (
    <div className="w-full">
      <div hidden={deXuat.moForm}>
        <DanhSachDeXuatCuaToi
          key={deXuat.lanTao}
          danhSach={deXuat.luaChon.danhSach}
          loiTai={deXuat.luaChon.loiTai}
          loi={deXuat.loi}
          thongBao={deXuat.thongBao}
          dangGui={deXuat.dangGui}
          coThuKy={deXuat.luaChon.coThuKy}
          nutTao={nutTao}
          onTao={() => deXuat.chuyenManHinh(true)}
          onTaiLai={() => deXuat.luaChon.setLanTai((lan) => lan + 1)}
          onXemCuocHop={onXemCuocHop}
          onSua={deXuat.moBanNhapSua}
          onSaoChep={deXuat.saoChepDeXuat}
          onXoa={(muc) => {
            if (window.confirm(`Xóa bản nháp “${muc.tieuDe}”?`)) {
              deXuat.xuLyDeXuat(() => xoaBanNhapDeXuat(muc.cuocHopId, token))
            }
          }}
          onGui={deXuat.guiNhap.moXacNhanGui}
        />
      </div>
      {deXuat.guiNhap.banNhapGui && (
        <HopThoaiHoSo
          tieuDe="Gửi đề xuất cho thư ký"
          Icon={Send}
          dangLuu={deXuat.dangGui}
          onDong={() => {
            deXuat.guiNhap.setBanNhapGui(null)
            deXuat.setLoi('')
          }}
        >
          <form onSubmit={deXuat.guiNhap.xacNhanGui} className="space-y-3">
            <p className="font-semibold">{deXuat.guiNhap.banNhapGui.tieuDe}</p>
            <p className="text-sm">
              Khung giờ đề xuất:{' '}
              {(deXuat.guiNhap.banNhapGui.thongTinDeXuat?.khungGioDeXuat ?? [])
                .map((gio) => dinhDangNgayGio(gio))
                .join(' · ')}
            </p>
            <p className="text-sm text-slate-600">
              Thư ký sẽ tiếp nhận hồ sơ. Sau khi gửi, bạn không thể sửa như bản nháp.
            </p>
            {kiemTraGioGui(deXuat.guiNhap.banNhapGui.thongTinDeXuat?.khungGioDeXuat).guiMuon && (
              <label className="block text-sm font-semibold">
                Lý do gửi dưới 72 giờ (bắt buộc)
                <textarea
                  name="lyDoGuiMuon"
                  className={LOP_TRUONG}
                  rows={3}
                  required
                  maxLength={1000}
                />
              </label>
            )}
            {deXuat.loi && (
              <p role="alert" className="text-sm text-rose-800">
                {deXuat.loi}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <NutBam
                type="button"
                kieu="phu"
                disabled={deXuat.dangGui}
                onClick={() => {
                  deXuat.setBanNhapSua(deXuat.guiNhap.banNhapGui)
                  deXuat.guiNhap.setBanNhapGui(null)
                  deXuat.setLoi('')
                }}
              >
                Sửa bản nháp
              </NutBam>
              <NutBam type="submit" kieu="chinh" disabled={deXuat.dangGui}>
                {deXuat.dangGui ? 'Đang gửi…' : 'Xác nhận gửi'}
              </NutBam>
            </div>
          </form>
        </HopThoaiHoSo>
      )}
      {deXuat.banNhapSua && (
        <SuaBanNhapDeXuat
          dangGui={deXuat.dangGui}
          setBanNhapSua={deXuat.setBanNhapSua}
          setLoi={deXuat.setLoi}
          luuBanNhap={deXuat.luuBanNhap}
          banNhapSua={deXuat.banNhapSua}
          loi={deXuat.loi}
        />
      )}
      <form
        key={deXuat.khoaForm}
        className="em-proposal"
        hidden={!deXuat.moForm}
        onSubmit={deXuat.taoDeXuat}
      >
        <div className={LOP_KHOI}>
          <NutBam
            type="button"
            kieu="phu"
            disabled={deXuat.dangGui}
            onClick={() => deXuat.chuyenManHinh(false)}
          >
            <ArrowLeft size={16} aria-hidden="true" /> Về danh sách đề xuất
          </NutBam>
          <TieuDeHoSo Icon={FileText} cap="h1">
            <span ref={tieuDeForm} tabIndex={-1} className="text-lg">
              Tạo đề xuất cuộc họp
            </span>
          </TieuDeHoSo>
        </div>
        {deXuat.mauSaoChep && (
          <p role="status" className={LOP_TOM_TAT + ' text-sm'}>
            Đã sao chép nội dung từ hồ sơ cũ. Chọn lại ngày giờ, phòng, thành phần, thư ký và tài
            liệu trước khi gửi. Hồ sơ cũ không bị thay đổi.
          </p>
        )}
        <ThongTinDeXuat
          LOP_NHOM={LOP_NHOM}
          LOP_TOM_TAT={LOP_TOM_TAT}
          nguoiDung={nguoiDung}
          LOP_PHU={LOP_PHU}
          mauSaoChep={deXuat.mauSaoChep}
          phamVi={deXuat.phamVi}
          setPhamVi={deXuat.setPhamVi}
          loaiHinh={deXuat.loaiHinh}
          setLoaiHinh={deXuat.setLoaiHinh}
          noiBo={deXuat.luaChon.noiBo}
          lanhDao={deXuat.luaChon.lanhDao}
          danhSachPhongBan={deXuat.luaChon.danhSachPhongBan}
          phongBanMacDinh={deXuat.luaChon.phongBanMacDinh}
          loiTaiPhongBan={deXuat.luaChon.loiTaiPhongBan}
          setLoiTaiPhongBan={deXuat.luaChon.setLoiTaiPhongBan}
          setLanTaiPhongBan={deXuat.luaChon.setLanTaiPhongBan}
        />
        <NoiDungVaThoiGian
          LOP_NHOM={LOP_NHOM}
          mauSaoChep={deXuat.mauSaoChep}
          soKhungGio={deXuat.soKhungGio}
          setSoKhungGio={deXuat.setSoKhungGio}
          loaiHinh={deXuat.loaiHinh}
          phongHopChon={deXuat.luaChon.phongHopChon}
          setPhongHopChon={deXuat.luaChon.setPhongHopChon}
          phongHop={deXuat.luaChon.phongHop}
          tenDiaDiem={deXuat.tenDiaDiem}
          LOP_PHU={LOP_PHU}
          danhMuc={deXuat.luaChon.danhMuc}
          loiDanhMuc={deXuat.luaChon.loiDanhMuc}
        />
        <ThanhPhanDuKien
          LOP_NHOM={LOP_NHOM}
          LOP_TOM_TAT={LOP_TOM_TAT}
          locPhong={deXuat.luaChon.locPhong}
          setLocPhong={deXuat.luaChon.setLocPhong}
          danhMuc={deXuat.luaChon.danhMuc}
          dangGui={deXuat.dangGui}
          phongBan={deXuat.luaChon.phongBan}
          nhanPhongBan={deXuat.luaChon.nhanPhongBan}
          locVaiTro={deXuat.luaChon.locVaiTro}
          setLocVaiTro={deXuat.luaChon.setLocVaiTro}
          CAP_NHAN_SU={CAP_NHAN_SU}
          capCuaToi={deXuat.luaChon.capCuaToi}
          thanhPhanTheoPhong={deXuat.luaChon.thanhPhanTheoPhong}
          loiDanhMuc={deXuat.luaChon.loiDanhMuc}
          setLanTaiDanhMuc={deXuat.luaChon.setLanTaiDanhMuc}
          LOP_PHU={LOP_PHU}
          lanTao={deXuat.lanTao}
          thanhPhan={deXuat.luaChon.thanhPhan}
          namThongTin={deXuat.luaChon.namThongTin}
          batBuoc={deXuat.luaChon.batBuoc}
          setBatBuoc={deXuat.luaChon.setBatBuoc}
          setNamThongTin={deXuat.luaChon.setNamThongTin}
          phamVi={deXuat.phamVi}
          luaChonThuKy={deXuat.luaChon.luaChonThuKy}
          dsThuKy={deXuat.luaChon.dsThuKy}
          locPhongThuKy={deXuat.luaChon.locPhongThuKy}
          thuKyChon={deXuat.luaChon.thuKyChon}
          DS_RONG={DS_RONG}
          setThuKyChon={deXuat.luaChon.setThuKyChon}
          setLocPhongThuKy={deXuat.luaChon.setLocPhongThuKy}
          phongBanThuKy={deXuat.luaChon.phongBanThuKy}
          loiTaiThuKy={deXuat.luaChon.loiTaiThuKy}
        />
        <TaiLieuChuanBi
          LOP_NHOM={LOP_NHOM}
          dangGui={deXuat.dangGui}
          mauSaoChep={deXuat.mauSaoChep}
          chonTepDeXuat={deXuat.chonTepDeXuat}
          LOP_PHU={LOP_PHU}
          tepDeXuat={deXuat.tepDeXuat}
          setTepDeXuat={deXuat.setTepDeXuat}
        />
        <div className="sticky bottom-2 z-10 space-y-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
          {deXuat.loi && (
            <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-900">
              {deXuat.loi}
            </p>
          )}
          {!deXuat.luaChon.coThuKy && (
            <p className="text-sm text-slate-600">
              Bạn có thể lưu nháp và gửi sau khi có thư ký nhận đề xuất.
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <NutBam
              type="submit"
              value="nhap"
              disabled={deXuat.dangGui || deXuat.luaChon.chuaCoPhongBan}
              kieu="phu"
            >
              Lưu nháp
            </NutBam>
            <NutBam
              type="submit"
              value="gui"
              disabled={deXuat.dangGui || !deXuat.luaChon.coThuKy || deXuat.luaChon.chuaCoPhongBan}
              kieu="chinh"
            >
              <Send size={16} aria-hidden="true" /> Gửi thư ký
            </NutBam>
          </div>
          {deXuat.dangGui && (
            <p role="status" className="text-right text-sm text-slate-600">
              Đang lưu đề xuất…
            </p>
          )}
        </div>
      </form>
    </div>
  )
}
