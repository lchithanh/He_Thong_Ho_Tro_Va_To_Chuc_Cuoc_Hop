import test from 'node:test'
import assert from 'node:assert/strict'
import { tuyChonChiaSe, kiemTraNguonChiaSe, tenNguonGhiAm } from './nguonGhiAm.js'

const stream = (surface, audio = true, live = true) => ({
  getVideoTracks: () => [
    { readyState: live ? 'live' : 'ended', getSettings: () => ({ displaySurface: surface }) },
  ],
  getAudioTracks: () => (audio ? [{ readyState: 'live' }] : []),
})
test('tab requests audio without system audio', () => {
  assert.equal(tuyChonChiaSe('tab').video.displaySurface, 'browser')
  assert.equal(tuyChonChiaSe('tab').audio, true)
  assert.equal(tuyChonChiaSe('tab').systemAudio, 'exclude')
  kiemTraNguonChiaSe(stream('browser'), 'tab')
})
test('window requests window audio and rejects selecting a monitor', () => {
  assert.equal(tuyChonChiaSe('window').windowAudio, 'window')
  assert.equal(tuyChonChiaSe('window').systemAudio, 'exclude')
  kiemTraNguonChiaSe(stream('window'), 'window')
  assert.throws(() => kiemTraNguonChiaSe(stream('monitor'), 'window'))
})
test('whole machine requests system audio', () => {
  assert.equal(tuyChonChiaSe('screen').systemAudio, 'include')
  kiemTraNguonChiaSe(stream('monitor'), 'screen')
})
test('reject missing audio, unknown surface and ended sharing', () => {
  for (const [source, surface] of [
    ['tab', 'browser'],
    ['window', 'window'],
    ['screen', 'monitor'],
  ]) {
    assert.throws(() => kiemTraNguonChiaSe(stream(surface, false), source))
    assert.throws(() => kiemTraNguonChiaSe(stream(surface, true, false), source))
    assert.throws(() => kiemTraNguonChiaSe(stream(undefined), source))
  }
})
test('recording names distinguish mixed sources', () => {
  assert.equal(tenNguonGhiAm('mic', true), 'mic')
  assert.equal(tenNguonGhiAm('tab', true), 'tab-mic')
  assert.equal(tenNguonGhiAm('screen', false), 'screen')
})
