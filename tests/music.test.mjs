import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { test } from 'node:test';
const code = readFileSync(new URL('../src/scripts/music.js', import.meta.url), 'utf8');
function harness(saved = null, blocked = false, rejected = false) {
  const audio = new EventTarget(), button = new EventTarget(), window = new EventTarget();
  const label = {}, status = {}, attrs = {};
  let calls = 0, stored = saved;
  Object.assign(audio, { paused: true, dataset: { src: '/base/assets/panera-theme.mp3' }, currentTime: 0, duration: 30,
    hasAttribute: () => !!audio.src,
    play: async () => { calls++; if (rejected) throw Error('Blocked'); audio.paused = false; audio.dispatchEvent(new Event('play')); },
    pause: () => { audio.paused = true; audio.dispatchEvent(new Event('pause')); },
  });
  button.setAttribute = (name, value) => attrs[name] = value;
  button.classList = { toggle() {} };
  const elements = { '[data-music-audio]': audio, '[data-music-toggle]': button, '[data-music-label]': label, '[data-music-status]': status };
  const root = { dataset: { play: 'Activar música', pause: 'Pausar música', error: 'Error' }, querySelector: key => elements[key] };
  vm.runInNewContext(code, { document: { querySelector: () => root }, window,
    sessionStorage: { getItem: () => { if (blocked) throw Error(); return stored; }, setItem: (key, value) => { if (blocked) throw Error(); stored = value; } },
  });
  return { audio, button, label, status, attrs, window, calls: () => calls, stored: () => stored, click: () => button.dispatchEvent(new Event('click')) };
}
const settle = () => new Promise(resolve => setImmediate(resolve));
test('first visit attempts quiet autoplay; explicit pause preserves choice', async () => {
  const h = harness(); await settle(); assert.equal(h.calls(), 1); assert.equal(h.audio.volume, .18);
  assert.equal(h.attrs['aria-label'], 'Pausar música');
  h.audio.currentTime = 12; h.click();
  assert.deepEqual(JSON.parse(h.stored()), { enabled: false, time: 12 });
  assert.equal(h.attrs['aria-label'], 'Activar música');
});
test('an explicit pause suppresses autoplay on another page; enabled playback resumes', async () => {
  const off = harness(JSON.stringify({ enabled: false, time: 12 })); assert.equal(off.calls(), 0);
  const on = harness(JSON.stringify({ enabled: true, time: 12 })); await settle();
  assert.equal(on.calls(), 1); on.audio.dispatchEvent(new Event('loadedmetadata')); assert.equal(on.audio.currentTime, 12);
  on.audio.currentTime = 15; on.window.dispatchEvent(new Event('pagehide')); assert.equal(JSON.parse(on.stored()).time, 15);
});
test('browser rejection and unavailable storage leave the control usable', async () => {
  const failed = harness(null, false, true); await settle();
  assert.equal(failed.status.textContent, ''); assert.equal(JSON.parse(failed.stored()).enabled, true);
  assert.equal(failed.attrs['aria-label'], 'Activar música'); failed.click(); await settle();
  assert.equal(failed.button.disabled, false); assert.equal(failed.audio.paused, true); assert.equal(failed.status.textContent, 'Error');
  const blocked = harness('broken', true); await settle(); assert.equal(blocked.audio.paused, false);
});
