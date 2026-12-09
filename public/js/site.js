// Page behaviour: menu, scroll reveals, copy buttons, download links for the visitor's system,
// and the hero panda with its speech bubble.
document.documentElement.classList.add('js');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const DEBUG = new URLSearchParams(location.search).has('debug');   // ?debug: no autoplay, window.pofi

// ---- nav --------------------------------------------------------------------------------------
const nav = $('.nav'), toggle = $('#nav-toggle'), links = $('#nav-links');
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
});
links.addEventListener('click', (e) => { if (e.target.closest('a')) { links.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); } });
const onScroll = () => nav.classList.toggle('is-stuck', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// ---- reveal -----------------------------------------------------------------------------------
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}, { rootMargin: '0px 0px -12% 0px' });
$$('.reveal').forEach(el => io.observe(el));

// ---- tabs and copy ----------------------------------------------------------------------------
for (const box of $$('[data-tabs]')) {
  const tabs = $$('[role="tab"]', box);
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => t.setAttribute('aria-selected', String(t === tab)));
    $$('[data-panel]', box).forEach(p => { p.hidden = p.dataset.panel !== tab.dataset.tab; });
  }));
}
for (const btn of $$('.copy')) {
  btn.addEventListener('click', async () => {
    const text = btn.parentElement.querySelector('code').innerText.trim();
    try { await navigator.clipboard.writeText(text); btn.textContent = 'Kopyalandı'; }
    catch { btn.textContent = 'Seçip kopyala'; }
    setTimeout(() => { btn.textContent = 'Kopyala'; }, 1800);
  });
}

// ---- downloads --------------------------------------------------------------------------------
// The buttons are filled from the latest GitHub release. Until that answers (or if it cannot,
// e.g. offline or rate limited) they point at the files of FALLBACK_TAG, named the way the
// packaging workflow names them.
const REPO = 'ipeq32/pofuduk';
const FALLBACK_TAG = 'v0.1.0';
const ASSETS = {
  'win-x64': /-win-x64\.exe$/i, 'win-arm64': /-win-arm64\.exe$/i,
  'mac-arm64': /-mac-arm64\.dmg$/i, 'mac-x64': /-mac-x64\.dmg$/i,
  appimage: /-linux-x86_64\.AppImage$/i, deb: /-linux-amd64\.deb$/i, rpm: /-linux-x86_64\.rpm$/i,
};
const FALLBACK = (v) => ({
  'win-x64': `Pofuduk-${v}-win-x64.exe`, 'win-arm64': `Pofuduk-${v}-win-arm64.exe`,
  'mac-arm64': `Pofuduk-${v}-mac-arm64.dmg`, 'mac-x64': `Pofuduk-${v}-mac-x64.dmg`,
  appimage: `Pofuduk-${v}-linux-x86_64.AppImage`, deb: `Pofuduk-${v}-linux-amd64.deb`, rpm: `Pofuduk-${v}-linux-x86_64.rpm`,
});
const LABEL = {
  'win-x64': 'Windows · x64', 'win-arm64': 'Windows · ARM', 'mac-arm64': 'macOS · Apple Silicon', 'mac-x64': 'macOS · Intel',
  appimage: 'Linux · AppImage', deb: 'Linux · .deb', rpm: 'Linux · .rpm',
};
const mb = (n) => n ? ` · ${(n / 1048576).toFixed(0)} MB` : '';

async function detectSystem() {
  const ua = navigator.userAgent;
  if (/Android|iPhone|iPad|iPod/i.test(ua)) return { os: null };
  const os = /Windows/i.test(ua) ? 'windows' : /Macintosh|Mac OS X/i.test(ua) ? 'mac' : /Linux|X11|CrOS/i.test(ua) ? 'linux' : null;
  let arch = '';
  try { arch = (await navigator.userAgentData?.getHighEntropyValues?.(['architecture']))?.architecture || ''; } catch { /* not offered */ }
  const pick = os === 'windows' ? (arch === 'arm' ? 'win-arm64' : 'win-x64')
    : os === 'mac' ? (arch === 'x86' ? 'mac-x64' : 'mac-arm64')
    : os === 'linux' ? 'appimage' : null;
  return { os, pick };
}

function applyDownloads(release, sys) {
  const version = release.tag.replace(/^v/, '');
  for (const a of $$('[data-asset]')) {
    const asset = release.files[a.dataset.asset];
    if (!asset) { a.remove(); continue; }
    a.href = asset.url;
    a.setAttribute('download', '');
    a.title = asset.name + mb(asset.size);
  }
  for (const card of $$('.dl-card')) {
    if (!$('[data-asset]', card)) {
      $('.dl-buttons', card).outerHTML = '<p class="small"><b>Bu sistemin paketi hazırlanıyor.</b> Şimdilik kaynak koddan çalıştırabilirsin.</p>';
    }
    if (card.dataset.os === sys.os) {
      card.classList.add('is-yours');
      if (!$('.yours', card)) $('h3', card).insertAdjacentHTML('beforeend', '<span class="yours">Senin sistemin</span>');
    }
  }
  $('#dl-version').innerHTML = `Sürüm ${version} · <a href="https://github.com/${REPO}/releases" rel="noopener">bütün sürümler</a>`;
  const hero = $('#hero-download'), meta = $('#hero-meta');
  const mine = sys.pick && release.files[sys.pick];
  if (mine) {
    hero.href = mine.url; hero.setAttribute('download', '');
    $('#hero-download-label').textContent = "Pofuduk'u indir";
    meta.textContent = `${LABEL[sys.pick]} · sürüm ${version}${mb(mine.size)}. Ücretsiz ve MIT lisanslı.`;
  } else {
    hero.href = '#indir'; hero.removeAttribute('download');
    $('#hero-download-label').textContent = 'İndirme seçenekleri';
    meta.textContent = sys.os ? 'Ücretsiz ve MIT lisanslı. Linux, Windows ve macOS.' : 'Pofuduk bir masaüstü uygulaması: Linux, Windows ve macOS.';
  }
}

async function latestRelease() {
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const json = await res.json();
  const files = {};
  for (const [key, re] of Object.entries(ASSETS)) {
    const a = json.assets?.find(x => re.test(x.name));
    if (a) files[key] = { name: a.name, url: a.browser_download_url, size: a.size };
  }
  return { tag: json.tag_name, files };
}

(async () => {
  const sys = await detectSystem();
  const v = FALLBACK_TAG.replace(/^v/, '');
  const fallback = { tag: FALLBACK_TAG, files: Object.fromEntries(Object.entries(FALLBACK(v)).map(([k, name]) => [k, { name, url: `https://github.com/${REPO}/releases/download/${FALLBACK_TAG}/${name}` }])) };
  // the fallback first, so the buttons work at once; the live list only replaces it when it has files
  const keep = $('#dl-grid').innerHTML;
  applyDownloads(fallback, sys);
  try {
    const live = await latestRelease();
    if (Object.keys(live.files).length) { $('#dl-grid').innerHTML = keep; applyDownloads(live, sys); }
  } catch { /* the fallback stays */ }
})();

// ---- hero: the panda --------------------------------------------------------------------------
const stage = $('#stage'), wrap = $('#panda-wrap'), canvas = $('#panda'), bubble = $('#bubble'), term = $('#term');
let panda = null, bubbleTimer = 0, bubbleRaf = 0, heroVisible = true;
new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe(stage);

function headPoint() {
  if (panda) return panda.headPoint();
  const img = $('#panda-fallback').getBoundingClientRect();
  return { x: img.left + scrollX + img.width / 2, y: img.top + scrollY };
}
function placeBubble() {
  const hp = headPoint(), s = stage.getBoundingClientRect();
  const x = hp.x - (s.left + scrollX), y = hp.y - (s.top + scrollY);
  const left = Math.max(0, Math.min(x + 34, s.width - bubble.offsetWidth));
  bubble.style.left = `${left}px`; bubble.style.top = `${Math.max(bubble.offsetHeight, y + 6)}px`;
  bubble.style.setProperty('--tail', `${Math.max(10, Math.min(x - left, bubble.offsetWidth - 24))}px`);
}
function say(text, ms = 3200) {
  bubble.textContent = text;
  placeBubble();
  bubble.classList.add('is-on');
  panda?.talk(Math.min(1600, 300 + text.length * 35));
  clearTimeout(bubbleTimer);
  cancelAnimationFrame(bubbleRaf);
  const follow = () => { placeBubble(); bubbleRaf = requestAnimationFrame(follow); };
  if (!calm) follow();
  bubbleTimer = setTimeout(() => { bubble.classList.remove('is-on'); cancelAnimationFrame(bubbleRaf); }, ms);
}

const DONE = { text: 'Claude bitti!', sub: 'site taslağı' };
const actions = {
  wave() { panda?.act('wave', 2200); say('Selam! Ben Pofi.', 2400); },
  dance() { panda?.act('dance', 4200); say('♪ Bambu bambu ♪', 3600); },
  sign() { panda?.sign(DONE, 6500); say('4 dakika sürdü. Ana sayfanın taslağı hazır.', 5200); },
};
for (const btn of $$('[data-act]')) {
  btn.addEventListener('click', () => {
    if (btn.hasAttribute('data-scroll-stage')) {
      stage.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
      setTimeout(() => actions[btn.dataset.act](), calm ? 0 : 600);
    } else actions[btn.dataset.act]();
  });
}

const POKES = ['Hihi, gıdıklanıyorum!', 'Buradayım!', 'Bambu getirdin mi?', 'Pofi hazır!', 'Bir iş mi var?'];
const IDLE = [
  'Haftalık Claude limitin %80\'de. Bu hızla perşembe dolar.',
  'Bir saattir ekrandasın. Su içmeye ne dersin? 💧',
  'Codex hâlâ çalışıyor, bitince haber veririm.',
  'İşlemci rahat, bellek rahat. Ben de rahatım.',
];

async function playTerminal() {
  const lines = $$('span', term).filter(s => !s.classList.contains('t-dim'));
  if (calm) return;
  term.classList.add('is-typing');
  lines.forEach(l => l.classList.remove('on'));
  for (const l of lines) {
    while (!heroVisible) await sleep(400);
    await sleep(l.classList.contains('t-done') ? 1100 : 750);
    l.classList.add('on');
  }
}

async function heroScript() {
  if (calm || DEBUG) return;
  await sleep(500);
  actions.wave();
  await playTerminal();
  actions.sign();
  let i = 0;
  for (;;) {
    await sleep(14000);
    while (!heroVisible || document.hidden) await sleep(1000);
    if (bubble.classList.contains('is-on')) continue;
    const line = IDLE[i++ % IDLE.length];
    if (line.includes('limit')) panda?.act('think', 2600);
    say(line, 4200);
  }
}

async function startPanda() {
  const probe = document.createElement('canvas');
  if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('no WebGL');
  const [{ createPanda }] = await Promise.all([import('./panda.js'), document.fonts?.load('900 60px Nunito').catch(() => {})]);
  panda = await createPanda(canvas, { model: 'models/panda.glb', calm });
  panda.onPoke((kind) => say(kind === 'dizzy' ? 'Başım döndü…' : POKES[Math.floor(Math.random() * POKES.length)], 1800));
  wrap.classList.add('is-ready');
  if (DEBUG) window.pofi = panda;
}

startPanda().catch((err) => {
  console.warn('panda:', err?.message || err);
  wrap.classList.add('is-fallback');
  canvas.hidden = true;
  $('#panda-fallback').hidden = false;
}).finally(() => { heroScript(); });
