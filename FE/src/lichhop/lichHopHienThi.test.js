import { test } from 'node:test'
import assert from 'node:assert/strict'
import { xepLichTrongNgay } from './lichHopHienThi.js'
const day = new Date(2026,11,9)
const event = (id,start,end) => ({lichHopId:id,thoiGianBatDau:'2026-12-09T'+start+':00',thoiGianKetThuc:'2026-12-09T'+end+':00'})
test('overlapping meetings share columns, independent meetings keep full width', () => {
 const items=xepLichTrongNgay([event(1,'08:00','09:00'),event(2,'08:30','10:00'),event(3,'11:00','12:00')],day)
 assert.deepEqual(items.map(m=>[m.cot,m.soCot]),[[0,2],[1,2],[0,1]])
})
test('cross-midnight meeting is clipped to current day', () => {
 const items=xepLichTrongNgay([{...event(1,'08:00','09:00'),thoiGianBatDau:'2026-12-08T23:20:00'}],day)
 assert.equal(items[0].batDau,0); assert.equal(items[0].ketThuc,540)
})
