const assetData = {
  building: { src: './assets/cmc-building.png', alt: 'Original multi-floor CMC structural model preview', kicker: 'ENVIRONMENT', title: 'Rebuilding CMC', description: 'A multi-floor building reconstruction. Original structure model preview from the development process.' },
  target: { src: './assets/standee-model.png', alt: 'Original yellow Nailong standee model shown from the front and back', kicker: 'TARGET ASSET', title: 'The Nailong standee', description: 'The actual project standee, shown from the front and back. A hit triggers its knockdown response.' },
  obstacle: { src: './assets/leak-obstacle.png', alt: 'Original SCM leak obstacle assembly with warning tape, catch bins, and a wet floor sign', kicker: 'CAMPUS HUMOR', title: 'A familiar leak zone', description: 'The original obstacle assembly turns an SCM reference into a reason to find another route.' }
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
  dialog.addEventListener('close', () => { document.body.classList.remove('no-scroll'); if (dialog.id === 'launch-dialog') { $('#stream-container').replaceChildren(); $('#stream-container').hidden = true; dialog.classList.remove('streaming'); } });
  dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
});
$('#expand-asset').addEventListener('click', () => { const data = assetData[selectedAsset]; $('#full-image').src = data.src; $('#full-image').alt = data.alt; $('#full-image-caption').textContent = data.description; showDialog($('#image-dialog')); });
const targets = [...document.querySelectorAll('.standee')];
function updateDemo() {
  const down = targets.filter(target => target.getAttribute('aria-pressed') === 'true').length;
  $('#remaining').textContent = String(targets.length - down);
  $('#knocked').textContent = String(down);
  $('#demo-result').textContent = down === targets.length ? 'MISSION COMPLETE!' : down ? 'TARGET DOWN. KEEP SEARCHING.' : 'FIND YOUR TARGET. TAKE YOUR SHOT.';
  $('#demo-result').classList.toggle('won', down === targets.length);
}
targets.forEach((target, index) => target.addEventListener('click', () => { if (target.getAttribute('aria-pressed') === 'true') return; target.setAttribute('aria-pressed', 'true'); target.setAttribute('aria-label', `Target ${index + 1} knocked down`); updateDemo(); }));
$('#reset-demo').addEventListener('click', () => { targets.forEach((target, index) => { target.setAttribute('aria-pressed', 'false'); target.setAttribute('aria-label', `Knock down target ${index + 1}`); }); updateDemo(); });
const defaultConfig = { windows: { url: '', version: '', fileName: '', size: '' }, online: { url: '', mode: 'external' } };
let config = defaultConfig;
let configProblem = false;
function safeURL(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try { const url = new URL(value, window.location.href); return url.protocol === 'https:' || (url.origin === window.location.origin && url.protocol === window.location.protocol) ? url : null; } catch { return null; }
}
const configReady = fetch('./game-config.json', { cache: 'no-cache' })
  .then(response => { if (!response.ok) throw new Error('Configuration unavailable'); return response.json(); })
  .then(data => { config = { windows: { ...defaultConfig.windows, ...data.windows }, online: { ...defaultConfig.online, ...data.online } }; })
  .catch(() => { configProblem = true; })
  .finally(() => {
    const windowsReady = Boolean(safeURL(config.windows.url));
    const onlineReady = Boolean(safeURL(config.online.url));
    $('#windows-status').textContent = windowsReady ? `Available${config.windows.version ? ` / ${config.windows.version}` : ''}` : 'Release link not connected yet';
    $('#online-status').textContent = onlineReady ? 'Online session available' : 'Online session not connected yet';
    $('#windows-status').classList.toggle('ready', windowsReady);
    $('#online-status').classList.toggle('ready', onlineReady);
    $('#hero-release-status').textContent = windowsReady && onlineReady ? 'Windows build and online session available' : windowsReady ? 'Windows build available / online session coming soon' : onlineReady ? 'Online session available / Windows release coming soon' : 'Windows build & browser session: awaiting release links';
    if (configProblem) $('#hero-release-status').textContent = 'Release information is temporarily unavailable';
  });
async function launch(type) {
  await configReady;
  const online = type === 'online';
  const detail = online ? config.online : config.windows;
  const url = safeURL(detail.url);
  const dialog = $('#launch-dialog');
  $('#launch-title').textContent = online ? 'PLAY ONLINE' : 'WINDOWS BUILD';
  $('#launch-kicker').textContent = online ? 'BROWSER EXPERIENCE' : 'DESKTOP EXPERIENCE';
  $('#launch-link').hidden = true;
  $('#start-stream').hidden = true;
  $('#launch-meta').textContent = '';
  $('#stream-container').hidden = true;
  $('#stream-container').replaceChildren();
  dialog.classList.remove('streaming');
  if (!url) {
    $('#launch-message').textContent = configProblem ? 'Release information could not be loaded. Please try again later.' : online ? 'The online game session is not available yet. This entrance will connect to the hosted game when it is ready.' : 'The Windows download has not been published here yet. Check back for the packaged game.';
    $('#launch-note').textContent = online ? 'You can explore the project and try the target mechanic preview on this page.' : 'The desktop release will include the executable and the files it needs to run.';
  } else if (online) {
    $('#launch-message').textContent = 'Enter the hosted CMC game session. A stable connection and a keyboard and mouse are recommended.';
    $('#launch-note').textContent = 'Availability depends on the hosted session. Your browser may ask you to click inside the game to capture controls.';
    if (detail.mode === 'embed') { $('#start-stream').hidden = false; } else { $('#launch-link').textContent = 'OPEN GAME SESSION'; $('#launch-link').href = url.href; $('#launch-link').target = '_blank'; $('#launch-link').rel = 'noopener noreferrer'; $('#launch-link').removeAttribute('download'); $('#launch-link').hidden = false; }
  } else {
    $('#launch-message').textContent = 'Download the Windows game package. Extract the ZIP if provided, then run the included executable.';
    $('#launch-meta').textContent = [detail.version, detail.fileName, detail.size].filter(value => typeof value === 'string' && value).join(' / ');
    $('#launch-link').textContent = 'DOWNLOAD GAME'; $('#launch-link').href = url.href; $('#launch-link').target = '_blank'; $('#launch-link').rel = 'noopener noreferrer'; $('#launch-link').hidden = false; $('#launch-link').removeAttribute('download');
    if (url.origin === window.location.origin) $('#launch-link').setAttribute('download', detail.fileName || '');
    $('#launch-note').textContent = 'Keep the executable together with the packaged game files.';
  }
  showDialog(dialog);
}
document.querySelectorAll('[data-launch]').forEach(button => button.addEventListener('click', () => launch(button.dataset.launch)));
$('#start-stream').addEventListener('click', () => {
  const url = safeURL(config.online.url);
  if (!url) return;
  const iframe = document.createElement('iframe'); iframe.title = 'Nine Loong CMC online game'; iframe.src = url.href; iframe.allow = 'autoplay; fullscreen; gamepad'; iframe.allowFullscreen = true; iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-pointer-lock allow-forms'); iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  const fallback = document.createElement('a'); fallback.textContent = 'Open the game in a separate tab'; fallback.href = url.href; fallback.target = '_blank'; fallback.rel = 'noopener noreferrer'; fallback.className = 'stream-fallback';
  $('#stream-container').replaceChildren(iframe, fallback); $('#stream-container').hidden = false; $('#launch-dialog').classList.add('streaming'); $('#start-stream').hidden = true; iframe.focus();
});
