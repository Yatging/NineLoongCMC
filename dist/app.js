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
  dialog.addEventListener('close', () => { document.body.classList.remove('no-scroll'); });
  dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
});
$('#expand-asset').addEventListener('click', () => { const data = assetData[selectedAsset]; $('#full-image').src = data.src; $('#full-image').alt = data.alt; $('#full-image-caption').textContent = data.description; showDialog($('#image-dialog')); });
const defaultConfig = { windows: { url: '', version: '', fileName: '', size: '' }, video: { url: '', poster: '', captionsUrl: '', title: 'Gameplay demonstration' } };
function safeURL(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try { const url = new URL(value, window.location.href); return url.protocol === 'https:' || (url.origin === window.location.origin && url.protocol === window.location.protocol) ? url : null; } catch { return null; }
}
fetch('./game-config.json', { cache: 'no-cache' })
  .then(response => { if (!response.ok) throw new Error('Configuration unavailable'); return response.json(); })
  .then(data => {
    const config = { windows: { ...defaultConfig.windows, ...data.windows }, video: { ...defaultConfig.video, ...data.video } };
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
    if (videoURL) {
      video.src = videoURL.href;
      video.setAttribute('aria-label', config.video.title || 'Gameplay demonstration');
      if (captionsURL) { const track = document.createElement('track'); track.kind = 'captions'; track.label = 'English'; track.srclang = 'en'; track.src = captionsURL.href; video.append(track); }
      video.hidden = false; $('#video-placeholder').hidden = true;
      $('#video-caption').textContent = config.video.title || 'GAMEPLAY DEMONSTRATION';
      video.addEventListener('error', () => { video.hidden = true; $('#video-placeholder').hidden = false; $('#video-status').textContent = 'The video is temporarily unavailable. Please try again later.'; $('#video-caption').textContent = 'GAMEPLAY DEMONSTRATION'; });
    }
  })
  .catch(() => { $('#windows-status').textContent = 'Download information is temporarily unavailable.'; $('#hero-release-status').textContent = 'Download information is temporarily unavailable'; });
