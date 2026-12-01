const root = document.querySelector('[data-music-control]');
if (root) {
  const audio = root.querySelector('[data-music-audio]');
  const button = root.querySelector('[data-music-toggle]');
  const label = root.querySelector('[data-music-label]');
  const status = root.querySelector('[data-music-status]');
  const key = 'panera_music_session';
  let pending = false, enabled = false, savedTime = 0;
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || '{}');
    enabled = saved.enabled === true;
    savedTime = Number.isFinite(saved.time) && saved.time >= 0 ? saved.time : 0;
  } catch { /* Music also works without storage. */ }
  const save = () => { try { sessionStorage.setItem(key, JSON.stringify({ enabled, time: audio.currentTime || 0 })); } catch {} };
  const render = () => {
    const text = audio.paused ? root.dataset.play : root.dataset.pause;
    label.textContent = text; button.setAttribute('aria-label', text); button.title = text;
    button.classList.toggle('is-playing', !audio.paused);
  };
  audio.volume = 0.18;
  audio.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = savedTime % audio.duration;
  }, { once: true });
  audio.addEventListener('play', render);
  audio.addEventListener('pause', render);
  const play = async () => {
    if (pending) return;
    pending = true; button.disabled = true; status.textContent = '';
    if (!audio.hasAttribute('src')) audio.src = audio.dataset.src;
    try { await audio.play(); enabled = true; save(); }
    catch { enabled = false; status.textContent = root.dataset.error; save(); }
    finally { pending = false; button.disabled = false; render(); }
  };
  button.addEventListener('click', () => {
    if (pending) return;
    if (audio.paused) void play();
    else { enabled = false; audio.pause(); save(); }
  });
  window.addEventListener('pagehide', save);
  // Resume only after the visitor explicitly opted in on another page of this tab.
  // Browsers may require another press after navigation; a rejected play stays off.
  if (enabled) void play();
}
