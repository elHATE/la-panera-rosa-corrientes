const root = document.querySelector('[data-music-control]');
if (root) {
  const audio = root.querySelector('[data-music-audio]');
  const button = root.querySelector('[data-music-toggle]');
  const label = root.querySelector('[data-music-label]');
  const status = root.querySelector('[data-music-status]');
  const key = 'panera_music_session';
  let pending = false, enabled = true, savedTime = 0;
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || '{}');
    enabled = saved.enabled !== false;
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
  const play = async (automatic = false) => {
    if (pending) return;
    pending = true; enabled = true; button.disabled = true; status.textContent = '';
    if (!audio.hasAttribute('src')) audio.src = audio.dataset.src;
    try { await audio.play(); enabled = true; save(); }
    catch {
      // An autoplay denial is not the visitor choosing to switch the music off.
      // Keep the actual paused state visible, and allow a manual retry.
      if (!automatic) status.textContent = root.dataset.error;
      save();
    }
    finally { pending = false; button.disabled = false; render(); }
  };
  button.addEventListener('click', () => {
    if (pending) return;
    if (audio.paused) void play();
    else { enabled = false; audio.pause(); save(); }
  });
  window.addEventListener('pagehide', save);
  // Start by default where browser policy permits; respect an explicit pause in this tab.
  // A browser that denies audible autoplay leaves the music button ready to activate.
  if (enabled) void play(true);
}
