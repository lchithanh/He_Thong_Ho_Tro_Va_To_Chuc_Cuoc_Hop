import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gioiHanTyLe, tyLeTuConTro, tyLeTuPhim } from './tyLeChiaVanBan.js'

test('chia đều, kéo về hai mép và giới hạn không làm mất cột', () => {
  assert.equal(tyLeTuConTro(600, 100, 1000, 20, 60), 50)
  assert.equal(tyLeTuConTro(100, 100, 1000, 20, 60), 25)
  assert.equal(tyLeTuConTro(1100, 100, 1000, 20, 60), 75)
  assert.equal(tyLeTuConTro(0, 0, 15, 20, 60), 60)
  assert.equal(gioiHanTyLe(NaN, 65), 65)
})

test('bàn phím thu nhỏ/phóng rộng, tới biên và đặt lại', () => {
  assert.equal(tyLeTuPhim('ArrowLeft', 60, 60), 55)
  assert.equal(tyLeTuPhim('ArrowRight', 60, 60, true), 70)
  assert.equal(tyLeTuPhim('ArrowRight', 75, 60), 75)
  assert.equal(tyLeTuPhim('Home', 60, 60), 25)
  assert.equal(tyLeTuPhim('End', 60, 60), 75)
  assert.equal(tyLeTuPhim('Enter', 70, 60), 60)
  assert.equal(tyLeTuPhim('Tab', 60, 60), null)
})
