import assert from 'node:assert/strict'
import { test } from 'node:test'
import { deMucKeHoach, dsChuDe, dsNguoiHop, dongNhatKy, locNhatKy, nhomXemTruoc, phimGhi } from '../src/features/ghi-chu/soTay.js'

test('Only actual list headings are suggested, saved topics remain available', () => {
  assert.deepEqual(deMucKeHoach('Thảo luận chung.'), [])
  assert.deepEqual(dsChuDe('1. Tiến độ\n2. Ngân sách\nNội dung phụ', [{chuDe:'Ý kiến khác'}, {chuDe:'1. Tiến độ'}]), ['1. Tiến độ','2. Ngân sách','Ý kiến khác'])
  assert.deepEqual(dsChuDe(null,null), [])
})
test('Timeline groups only adjacent same-speaker opinions and retains ids and versions', () => {
  const a = { ghiChuId:1, phienBan:2, chuDe:'A', nguoiPhatBieu:'Nam', yKienChinh:'a' }
  const ds = dongNhatKy([a, {...a,ghiChuId:2}, {...a,ghiChuId:3,noiDungChot:'chốt'}, {...a,ghiChuId:4}, {...a,ghiChuId:5,chuDe:'B'}])
  assert.deepEqual(ds.map(n=>n.hienNguoi), [true,false,true,true,true])
  assert.deepEqual(ds.map(n=>n.doiChuDe), [true,false,false,false,true])
  assert.deepEqual(ds.map(n=>n.ghiChuId), [1,2,3,4,5])
  assert.equal(ds[1].phienBan, 2)
})
test('Preview keeps both fields even on legacy notes and does not invent missing subjects', () => {
  const a = { ghiChuId:1, yKienChinh:'ý kiến', noiDungChot:'chốt' }
  const v = nhomXemTruoc([a, {ghiChuId:2, chuDe:'A', yKienChinh:'khác'}])
  assert.deepEqual(v[0], {chuDe:'',yKien:[a],chot:[a]})
  assert.equal(v[1].chot.length,0)
})
test('Chair and present speakers prioritized, invalid invitations filtered', () => {
  const v = dsNguoiHop([{hoTen:'A',trangThaiMoi:'TU_CHOI'}, {hoTen:'B'}, {hoTen:'C',trangThaiThamDu:'CO_MAT'}, {hoTen:'D',vaiTroTaiCuocHop:'CHU_TRI'}])
  assert.deepEqual(v.map(n=>n.hoTen),['D','C','B'])
})
test('Enter and Ctrl+Enter submit; Shift+Enter and Vietnamese IME do not', () => {
  assert.equal(phimGhi({key:'Enter'}),true)
  assert.equal(phimGhi({key:'Enter',ctrlKey:true}),true)
  for(const e of [{shiftKey:true},{altKey:true},{nativeEvent:{isComposing:true}},{keyCode:229},{isComposing:true}])
    assert.equal(phimGhi({key:'Enter',...e}),false)
})

test('Timeline and preview render real saved note text, no invented timestamp or lost legacy content', async () => {
  const { createElement } = await import('react')
  const { renderToStaticMarkup } = await import('react-dom/server')
  const { createServer } = await import('vite')
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] }, appType: 'custom' })
  try {
    const { default: Timeline } = await vite.ssrLoadModule('/src/features/ghi-chu/NhatKyGhiChu.jsx')
    const { default: Preview } = await vite.ssrLoadModule('/src/features/ghi-chu/XemTruocBienBan.jsx')
    const ds = [{ghiChuId:1, phienBan:2, chuDe:'Ngân sách',nguoiPhatBieu:'Nguyễn A',yKienChinh:'Ý kiến thật',noiDungChot:'Quyết định thật'}]
    const html = renderToStaticMarkup(createElement(Timeline,{danhSach:ds}))
    assert.match(html, /#1/)
    assert.match(html, /Ý kiến thật/)
    assert.match(html, /Quyết định thật/)
    assert.match(html, /CHỦ TRÌ CHỐT/)
    assert.doesNotMatch(html, /\b\d\d:\d\d\b/)
    const preview = renderToStaticMarkup(createElement(Preview,{danhSach:ds, hop:{tieuDe:'Họp thật'}}))
    assert.match(preview, /Họp thật/)
    assert.match(preview, /Ý kiến thật/)
    assert.match(preview, /Quyết định thật/)
  } finally {
    await vite.close()
  }
})

test('Notebook embeds only permitted meeting tools, with a single note composer', async () => {
  const { createElement } = await import('react')
  const { renderToStaticMarkup } = await import('react-dom/server')
  const { createServer } = await import('vite')
  const vite = await createServer({server:{middlewareMode:true,hmr:false,ws:false,watch:null},optimizeDeps:{noDiscovery:true,include:[]},appType:'custom'})
  try {
    const {default: Notebook} = await vite.ssrLoadModule('/src/pages/thuky/GhiChuCuocHop.jsx')
    const {default: Panel} = await vite.ssrLoadModule('/src/features/ghi-chu/CongCuGhiChu.jsx')
    const congCu = {'bieu-quyet':createElement('div',null,'PHIEU-BQ'),'bau-chon':createElement('div',null,'PHIEU-BC')}
    const props = {cuocHopId:1,kichHoat:true,thanhVien:[],hop:{tieuDe:'Họp'},congCu}
    const render = extra=>renderToStaticMarkup(createElement(Notebook,{...props,...extra}))
    const bq = render({mucDuocMo:['bieu-quyet']})
    assert.match(bq,/Biểu quyết/)
    assert.match(bq,/aria-label="Không gian ghi chú và nguồn dữ liệu"/)
    assert.match(bq,/Tổng quan &amp; tổng hợp/)
    assert.match(bq,/DỮ LIỆU ĐẦU VÀO CUỘC HỌP/)
    assert.match(bq,/rows="6"/)
    assert.match(bq,/KẾT QUẢ TỔNG HỢP/)
    assert.match(bq,/Dự thảo biên bản/)
    assert.match(bq,/không phải kết quả AI/)
    assert.match(bq,/III. Kết luận của chủ trì/)
    assert.ok(bq.indexOf('<textarea') < bq.indexOf('aria-label="Nhật ký ghi chú"'))
    assert.doesNotMatch(bq,/PHIEU-BQ/)
    assert.match(bq,/OpenWhispr/)
    assert.match(bq,/Nhập giọng nói/)
    assert.match(bq,/Chủ trì chốt/)
    assert.doesNotMatch(bq,/Nhiệm vụ/i)
    assert.doesNotMatch(bq,/PHIEU-BC|Bầu chọn/)
    assert.equal((bq.match(/<textarea/g)||[]).length,1)
    assert.match(render({mucDuocMo:['bau-chon']}),/Bầu chọn/)
    assert.doesNotMatch(render({mucDuocMo:['bau-chon']}),/PHIEU-BC|Biểu quyết/)
    assert.doesNotMatch(render({mucDuocMo:[]}),/PHIEU-|Biểu quyết|Bầu chọn/)
    const sources = render({mucDuocMo:['ke-hoach-tai-lieu','tai-lieu'],onMoMuc:()=>{}})
    assert.match(sources,/Kế hoạch &amp; tài liệu/)
    assert.match(sources,/Hồ sơ cuộc họp/)
    assert.doesNotMatch(sources,/Thông tin họp|Điểm danh<|Nghị quyết/)
    const navigation = render({mucDuocMo:['noi-dung','diem-danh','nghi-quyet'],onMoMuc:()=>{}})
    assert.match(navigation,/Thông tin họp/)
    assert.match(navigation,/Điểm danh<\/button>/)
    assert.match(navigation,/Nghị quyết/)
    assert.doesNotMatch(render({kichHoat:false,mucDuocMo:['bieu-quyet']}),/PHIEU-/)
    const panel = renderToStaticMarkup(createElement(Panel,{muc:'bau-chon',mucDuocMo:['bieu-quyet','bau-chon','bien-ban'],congCu}))
    assert.match(panel,/PHIEU-BC/)
    assert.doesNotMatch(panel,/PHIEU-BQ/)
    assert.match(panel,/Biểu quyết/)
    assert.match(panel,/Biên bản/)
  } finally { await vite.close() }
})

test('Note filters preserve original order, legacy dual content and context after a gap', () => {
  const rows = dongNhatKy([
    {ghiChuId:1,chuDe:'A',nguoiPhatBieu:'An',yKienChinh:'Báo cáo'},
    {ghiChuId:2,chuDe:'A',nguoiPhatBieu:'An',noiDungChot:'Thống nhất'},
    {ghiChuId:3,chuDe:'A',nguoiPhatBieu:'An',yKienChinh:'Báo cáo thêm',noiDungChot:'Đồng ý'},
    {ghiChuId:4,chuDe:'A',nguoiPhatBieu:'An',yKienChinh:'Khác'},
  ])
  assert.deepEqual(locNhatKy(rows,'y-kien').map(n=>n.thuTu),[1,3,4])
  assert.deepEqual(locNhatKy(rows,'chot').map(n=>n.thuTu),[2,3])
  const filtered = locNhatKy(rows,'tat-ca','BÁO CÁO')
  assert.deepEqual(filtered.map(n=>n.thuTu),[1,3])
  assert.equal(filtered[1].doiChuDe,true)
  assert.equal(filtered[1].hienNguoi,true)
  assert.equal(filtered[1].noiDungChot,'Đồng ý')
})
