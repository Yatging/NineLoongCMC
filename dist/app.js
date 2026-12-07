const assetData = {
  building: { src: './assets/cmc-building.png', alt: 'Original multi-floor CMC structural model preview', kicker: 'ENVIRONMENT', title: 'Rebuilding CMC', description: 'A multi-floor building reconstruction. Original structure model preview from the development process.' },
  target: { src: './assets/standee-model.png', alt: 'Original yellow Nailong standee model shown from the front and back', kicker: 'TARGET ASSET', title: 'The Nailong standee', description: 'The actual project standee, shown from the front and back. A hit triggers its knockdown response.' },
  obstacle: { src: './assets/leak-obstacle.png', alt: 'Original SCM leak obstacle assembly with warning tape, catch bins, and a wet floor sign', kicker: 'CAMPUS HUMOR', title: 'A familiar leak zone', description: 'The teaching building has frequently experienced water leaks in recent years. This real campus scene, with collection bins, warning tape and a wet-floor sign, inspired the obstacle model and its detours.' }
};
let selectedAsset = 'building';
const $ = (selector) => document.querySelector(selector);
const tabs = [...document.querySelectorAll('[data-asset]')];
function selectAsset(key, moveFocus = false) {
  if (!assetData[key]) return;
  selectedAsset = key;
  for (const tab of tabs) { const active = tab.dataset.asset === key; tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1; if (active && moveFocus) tab.focus(); }
  const data = assetData[key];
  $('#asset-panel').setAttribute('aria-labelledby', `tab-${key}`);
  $('#asset-image').src = data.src;
  $('#asset-image').alt = data.alt;
  $('#asset-kicker').textContent = data.kicker;
  $('#asset-title').textContent = data.title;
  $('#asset-description').textContent = data.description;
  $('#leak-reference').hidden = key !== 'obstacle';
  $('#asset-media').classList.toggle('comparison', key === 'obstacle');
  $('#expand-asset').setAttribute('aria-label', `Enlarge ${data.title} preview`);
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectAsset(tab.dataset.asset));
  tab.addEventListener('keydown', (event) => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) { event.preventDefault(); selectAsset(tabs[next].dataset.asset, true); }
  });
});
function showDialog(dialog) { dialog.showModal(); document.body.classList.add('no-scroll'); }
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => document.getElementById(button.dataset.close).close()));
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('close', () => { document.body.classList.remove('no-scroll'); });
  dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
});
$('#expand-asset').addEventListener('click', () => { const data = assetData[selectedAsset]; $('#full-image').src = data.src; $('#full-image').alt = data.alt; $('#full-image-caption').textContent = data.description; showDialog($('#image-dialog')); });
const defaultConfig = { stream: { url: 'https://stream.eagle3dstreaming.com/v5/Yatging/NineLoongCMC_Exe/NineLoongCMC' }, windows: { url: '', version: '', fileName: '', size: '' }, video: { url: '', poster: '', captionsUrl: '', title: 'Gameplay demonstration' } };
function safeURL(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try { const url = new URL(value, window.location.href); return url.protocol === 'https:' || (url.origin === window.location.origin && url.protocol === window.location.protocol) ? url : null; } catch { return null; }
}
const gameFrame = $('#game-stream');
let streamURL = defaultConfig.stream.url;
let streamStopped = false;
function startStream() {
  streamStopped = false;
  $('#stream-paused').hidden = true;
  $('#stream-stop').textContent = 'STOP SESSION';
  $('#stream-status').textContent = 'Connecting to the game. First launch may take a few minutes.';
  gameFrame.src = streamURL;
}
function configureStream(value) {
  const url = safeURL(value);
  if (url && url.origin === 'https://stream.eagle3dstreaming.com') streamURL = url.href;
  document.querySelectorAll('[data-stream-link]').forEach(link => { link.href = streamURL; });
  startStream();
}
$('#stream-restart').addEventListener('click', startStream);
$('#stream-resume').addEventListener('click', startStream);
$('#stream-stop').addEventListener('click', () => {
  if (streamStopped) { startStream(); return; }
  streamStopped = true;
  gameFrame.removeAttribute('src');
  $('#stream-paused').hidden = false;
  $('#stream-stop').textContent = 'START SESSION';
  $('#stream-status').textContent = 'Session stopped. Choose Start game to reconnect.';
});
$('#stream-fullscreen').addEventListener('click', async () => {
  const player = $('#stream-player');
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (player.requestFullscreen) await player.requestFullscreen();
    else { $('#stream-status').textContent = 'Use Open separately for a larger game window.'; return; }
    gameFrame.focus();
  } catch { $('#stream-status').textContent = 'Fullscreen is unavailable here. Use Open separately instead.'; }
});
document.addEventListener('fullscreenchange', () => { $('#stream-fullscreen').textContent = document.fullscreenElement ? 'EXIT FULLSCREEN' : 'FULLSCREEN'; });
window.addEventListener('message', event => {
  if (streamStopped || event.source !== gameFrame.contentWindow || event.origin !== new URL(streamURL).origin) return;
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  const messages = {
    'session.queued': 'Waiting for a cloud computer. Please keep this page open.',
    'stage1_inqueued': 'Waiting for a cloud computer. Please keep this page open.',
    'session.hostFound': 'Cloud computer found. Starting your game.',
    'session.hostReserved': 'Cloud computer found. Starting your game.',
    'stage2_deQueued': 'Cloud computer found. Starting your game.',
    'stage3_slotOccupied': 'Cloud computer found. Starting your game.',
    'build.acquiring': 'Preparing the game on your cloud computer.',
    'build.preparing': 'Preparing the game on your cloud computer.',
    'stream.ready': 'Ready. Click inside the game to enable controls and sound.',
    'stage4_playBtnShowedUp': 'Ready. Click inside the game to enable controls and sound.',
    'stream.playing': 'Game connected. Click inside to play; press Esc to release the mouse.',
    'stage5_playBtnPressed': 'Game connected. Click inside to play; press Esc to release the mouse.',
    'session.ending': 'The session is ending. Choose Reconnect to start again.',
    'sessionEnding': 'The session is ending. Choose Reconnect to start again.'
  };
  if (messages[data.type]) $('#stream-status').textContent = messages[data.type];
});
fetch('./game-config.json', { cache: 'no-cache' })
  .then(response => { if (!response.ok) throw new Error('Configuration unavailable'); return response.json(); })
  .then(data => {
    const config = { stream: { ...defaultConfig.stream, ...data.stream }, windows: { ...defaultConfig.windows, ...data.windows }, video: { ...defaultConfig.video, ...data.video } };
    configureStream(config.stream.url);
    const downloadURL = safeURL(config.windows.url);
    const downloadMeta = [config.windows.version, config.windows.fileName, config.windows.size].filter(value => typeof value === 'string' && value).join(' / ');
    document.querySelectorAll('[data-download]').forEach(link => {
      if (downloadURL) { link.href = downloadURL.href; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.removeAttribute('aria-disabled'); }
      else { link.href = '#download'; link.setAttribute('aria-disabled', 'true'); }
    });
    $('#windows-status').textContent = downloadURL ? downloadMeta || 'Windows download available' : 'The Windows download will be available here soon.';
    $('#windows-status').classList.toggle('ready', Boolean(downloadURL));
    $('#hero-release-status').textContent = downloadURL ? 'WINDOWS GAME PACKAGE' + (config.windows.size ? ' / ' + config.windows.size : '') : 'Windows download coming soon';
    const videoURL = safeURL(config.video.url), posterURL = safeURL(config.video.poster), captionsURL = safeURL(config.video.captionsUrl);
    const video = $('#gameplay-video');
    if (posterURL) video.poster = posterURL.href;
    const youtubeHosts = ['youtu.be', 'www.youtube.com', 'youtube.com'];
    const youtubeId = videoURL && youtubeHosts.includes(videoURL.hostname) ? (videoURL.hostname === 'youtu.be' ? videoURL.pathname.slice(1) : videoURL.searchParams.get('v')) : null;
    if (youtubeId && /^[A-Za-z0-9_-]{11}$/.test(youtubeId)) {
      const youtube = $('#gameplay-youtube');
      youtube.src = `https://www.youtube-nocookie.com/embed/${youtubeId}`;
      youtube.hidden = false;
      $('#video-placeholder').hidden = true;
      $('#video-caption').textContent = config.video.title || 'GAMEPLAY DEMONSTRATION';
    } else if (videoURL) {
      video.src = videoURL.href;
      video.setAttribute('aria-label', config.video.title || 'Gameplay demonstration');
      if (captionsURL) { const track = document.createElement('track'); track.kind = 'captions'; track.label = 'English'; track.srclang = 'en'; track.src = captionsURL.href; video.append(track); }
      video.hidden = false; $('#video-placeholder').hidden = true;
      $('#video-caption').textContent = config.video.title || 'GAMEPLAY DEMONSTRATION';
      video.addEventListener('error', () => { video.hidden = true; $('#video-placeholder').hidden = false; $('#video-status').textContent = 'The video is temporarily unavailable. Please try again later.'; $('#video-caption').textContent = 'GAMEPLAY DEMONSTRATION'; });
    }
  })
  .catch(() => { if (!gameFrame.hasAttribute('src') && !streamStopped) configureStream(defaultConfig.stream.url); $('#windows-status').textContent = 'Download information is temporarily unavailable.'; $('#hero-release-status').textContent = 'Download information is temporarily unavailable'; });
