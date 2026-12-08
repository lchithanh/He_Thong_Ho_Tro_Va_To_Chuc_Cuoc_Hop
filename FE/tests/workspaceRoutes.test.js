import test from 'node:test'
import assert from 'node:assert/strict'
import { docRoute, urlMenu, urlHoSo, urlPhongHop } from '../src/router/workspaceRoutes.js'

const menus = ['de-xuat','lich-hop','loi-moi','ho-so-cho-duyet','van-ban-cho-phat-hanh','ho-so-sau-hop']
const read = value => { const u = new URL(value, 'http://localhost:5173'); return docRoute(u.pathname, u.search, u.hash, menus) }
test('root, menu and role allowlist', () => {
  assert.deepEqual(read('/'), { redirect: '/tong-quan' })
  assert.equal(read('/lich-hop').menu, 'lich-hop')
  assert.equal(read('/quan-tri').invalid, true)
  assert.equal(read('/de-xuat/45').invalid, true)
})
test('dossier and tabs restore from the address without React state', () => {
  assert.deepEqual(read(urlHoSo(161,'ke-hoach',{nguon:'de-xuat'})), {menu:'de-xuat',hoSo:{id:161,tab:'ke-hoach',chiXem:false}})
  assert.equal(read(urlHoSo(161,'bien-ban',{chiXem:true})).hoSo.chiXem,true)
  assert.equal(read('/ho-so/161/unknown').invalid,true)
  assert.equal(read('/ho-so/2147483648/ke-hoach').invalid,true)
  assert.equal(read('/ho-so/161/ke-hoach?nguon=admin').menu,'tong-quan')
})
test('room links and old invitation bookmarks still resolve', () => {
  assert.deepEqual(read('/#cuoc-hop/161/tai-lieu'), {redirect:'/phong-hop/161/tai-lieu?xem=1'})
  assert.deepEqual(read(urlPhongHop(161,'bau-chon')), {menu:'tong-quan',phongHop:{id:161,tab:'bau-chon',chiXem:false}})
  assert.equal(read('/phong-hop/161/tai-lieu?xem=1').phongHop.chiXem,true)
})
test('calendar and document approval targets round trip', () => {
  assert.deepEqual(read(urlMenu('lich-hop',{lapLich:161,nguon:'de-xuat'})).lapLich,{id:161,mucTruoc:'de-xuat'})
  assert.equal(read(urlMenu('ho-so-cho-duyet',{tab:'ke-hoach',duyet:161})).duyet,161)
  assert.equal(read(urlMenu('van-ban-cho-phat-hanh',{tab:'ket-luan'})).mucVanBan,'ket-luan')
  assert.equal(read(urlMenu('loi-moi',{dich:{cuocHopId:161,nghiQuyet:true}})).dich.nghiQuyet,true)
})

test('read-only document links select exact document and survive refresh', async () => {
  const { urlHoSoThamDu } = await import('../src/router/workspaceRoutes.js')
  const bienBan = read(urlHoSoThamDu(168, 'bien-ban', 'ho-so-sau-hop'))
  const ketLuan = read(urlHoSoThamDu(168, 'ket-luan', 'ho-so-sau-hop'))
  assert.deepEqual(bienBan.phongHop, {id:168, tab:'tai-lieu', chiXem:true, nhom:'bienBan'})
  assert.equal(ketLuan.phongHop.nhom, 'ketLuan')
  assert.equal(ketLuan.menu, 'ho-so-sau-hop')
  assert.equal(read(urlHoSoThamDu(168, 'ke-hoach')).phongHop.tab, 'ke-hoach-tai-lieu')
  assert.equal(read('/phong-hop/168/tai-lieu?xem=1&nhom=admin').phongHop.nhom, undefined)
})
