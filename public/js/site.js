// Page behaviour: theme and language, menu, scroll reveals, the animated feature demos, tabs and
// copy buttons, download links for the visitor's system, and the hero panda with its bubble.
// Every visible string comes from the page's #i18n block, so one script serves both languages.
document.documentElement.classList.add('js');
const T = JSON.parse(document.getElementById('i18n').textContent);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } },
};
const DEBUG = new URLSearchParams(location.search).has('debug');   // ?debug: no autoplay, window.pofi

// ---- theme ------------------------------------------------------------------------------------
// theme.js already set data-theme before paint; this is the button and following the system.
const root = document.documentElement, themeBtn = $('#theme-toggle');
const themeLabel = () => themeBtn.setAttribute('aria-label', root.dataset.theme === 'dark' ? T.toLight : T.toDark);
themeLabel();
themeBtn.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  if (!calm) root.classList.add('theme-anim');
  root.dataset.theme = next;
  store.set('pofuduk-theme', next);
  themeLabel();
  setTimeout(() => root.classList.remove('theme-anim'), 450);
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  if (store.get('pofuduk-theme')) return;   // the visitor chose one
  root.dataset.theme = e.matches ? 'dark' : 'light';
  themeLabel();
});

// ---- the other language -----------------------------------------------------------------------
(() => {
  const first = (navigator.languages?.[0] || navigator.language || '').toLowerCase();
  const wantsOther = T.lang === 'tr' ? first && !first.startsWith('tr') : first.startsWith('tr');
  if (!wantsOther || store.get('pofuduk-lang-hint')) return;
  $('#lang-hint-text').textContent = T.hint.text;
  const link = $('#lang-hint-link');
  link.textContent = `${T.hint.link} →`; link.href = T.hint.href;
  const x = $('#lang-hint-x');
  x.setAttribute('aria-label', T.hintClose);
  x.addEventListener('click', () => { $('#lang-hint').hidden = true; store.set('pofuduk-lang-hint', '1'); });
  $('#lang-hint').hidden = false;
})();

// ---- nav --------------------------------------------------------------------------------------
const nav = $('#nav'), toggle = $('#nav-toggle'), links = $('#nav-links');
const setMenu = (open) => {
  links.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? T.menuClose : T.menuOpen);
};
toggle.addEventListener('click', () => setMenu(!links.classList.contains('is-open')));
links.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
// the tools strip under the hero: "+12" shows the rest of the list
for (const b of $$('.works-toggle')) b.addEventListener('click', () => {
  const ul = b.closest('ul'), first = $('.works-extra', ul);
  ul.classList.add('is-open');
  b.closest('li').remove();
  first.tabIndex = -1; first.focus({ preventScroll: true });
});
// a link to a FAQ answer opens it
const openTarget = () => { const t = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t?.tagName === 'DETAILS') t.open = true; };
addEventListener('hashchange', openTarget); openTarget();
const onScroll = () => nav.classList.toggle('is-stuck', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// highlight the section in view
const navFor = new Map($$('a[href^="#"]', links).map(a => [a.getAttribute('href').slice(1), a]));
const spy = new IntersectionObserver((entries) => {
  for (const e of entries) navFor.get(e.target.id)?.classList.toggle('is-active', e.isIntersecting);
}, { rootMargin: '-45% 0px -50% 0px' });
for (const id of navFor.keys()) { const s = document.getElementById(id); if (s) spy.observe(s); }

// ---- reveal -----------------------------------------------------------------------------------
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}, { rootMargin: '0px 0px -10% 0px' });
$$('.reveal').forEach(el => io.observe(el));

// ---- feature demos ----------------------------------------------------------------------------
// Each [data-step] appears after its own delay (ms) while the card is on screen, then the demo
// holds and starts over. Off screen it stops; reduced motion shows the finished state.
for (const demo of $$('[data-demo]')) {
  const steps = $$('[data-step]', demo);
  if (calm) { steps.forEach(s => s.classList.add('on')); continue; }
  let visible = false, running = false;
  const run = async () => {
    if (running) return;
    running = true;
    while (visible) {
      steps.forEach(s => s.classList.remove('on'));
      demo.classList.remove('is-playing'); void demo.offsetWidth; demo.classList.add('is-playing');
      await sleep(400);
      for (const s of steps) {
        await sleep(+s.dataset.step || 600);
        if (!visible) break;
        s.classList.add('on');
      }
      for (let t = 0; t < 50 && visible; t++) await sleep(100);   // hold the finished state ~5 s
    }
    running = false;
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) run(); }, { threshold: .4 }).observe(demo);
}

// ---- tabs and copy ----------------------------------------------------------------------------
for (const box of $$('[data-tabs]')) {
  const tabs = $$('[role="tab"]', box);
  const select = (tab) => {
    tabs.forEach(t => { t.setAttribute('aria-selected', String(t === tab)); t.tabIndex = t === tab ? 0 : -1; });
    $$('[data-panel]', box).forEach(p => { p.hidden = p.dataset.panel !== tab.dataset.tab; });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const next = tabs[(i + d + tabs.length) % tabs.length];
      select(next); next.focus();
    });
  });
}
for (const btn of $$('.copy')) {
  btn.addEventListener('click', async () => {
    const text = $('code', btn.parentElement).innerText.split('\n').map(l => l.replace(/^[$>]\s?/, '')).join('\n').trim();
    try { await navigator.clipboard.writeText(text); btn.textContent = T.copied; }
    catch { btn.textContent = T.copyFail; }
    setTimeout(() => { btn.textContent = T.copy; }, 1800);
  });
}

// ---- downloads --------------------------------------------------------------------------------
// Each app's buttons are filled from its latest GitHub release. Until that answers (or if it
// cannot: offline, rate limited, no release yet) they point at the files of the app's fallback
// tag, named the way its packaging workflow names them.
const APPS = [
  {
    name: 'Pofuduk', repo: 'ipeq32/pofuduk', tag: 'v0.1.11', grid: '#dl-grid', version: '#dl-version', hero: '#hero-download', meta: true,
    store: 'https://apps.microsoft.com/detail/9N9LNWN95PN6',
    assets: {
      'win-x64': /-win-x64\.exe$/i, 'win-arm64': /-win-arm64\.exe$/i,
      'mac-arm64': /-mac-arm64\.dmg$/i, 'mac-x64': /-mac-x64\.dmg$/i,
      appimage: /-linux-x86_64\.AppImage$/i, deb: /-linux-amd64\.deb$/i, rpm: /-linux-x86_64\.rpm$/i,
    },
    fallback: (v) => ({
      'win-x64': `Pofuduk-${v}-win-x64.exe`, 'win-arm64': `Pofuduk-${v}-win-arm64.exe`,
      'mac-arm64': `Pofuduk-${v}-mac-arm64.dmg`, 'mac-x64': `Pofuduk-${v}-mac-x64.dmg`,
      appimage: `Pofuduk-${v}-linux-x86_64.AppImage`, deb: `Pofuduk-${v}-linux-amd64.deb`, rpm: `Pofuduk-${v}-linux-x86_64.rpm`,
    }),
  },
  {
    name: 'AI Usage', repo: 'ipeq32/ai-usage', tag: 'v1.4.11', grid: '#aiu-grid', version: '#aiu-version', hero: '#hero-aiu', meta: false,
    store: 'https://apps.microsoft.com/detail/9NRPZRM9K45J',
    assets: {
      'win-x64': /-win-x64\.exe$/i, 'mac-arm64': /-mac-arm64\.dmg$/i, 'mac-x64': /-mac-x64\.dmg$/i,
      appimage: /-linux-x86_64\.AppImage$/i, deb: /-linux-amd64\.deb$/i, rpm: /-linux-x86_64\.rpm$/i,
    },
    fallback: (v) => ({
      'win-x64': `AI-Usage-${v}-win-x64.exe`, 'mac-arm64': `AI-Usage-${v}-mac-arm64.dmg`, 'mac-x64': `AI-Usage-${v}-mac-x64.dmg`,
      appimage: `AI-Usage-${v}-linux-x86_64.AppImage`, deb: `AI-Usage-${v}-linux-amd64.deb`, rpm: `AI-Usage-${v}-linux-x86_64.rpm`,
    }),
  },
];
const mb = (n) => n ? ` · ${(n / 1048576).toFixed(0)} MB` : '';

async function detectSystem() {
  const ua = navigator.userAgent;
  if (/Android|iPhone|iPad|iPod/i.test(ua)) return { os: null, picks: [] };
  const os = /Windows/i.test(ua) ? 'windows' : /Macintosh|Mac OS X/i.test(ua) ? 'mac' : /Linux|X11|CrOS/i.test(ua) ? 'linux' : null;
  let arch = '';
  try { arch = (await navigator.userAgentData?.getHighEntropyValues?.(['architecture']))?.architecture || ''; } catch { /* not offered */ }
  // in order of preference: an app without a Windows ARM build gets its x64 one (Windows runs it)
  const picks = os === 'windows' ? (arch === 'arm' ? ['win-arm64', 'win-x64'] : ['win-x64'])
    : os === 'mac' ? (arch === 'x86' ? ['mac-x64'] : ['mac-arm64'])
    : os === 'linux' ? ['appimage'] : [];
  return { os, picks };
}

function applyDownloads(app, release, sys) {
  const grid = $(app.grid);
  if (!grid) return;
  const version = release.tag.replace(/^v/, '');
  for (const a of $$('[data-asset]', grid)) {
    const asset = release.files[a.dataset.asset];
    if (!asset) { a.remove(); continue; }
    a.href = asset.url;
    a.setAttribute('download', '');
    a.title = asset.name + mb(asset.size);
  }
  for (const card of $$('.dl-card', grid)) {
    // a card is still being prepared only when no button is left (the Windows card keeps its Store link)
    if ($('.dl-buttons', card) && !$('.dl-buttons a', card)) {
      $('.dl-buttons', card).outerHTML = `<p class="small">${T.preparing}</p>`;
      $('[data-trial]', card)?.remove();
    }
    if (card.dataset.os === sys.os) {
      card.classList.add('is-yours');
      if (!$('.yours', card)) {
        const tag = document.createElement('span');
        tag.className = 'yours'; tag.textContent = T.yours;
        $('h4', card).append(tag);
      }
    }
  }
  const versionEl = $(app.version);
  if (versionEl) versionEl.innerHTML = `${fill(T.version, { v: version })} · <a href="https://github.com/${app.repo}/releases" rel="noopener">${T.allReleases}</a>`;
  const hero = $(app.hero);
  const pick = sys.picks.find(key => release.files[key]);
  const mine = pick && release.files[pick];
  // on Windows the hero button opens the Microsoft Store page: Microsoft signs that copy and the Store updates it
  const store = sys.os === 'windows' && app.store;
  if (store) {
    hero.href = store; hero.removeAttribute('download');
  } else if (mine) {
    hero.href = mine.url; hero.setAttribute('download', '');
  } else {
    hero.href = `#${grid.closest('.dl-app').id}`; hero.removeAttribute('download');
  }
  if (app.meta) {
    const meta = $('#hero-meta');
    meta.textContent = store ? T.metaStore : mine ? fill(T.metaMine, { label: T.labels[pick], v: version, size: mb(mine.size) })
      : sys.os ? T.metaAny : T.metaPhone;
  }
}

async function latestRelease(app) {
  const res = await fetch(`https://api.github.com/repos/${app.repo}/releases/latest`, { headers: { accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const json = await res.json();
  const files = {};
  for (const [key, re] of Object.entries(app.assets)) {
    const a = json.assets?.find(x => re.test(x.name));
    if (a) files[key] = { name: a.name, url: a.browser_download_url, size: a.size };
  }
  return { tag: json.tag_name, files };
}

(async () => {
  const sys = await detectSystem();
  await Promise.all(APPS.map(async (app) => {
    const grid = $(app.grid);
    if (!grid) return;
    const v = app.tag.replace(/^v/, '');
    const fallback = { tag: app.tag, files: Object.fromEntries(Object.entries(app.fallback(v)).map(([k, name]) => [k, { name, url: `https://github.com/${app.repo}/releases/download/${app.tag}/${name}` }])) };
    // the fallback first, so the buttons work at once; the live list only replaces it when it has files
    const keep = grid.innerHTML;
    applyDownloads(app, fallback, sys);
    try {
      const live = await latestRelease(app);
      if (Object.keys(live.files).length) { grid.innerHTML = keep; applyDownloads(app, live, sys); }
    } catch { /* the fallback stays */ }
  }));
})();

// ---- hero: the panda --------------------------------------------------------------------------
const stage = $('#stage'), wrap = $('#panda-wrap'), canvas = $('#panda'), bubble = $('#bubble');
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
// line: [text, English gloss or null] (the app's own lines stay Turkish on the English page)
function say([text, gloss], ms = 3200) {
  bubble.replaceChildren(text);
  if (gloss) { const g = document.createElement('small'); g.className = 'gloss'; g.textContent = gloss; bubble.append(g); }
  placeBubble();
  bubble.classList.add('is-on');
  panda?.talk(Math.min(1600, 300 + text.length * 35));
  clearTimeout(bubbleTimer);
  cancelAnimationFrame(bubbleRaf);
  const follow = () => { placeBubble(); bubbleRaf = requestAnimationFrame(follow); };
  if (!calm) follow();
  bubbleTimer = setTimeout(() => { bubble.classList.remove('is-on'); cancelAnimationFrame(bubbleRaf); }, ms);
}

const hush = () => { clearTimeout(bubbleTimer); bubble.classList.remove('is-on'); cancelAnimationFrame(bubbleRaf); };

// ---- hero: the film ---------------------------------------------------------------------------
// Nothing of it loads before a click. The two buttons over the picture play its two parts; "4K" is
// there only where the browser says it can play that file smoothly.
const film = $('#film'), video = $('#film-video'), parts = $$('.film-parts button', film), uhd = $('#film-uhd');
const filming = () => !video.paused && !video.ended;
let jump = null;   // the second to go to once the file is open
let dark = null;   // black pictures seen since the 4K file opened; null: no need to look
function watch(from) {
  film.classList.add('is-open'); stage.classList.add('is-watching');
  video.controls = true;
  hush();
  if (from != null) { if (video.readyState) video.currentTime = from; else jump = from; }
  video.play().catch(() => { /* the player's own button is there */ });
}
function mark() {
  if (jump != null) return;
  const t = video.currentTime, from = parts.map(b => +b.dataset.from), end = video.duration || Infinity;
  parts.forEach((b, i) => {
    const to = from[i + 1] ?? end;
    b.style.setProperty('--p', Math.min(1, Math.max(0, (t - from[i]) / (to - from[i]))).toFixed(4));
    b.toggleAttribute('aria-current', film.classList.contains('is-open') && t >= from[i] && t < to);
  });
  film.classList.toggle('is-end', t >= +video.dataset.end);
}
video.controls = false;
video.addEventListener('loadedmetadata', () => { if (jump != null) { video.currentTime = jump; jump = null; } });
$('#film-play').addEventListener('click', () => { watch(); video.focus({ preventScroll: true }); });
for (const b of parts) b.addEventListener('click', () => watch(+b.dataset.from));
for (const e of ['timeupdate', 'seeking', 'play']) video.addEventListener(e, mark);
video.addEventListener('ended', () => { if (heroVisible) say(T.filmEnd, 5200); });

navigator.mediaCapabilities?.decodingInfo({ type: 'file', video: { contentType: video.dataset.uhdType, width: 3840, height: 2160, bitrate: 2e6, framerate: 60 } })
  .then((can) => { uhd.hidden = !(can.supported && can.smooth); }).catch(() => { /* stays hidden */ });
function setUhd(on) {
  const t = video.currentTime;
  uhd.setAttribute('aria-pressed', String(on));
  // the last picture stays up while the other file opens
  const still = document.createElement('canvas');
  if (video.readyState > 1) { still.width = video.videoWidth; still.height = video.videoHeight; still.getContext('2d').drawImage(video, 0, 0); video.after(still); }
  for (const e of ['seeked', 'playing', 'error']) video.addEventListener(e, () => still.remove(), { once: true });
  dark = on ? 0 : null;
  video.src = on ? video.dataset.uhd : $('source', video).src;
  watch(t);
}
uhd.addEventListener('click', () => setUhd(uhd.getAttribute('aria-pressed') !== 'true'));
const noUhd = () => { if (uhd.getAttribute('aria-pressed') === 'true') { uhd.hidden = true; setUhd(false); } };
video.addEventListener('error', noUhd);
// some graphics drivers play a 4K file as a black picture and report no error; no picture of the film is fully black
video.addEventListener('timeupdate', () => {
  if (dark == null || jump != null || video.seeking || video.readyState < 2) return;
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 64; c.height = 36;
  g.drawImage(video, 0, 0, 64, 36);
  if (g.getImageData(0, 0, 64, 36).data.some((n, i) => i % 4 < 3 && n > 4)) dark = null; else if (++dark > 1) noUhd();
});

const actions = {
  wave() { panda?.act('wave', 2200); say(T.hello, 2400); },
  dance() { panda?.act('dance', 4200); say(T.dance, 3600); },
  sign() { panda?.sign(T.sign, 6500); say(T.signSay, 5200); },
};
for (const btn of $$('[data-act]')) btn.addEventListener('click', () => actions[btn.dataset.act]());

// ---- stars ------------------------------------------------------------------------------------
// [data-star="owner/repo"] links ask for a GitHub star. A plain click bursts into stars, then opens
// the repository in a new tab, where the visitor stars it with their account. We only know the link
// was opened, never that a star was given, so the page says thank you, never "you starred it".
// Pofi asks once a visit, a download asks once in a small card, and an opened project isn't asked
// for again in this browser: the other one is, until both are open. "Not now" quiets both for two weeks.
const LATER = 'pofuduk-star-later', QUIET = 14 * 864e5, OPENED = 'pofuduk-stars';
const opened = new Set((() => { try { return JSON.parse(store.get(OPENED) || '[]'); } catch { return []; } })());
if (store.get('pofuduk-star')) opened.add(APPS[0].repo);   // the first version kept a single flag
const waiting = () => APPS.filter(a => !opened.has(a.repo));
const quiet = () => !waiting().length || Date.now() - Number(store.get(LATER) || 0) < QUIET;
const github = (app) => `https://github.com/${app.repo}`;
const starToast = $('#star-toast');
const shown = new Set();
let toastTimer = 0;

// buttons that were opened say thank you; the chip under the panda points at the next project
function paintStars() {
  const chip = $('.chip-star'), next = waiting()[0];
  if (chip && next) { chip.href = github(next); chip.dataset.star = next.repo; }
  for (const a of $$('[data-star]')) a.classList.toggle('is-opened', opened.has(a.dataset.star));
  for (const card of $$('[data-star-card]')) card.classList.toggle('is-done', opened.has(card.dataset.starCard));
  const p = $('#star-progress');
  if (p) p.textContent = !opened.size ? '' : next ? fill(T.starOneLeft, { app: next.name }) : T.starAllDone;
}
paintStars();

function askStar() {
  if (quiet()) return;
  const pof = waiting()[0] === APPS[0];
  panda?.sign(pof ? T.starSign : { ...T.starSign, sub: 'AI Usage' }, 7000);
  say(pof ? T.starAsk : T.starAskAiu, 6500);
  stage.classList.add('is-asking');   // the star chip under the panda lights up while it asks
  setTimeout(() => stage.classList.remove('is-asking'), 7000);
}

// kind: 'dl' after a download (once a page), 'next' after the first project was opened
function showToast(app, kind) {
  if (shown.has(kind) || quiet() || opened.has(app.repo)) return;
  shown.add(kind);
  const t = T.toast[kind];
  $('#star-toast-title').textContent = t.title;
  $('#star-toast-text').textContent = fill(t.text, { app: app.name });
  $('#star-toast-label').textContent = fill(T.toast.go, { app: app.name });
  const go = $('#star-toast-go');
  go.href = github(app); go.dataset.star = app.repo; go.classList.remove('is-opened');
  clearTimeout(toastTimer);
  starToast.hidden = false;
  void starToast.offsetWidth;   // lay it out hidden first, so it fades in
  starToast.classList.add('is-on');
}
function hideToast() {
  if (starToast.hidden) return;
  starToast.classList.remove('is-on');
  toastTimer = setTimeout(() => { starToast.hidden = true; }, calm ? 0 : 300);
}
const notNow = () => { store.set(LATER, String(Date.now())); hideToast(); };
$('#star-toast-later').addEventListener('click', notNow);
$('#star-toast-x').addEventListener('click', notNow);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !starToast.hidden) notNow(); });

// the click's reward: gold stars burst out of the button, a ring spreads, the button pops
const GOLD = ['#ffd96e', '#f7a928', '#ffe9a3', '#ffb703', '#fff3c4'];
function starLayer() {
  const layer = document.createElement('div');
  layer.className = 'burst'; layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  return layer;
}
function burst(el) {
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const layer = starLayer();
  const ring = document.createElement('i');
  ring.className = 'burst-ring'; ring.style.left = `${cx}px`; ring.style.top = `${cy}px`;
  layer.append(ring);
  ring.animate([{ transform: 'translate(-50%, -50%) scale(.3)', opacity: 1 }, { transform: 'translate(-50%, -50%) scale(3)', opacity: 0 }],
    { duration: 650, easing: 'cubic-bezier(.2, .7, .2, 1)' });
  for (let i = 0; i < 28; i++) {
    const s = document.createElement('i'), size = 8 + Math.random() * 16;
    s.className = 'burst-star';
    Object.assign(s.style, { left: `${cx}px`, top: `${cy}px`, width: `${size}px`, height: `${size}px`, background: GOLD[i % GOLD.length] });
    layer.append(s);
    const a = (i / 28) * Math.PI * 2 + Math.random() * .4, d = 70 + Math.random() * 110;
    const dx = Math.cos(a) * d, dy = Math.sin(a) * d - 30, spin = (Math.random() - .5) * 540;
    s.animate([
      { transform: 'translate(-50%, -50%) scale(.2)', opacity: 1 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${spin / 2}deg)`, opacity: 1, offset: .55 },
      { transform: `translate(calc(-50% + ${dx * 1.2}px), calc(-50% + ${dy + 90}px)) scale(.5) rotate(${spin}deg)`, opacity: 0 },
    ], { duration: 950 + Math.random() * 450, easing: 'cubic-bezier(.15, .75, .3, 1)' });
  }
  el.animate([{ transform: 'scale(1)' }, { transform: 'scale(.88)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 480, easing: 'ease-out' });
  setTimeout(() => layer.remove(), 1600);
}
// back from GitHub: stars fall across the whole window
function shower() {
  const layer = starLayer();
  for (let i = 0; i < 46; i++) {
    const s = document.createElement('i'), size = 10 + Math.random() * 18;
    s.className = 'burst-star';
    Object.assign(s.style, { left: `${Math.random() * 100}vw`, top: '-30px', width: `${size}px`, height: `${size}px`, background: GOLD[i % GOLD.length] });
    layer.append(s);
    const sway = (Math.random() - .5) * 160;
    s.animate([
      { transform: 'translate(0, 0) rotate(0deg)', opacity: 0 },
      { opacity: 1, offset: .1 },
      { transform: `translate(${sway}px, ${innerHeight + 60}px) rotate(${(Math.random() - .5) * 720}deg)`, opacity: .9 },
    ], { duration: 1700 + Math.random() * 1300, delay: Math.random() * 500, easing: 'cubic-bezier(.3, .1, .6, 1)' });
  }
  setTimeout(() => layer.remove(), 3500);
}

function thank(repo) {
  if (!calm) shower();
  const next = waiting()[0];
  if (heroVisible) {
    if (!calm) panda?.act('dance', 3200);
    say(!next ? T.starThanks : repo === APPS[0].repo ? T.starThanksAiu : T.starThanksPof, 4600);
  }
  // the stars section asks by itself (glowing card, "one to go"): a card on top of it would cover it
  const sky = $('.stars')?.getBoundingClientRect();
  const skyInView = sky && sky.top < innerHeight * .6 && sky.bottom > innerHeight * .4;
  if (next && !skyInView) setTimeout(() => showToast(next, 'next'), 1600);
}

// delegated: the download grids are rebuilt when the release list answers
document.addEventListener('click', (e) => {
  const star = e.target.closest('[data-star]');
  if (star) {
    const repo = star.dataset.star, plain = e.button === 0 && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
    opened.add(repo); store.set(OPENED, JSON.stringify([...opened]));
    stage.classList.remove('is-asking');
    hideToast();
    if (plain && !calm) {
      // let the burst play, then open GitHub; a blocked window falls back to this tab
      e.preventDefault();
      burst(star);
      const href = star.href;
      setTimeout(() => { const w = window.open(href, '_blank'); if (w) w.opener = null; else location.assign(href); }, 420);
    }
    setTimeout(paintStars, calm ? 0 : 450);
    // GitHub is in another tab: thank them when they come back, or at once if this tab stayed
    setTimeout(() => {
      if (!document.hidden) thank(repo);
      else document.addEventListener('visibilitychange', () => setTimeout(() => thank(repo), 400), { once: true });
    }, calm ? 300 : 900);
    return;
  }
  // only real files carry [download] (see applyDownloads); links to a section don't count
  const dl = e.target.closest('a[download]');
  const app = dl && APPS.find(a => dl.closest(a.grid) || dl.matches(a.hero));
  if (app) setTimeout(() => showToast(app, 'dl'), 1500);
});

async function heroScript() {
  if (calm || DEBUG) return;
  const free = async () => { while (!heroVisible || document.hidden || filming()) await sleep(1000); };
  await sleep(900);
  if (!filming()) actions.wave();
  await sleep(3600);
  if (!film.classList.contains('is-open')) say(T.filmAsk, 5200);
  await sleep(14000);
  await free();
  askStar();
  let i = 0;
  for (;;) {
    await sleep(14000);
    await free();
    if (bubble.classList.contains('is-on')) continue;
    const line = T.idle[i++ % T.idle.length];
    if (/limit/i.test(line[0])) panda?.act('think', 2600);
    say(line, 4600);
  }
}

async function startPanda() {
  const probe = document.createElement('canvas');
  if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('no WebGL');
  const [{ createPanda }] = await Promise.all([import('./panda.js'), document.fonts?.load('900 60px Nunito').catch(() => {})]);
  panda = await createPanda(canvas, { model: new URL('../models/panda.glb', import.meta.url).href, calm });   // from js/, on any page
  panda.onPoke((kind) => say(kind === 'dizzy' ? T.dizzy : T.pokes[Math.floor(Math.random() * T.pokes.length)], 1900));
  wrap.classList.add('is-ready');
  if (DEBUG) window.pofi = panda;
}

startPanda().catch((err) => {
  console.warn('panda:', err?.message || err);
  wrap.classList.add('is-fallback');
  canvas.hidden = true;
  $('#panda-fallback').hidden = false;
}).finally(() => { heroScript(); });
