// The whole page in one template. x('Türkçe', 'English') picks the language at build time, so both
// languages stay side by side and in step; scripts/pages.mjs writes / (tr) and /en/ (en).
//
// Honesty rules for the copy (they are why some lines look the way they do):
// - Pofuduk's menus, signs and alerts are Turkish; only its chat follows the language setting. On
//   the English page, text the app itself shows stays Turkish, with an English gloss under it.
// - Say only what was tried: which packages were started, which were only built.
// - "kaynak kodu açık" / "source-available", never "open source": the licence forbids selling.

const GH = 'https://github.com/ipeq32';
const POF = `${GH}/pofuduk`, AIU = `${GH}/ai-usage`;
const LICENSE = `${POF}/blob/main/LICENSE.md`;
// Microsoft Store pages; js/site.js (APPS) has the same links for the Windows hero button
const POF_STORE = 'https://apps.microsoft.com/detail/9N9LNWN95PN6', AIU_STORE = 'https://apps.microsoft.com/detail/9NRPZRM9K45J';
// shown until GitHub's release list answers; js/site.js (APPS) has the matching fallback tags
const POF_VERSION = '0.1.11', AIU_VERSION = '1.4.11';
// Pofuduk version live on the Microsoft Store, and the package version the Store shows for it (0.x.y is
// packaged as 1.x.y.0). Change both when a Store submission goes live in Partner Center.
const POF_STORE_VERSION = '0.1.11', POF_STORE_PACKAGE = '1.1.11.0';
// The same for AI Usage (its versions are packaged as x.y.z.0).
const AIU_STORE_VERSION = '1.4.10', AIU_STORE_PACKAGE = '1.4.10.0';
// The main address (Cloudflare). The same files are also on GitHub Pages at
// https://ipeq32.github.io/pofuduk-site/, a backup for computers whose DNS can't resolve the main
// one; every link inside the page is relative (R), so they work at a domain's root and under /pofuduk-site/
const SITE = 'https://pofuduk.kshup.com';   // absolute links for previews and search engines
// GitHub Pages can't send headers: the policy public/_headers gives other hosts, as a meta tag
// (frame-ancestors only works as a header)
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
  + "font-src 'self'; connect-src 'self' https://api.github.com; object-src 'none'; base-uri 'self'; form-action 'none'";
// The film in the hero (made in video/, see its README): both apps in one, but the page says they
// are two downloads. second: where the AI Usage part starts; end: when the two cards are on screen.
const FILM = { second: 53.4, end: 106.8, length: '1:52', uhdType: 'video/mp4; codecs="av01.0.13M.08"' };
const issue = (repo, template) => `${repo}/issues/new?template=${template}.yml`;

const icon = {
  store: '<svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18"><path d="M4 7.5h12l-.9 8.2a1.5 1.5 0 0 1-1.5 1.3H6.4a1.5 1.5 0 0 1-1.5-1.3zM7.5 7.5V6a2.5 2.5 0 0 1 5 0v1.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  download: '<svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18"><path d="M10 3v9m0 0-3.5-3.5M10 12l3.5-3.5M4 15.5h12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  play: '<svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26"><path d="M8.2 5.3v13.4a.9.9 0 0 0 1.4.75l10-6.7a.9.9 0 0 0 0-1.5l-10-6.7a.9.9 0 0 0-1.4.75z" fill="currentColor"/></svg>',
  arrow: '<svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14"><path d="M3 8h9m-3.5-3.5L12 8l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  github: '<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>',
  bug: '<svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="6" y="6.5" width="8" height="10" rx="4"/><path d="M8 6.5V5.5a2 2 0 0 1 4 0v1M10 9.5v7M6 10.5H3m14 0h-3M6 14H3.5m13 0H14M6.5 7.5 4.5 5.5m9 2 2-2"/></g></svg>',
  idea: '<svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 14.5h5M8.5 17h3M10 3a5 5 0 0 0-3 9c.6.5 1 1.2 1 2h4c0-.8.4-1.5 1-2a5 5 0 0 0-3-9z"/></g></svg>',
  code: '<svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16"><path d="m7 6-4 4 4 4m6-8 4 4-4 4m-2-10-2 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sun: '<svg class="i-sun" aria-hidden="true" viewBox="0 0 20 20" width="18" height="18"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="10" cy="10" r="3.4"/><path d="M10 2v1.6M10 16.4V18M2 10h1.6M16.4 10H18M4.3 4.3l1.2 1.2M14.5 14.5l1.2 1.2M4.3 15.7l1.2-1.2M14.5 5.5l1.2-1.2"/></g></svg>',
  moon: '<svg class="i-moon" aria-hidden="true" viewBox="0 0 20 20" width="18" height="18"><path d="M16.5 12.3A7 7 0 0 1 7.7 3.5a7 7 0 1 0 8.8 8.8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  ring: '<svg class="i-ring" aria-hidden="true" viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="14" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="5"/><path d="M20 6a14 14 0 0 1 13.3 18.3" fill="none" class="i-ring-arc" stroke-width="5" stroke-linecap="round"/></svg>',
  check: '<svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14"><path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  // GitHub's star-fill octicon (MIT)
  star: '<svg class="i-star" aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><path fill="currentColor" d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z"/></svg>',
};
// a link that asks for a GitHub star: opens the repository in a new tab, where the visitor stars it
// with their GitHub account; js/site.js notices [data-star] clicks, thanks them and stops asking
const starLink = (href) => `href="${href}" target="_blank" rel="noopener" data-star="${href.replace('https://github.com/', '')}"`;
// the big gold star over the stars section
const emblem = '<svg class="star-emblem" aria-hidden="true" viewBox="0 0 100 100" width="104" height="104"><defs><linearGradient id="star-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#ffc53d"/><stop offset="1" stop-color="#ee8a00"/></linearGradient></defs><path fill="url(#star-gold)" stroke="#fff6d6" stroke-width="2.5" stroke-linejoin="round" d="M50 4 61.2 34.6 93.8 35.8 68.1 55.9 77 87.2 50 69 23 87.2 31.9 55.9 6.2 35.8 38.8 34.6Z"/></svg>';
// the twinkling sky behind the stars section: fixed positions, so both pages and every build match
const sky = (() => {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 56 }, () => `<i style="left:${(rnd() * 100).toFixed(1)}%;top:${(rnd() * 100).toFixed(1)}%;--s:${(1 + rnd() * 2.4).toFixed(1)}px;--t:${(2.2 + rnd() * 3).toFixed(1)}s;--o:-${(rnd() * 5).toFixed(1)}s"></i>`).join('');
})();
// three small sparkles that twinkle around the loudest star buttons (css: .sparks)
const sparks = '<span class="sparks" aria-hidden="true"><i></i><i></i><i></i></span>';

/** version(file): the address of a file in public/video with its content's version in it */
export function render(lang, version) {
  const en = lang === 'en';
  const x = (tr, english) => (en ? english : tr);
  // a line the app itself shows (always Turkish), with a translation under it on the English page
  const app = (tr, english) => (en ? `${tr}<small class="gloss">${english}</small>` : tr);
  const R = x('', '../');                      // from this page to the site's root folder
  const trHome = x('./', '../'), enHome = x('en/', './'), home = './';
  const film = { hd: `${R}${version(`tanitim-${lang}.mp4`)}`, uhd: `${R}${version(`tanitim-${lang}-4k.mp4`)}`, cover: `${R}${version('kapak.webp')}` };
  const id = {
    how: x('nasil-calisir', 'how-it-works'), features: x('ozellikler', 'features'), aiu: 'ai-usage',
    pofDl: x('pofuduk-indir', 'download-pofuduk'), aiuDl: x('ai-usage-indir', 'download-ai-usage'), privacy: x('guvenlik', 'privacy'),
    download: x('indir', 'download'), support: x('destek', 'support'), faq: x('sss', 'faq'), stars: x('yildiz', 'star'), tools: x('araclar', 'tools'),
  };

  // strings the page script needs at run time
  const runtime = {
    lang,
    menuOpen: x('Menüyü aç', 'Open menu'), menuClose: x('Menüyü kapat', 'Close menu'),
    toDark: x('Koyu temaya geç', 'Switch to dark theme'), toLight: x('Açık temaya geç', 'Switch to light theme'),
    copy: x('Kopyala', 'Copy'), copied: x('Kopyalandı', 'Copied'), copyFail: x('Seçip kopyala', 'Select and copy'),
    download: x('Pofuduk’u indir', 'Download Pofuduk'),
    metaMine: x('Pofuduk {v} · {label}{size} · ikisi de ücretsiz', 'Pofuduk {v} · {label}{size} · both free'),
    metaAny: x('İkisi de ücretsiz · Linux, Windows ve macOS · Kaynak kodu açık', 'Both free · Linux, Windows and macOS · Source on GitHub'),
    metaPhone: x('İkisi de masaüstü uygulaması: Linux, Windows ve macOS.', 'Both are desktop apps for Linux, Windows and macOS.'),
    metaStore: x('Windows için Microsoft Store’dan · ikisi de ücretsiz', 'From the Microsoft Store on Windows · both free'),
    preparing: x('<b>Bu sistemin paketi hazırlanıyor.</b> Şimdilik kaynak koddan çalıştırabilirsin.', '<b>The package for this system is on its way.</b> For now you can run it from source.'),
    yours: x('Senin sistemin', 'Your system'),
    version: x('Sürüm {v}', 'Version {v}'), allReleases: x('bütün sürümler', 'all releases'),
    labels: {
      'win-x64': 'Windows · x64', 'win-arm64': 'Windows · ARM', 'mac-arm64': 'macOS · Apple Silicon', 'mac-x64': 'macOS · Intel',
      appimage: 'Linux · AppImage', deb: 'Linux · .deb', rpm: 'Linux · .rpm',
    },
    // the hero panda: [text, English gloss or null]
    hello: [x('Selam! Ben Pofi.', 'Hi! I’m Pofi.'), null],
    dance: ['♪ Bambu bambu ♪', null],
    sign: { text: 'Claude bitti!', sub: 'site taslağı' },
    signSay: ['4 dakika sürdü. Ana sayfanın taslağı hazır.', en ? 'Took 4 minutes. The home page draft is ready.' : null],
    pokes: [
      ['Hihi, gıdıklanıyorum!', 'Hehe, that tickles!'], ['Buradayım!', 'Right here!'], ['Bambu getirdin mi?', 'Did you bring bamboo?'],
      ['Pofi hazır!', 'Pofi’s ready!'], ['Bir iş mi var?', 'Got a job for me?'],
    ].map(([t, g]) => [t, en ? g : null]),
    dizzy: ['Başım döndü…', en ? 'I’m dizzy…' : null],
    idle: [
      ["Haftalık Claude limitin %80'de. Bu hızla perşembe dolar.", 'Your weekly Claude limit is at 80%. At this pace it runs out Thursday.'],
      ['Su içmeyi unutma. 💧', 'Don’t forget to drink water. 💧'],
      ['Bilgisayar 7 gündür açık. Bir yeniden başlatmaya ne dersin?', 'Your computer has been on for 7 days. How about a restart?'],
      ['İşlemci rahat, bellek rahat. Ben de rahatım.', 'CPU’s relaxed, memory’s relaxed. So am I.'],
    ].map(([t, g]) => [t, en ? g : null]),
    hint: en
      ? { text: 'Bu sayfanın Türkçesi de var.', link: 'Türkçe oku', href: trHome, match: 'tr' }
      : { text: 'This page is also in English.', link: 'Read in English', href: enHome, match: 'en' },
    hintClose: x('Kapat', 'Close'),
    // the film: Pofi points at it, and says what the last picture shows when it ends
    filmAsk: [x('Ne yaptığımı filmde anlattım. İzlesene! 🎬', 'I show what I do in the film. Take a look! 🎬'), null],
    filmEnd: [x('Ben ayrı indiriliyorum, AI Usage ayrı. İkisi de ücretsiz!', 'I’m one download, AI Usage is another. Both are free!'), null],
    // Pofi asks for a star once, after the sign; the site's own voice, so no gloss
    starAsk: [x('Beni beğendiysen GitHub’da bir yıldız verir misin? ⭐', 'If you like me, would you give me a star on GitHub? ⭐'), null],
    starAskAiu: [x('AI Usage’a da bir yıldız verir misin? Limitleri o gösteriyor. ⭐', 'Would you star AI Usage too? It’s the one that shows the limits. ⭐'), null],
    starSign: { text: 'Bir yıldız?', sub: 'GitHub’da' },   // the sign is the app's, Turkish on both pages
    // after a star link: thanks, and the other project if it's still waiting
    starThanks: [x('Teşekkür ederim! 💛', 'Thank you! 💛'), null],
    starThanksAiu: [x('Teşekkür ederim! 💛 AI Usage’a da bir yıldız verir misin?', 'Thank you! 💛 Would you star AI Usage too?'), null],
    starThanksPof: [x('Teşekkürler! 💛 Bana da bir yıldız verir misin?', 'Thanks! 💛 Would you give me one too?'), null],
    starOneLeft: x('Bir tane kaldı: {app}', 'One to go: {app}'),
    starAllDone: x('Teşekkürler! İkisi de GitHub’da açıldı. 💛', 'Thank you! Both are open on GitHub. 💛'),
    toast: {
      dl: { title: x('İndirdiğin için teşekkürler.', 'Thanks for downloading.'), text: x('Beğenirsen {app}’a GitHub’da bir yıldız verir misin? Başkalarının da bulmasına yardım ediyor.', 'If you like it, would you star {app} on GitHub? It helps other people find it.') },
      next: { title: x('Teşekkürler! 💛', 'Thank you! 💛'), text: x('Bir de {app}’a yıldız verir misin? İkisi birlikte kurulunca limit uyarılarını Pofi verir.', 'Would you star {app} too? With both installed, Pofi delivers the limit alerts.') },
      go: x('{app}’a yıldız ver', 'Star {app}'),
    },
  };
  const json = JSON.stringify(runtime).replace(/</g, '\\u003c');

  const tick = `<span class="tick">${icon.check}</span>`;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${x('Pofuduk ve AI Usage: masaüstü panda asistan ve yapay zeka limit halkası', 'Pofuduk and AI Usage: a desktop panda assistant and an AI limits ring')}</title>
  <meta name="description" content="${x('Pofuduk ekranının kenarında oturan bir panda asistan: Claude Code ya da Codex aboneliğinle sohbet eder; Claude Code, Codex, Cursor ve Antigravity dahil 21 kodlama aracını izler, ajanın işi bitince haber verir. AI Usage yapay zeka limitlerini tek halkada gösterir. İkisi de ücretsiz; Linux, Windows ve macOS için.', 'Pofuduk is a panda assistant on the edge of your screen. It chats through the Claude Code or Codex subscription on your computer and watches 21 coding tools, including Claude Code, Codex, Cursor and Antigravity, so it can tell you when your agent is done. AI Usage shows your AI limits in one ring. Both are free for Linux, Windows and macOS.')}">
  <meta name="theme-color" content="#fafaf7" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#0a0b0a" media="(prefers-color-scheme: dark)">
  <meta property="og:title" content="Pofuduk · AI Usage">
  <meta property="og:description" content="${x('Masaüstünde yaşayan, iş yapan bir panda ve yapay zeka limitlerini gösteren bir halka. Claude Code, Codex, Cursor ve Antigravity’yle çalışır. Ücretsiz.', 'A desktop panda that gets things done, and a ring that shows your AI limits. Works with Claude Code, Codex, Cursor and Antigravity. Free.')}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="${x('tr_TR', 'en_US')}">
  <meta property="og:image" content="${SITE}/img/pofuduk-192.png">
  <meta property="og:url" content="${SITE}${x('/', '/en/')}">
  <link rel="canonical" href="${SITE}${x('/', '/en/')}">
  <link rel="alternate" hreflang="tr" href="${SITE}/">
  <link rel="alternate" hreflang="en" href="${SITE}/en/">
  <link rel="alternate" hreflang="x-default" href="${SITE}/">
  <meta http-equiv="Content-Security-Policy" content="${CSP}">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <link rel="icon" href="${R}favicon.png" type="image/png">
  <link rel="apple-touch-icon" href="${R}apple-touch-icon.png">
  <script src="${R}js/theme.js"></script>
  <link rel="preload" href="${R}fonts/outfit-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${R}fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="modulepreload" href="${R}js/panda.js">
  <link rel="stylesheet" href="${R}css/fonts.css">
  <link rel="stylesheet" href="${R}css/site.css">
  <script type="application/json" id="i18n">${json}</script>
</head>
<body>
  <a class="skip" href="#main">${x('İçeriğe geç', 'Skip to content')}</a>

  <div class="lang-hint" id="lang-hint" hidden>
    <div class="wrap lang-hint-row">
      <span id="lang-hint-text"></span>
      <a id="lang-hint-link" href="#"></a>
      <button class="lang-hint-x" id="lang-hint-x" type="button" aria-label="">×</button>
    </div>
  </div>

  <header class="nav" id="nav">
    <div class="wrap nav-row">
      <a class="brand" href="${home}">
        <img src="${R}img/pofuduk-192.png" alt="" width="28" height="28">
        <span>Pofuduk</span>
      </a>
      <nav class="nav-links" id="nav-links" aria-label="${x('Sayfa bölümleri', 'Page sections')}">
        <a href="#${id.features}">${x('Özellikler', 'Features')}</a>
        <a href="#${id.aiu}">AI Usage</a>
        <a href="#${id.download}">${x('İndir', 'Download')}</a>
        <a href="#${id.faq}">${x('SSS', 'FAQ')}</a>
        <a class="nav-links-star" href="#${id.stars}">${icon.star}${x('GitHub’da yıldız ver', 'Star on GitHub')}</a>
        <a class="nav-links-report" href="#${id.support}">${icon.bug}${x('Hata bildir', 'Report a bug')}</a>
      </nav>
      <div class="nav-tools">
        <a class="btn btn-ghost btn-sm nav-report" href="#${id.support}">${icon.bug}<span>${x('Hata bildir', 'Report a bug')}</span></a>
        <div class="lang-switch" role="group" aria-label="${x('Dil', 'Language')}">
          <a href="${trHome}" lang="tr" hreflang="tr"${en ? '' : ' aria-current="page"'}>TR</a>
          <a href="${enHome}" lang="en" hreflang="en"${en ? ' aria-current="page"' : ''}>EN</a>
        </div>
        <button class="icon-btn theme-toggle" id="theme-toggle" type="button" aria-label="${x('Temayı değiştir', 'Change theme')}">${icon.sun}${icon.moon}</button>
        <a class="btn btn-sm btn-star nav-star" href="#${id.stars}" aria-label="${x('İki projeye de GitHub’da yıldız ver', 'Star both projects on GitHub')}">${icon.star}<span class="nav-star-label">${x('Yıldız ver', 'Star')}</span>${sparks}</a>
        <a class="btn btn-primary btn-sm nav-dl" href="#${id.download}">${x('İndir', 'Download')}</a>
        <button class="nav-toggle" id="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-links" aria-label="${runtime.menuOpen}"><span></span><span></span></button>
      </div>
    </div>
  </header>

  <main id="main">
    <!-- hero -------------------------------------------------------------------------------- -->
    <section class="hero">
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <a class="badge rise" href="#${id.download}" style="--d:0"><span class="badge-dot"></span>${x('İki ücretsiz uygulama: Pofuduk ve AI Usage', 'Two free apps: Pofuduk and AI Usage')}${icon.arrow}</a>
          <h1 class="display rise" style="--d:1">${x('Masaüstünde yaşayan <em>bir panda asistan.</em>', 'A panda assistant <em>that lives on your desktop.</em>')}</h1>
          <p class="lead rise" style="--d:2">${x(`Pofuduk ekranının kenarında oturur. Bilgisayarındaki Claude Code ya da Codex aboneliğiyle sohbet eder ve izin verdiğin işleri yapar. Kodlama ajanın Cursor’da, Antigravity’de ya da terminalde çalışsın, işini bitirince haber verir. Yanındaki <a href="#${id.aiu}">AI Usage</a> da yapay zeka aboneliklerinde ne kadar hakkın kaldığını tek halkada gösterir.`, `Pofuduk sits on the edge of your screen. It chats and works through the Claude Code or Codex subscription already on your computer, and asks before it writes a file or runs a command. Whether your coding agent runs in Cursor, Antigravity or a terminal, it tells you when the agent is done. Its companion, <a href="#${id.aiu}">AI Usage</a>, shows how much of each AI subscription you have left in one ring.`)}</p>
          <p class="hero-two rise" style="--d:3">${x('İki ayrı uygulama, ayrı ayrı indirilir:', 'Two separate apps, two separate downloads:')}</p>
          <div class="cta-row rise" style="--d:3">
            <a class="btn btn-primary btn-lg" id="hero-download" href="#${id.download}">${icon.download}<span id="hero-download-label">${runtime.download}</span></a>
            <a class="btn btn-subtle btn-lg" id="hero-aiu" href="#${id.aiuDl}">${icon.download}${x('AI Usage’ı indir', 'Download AI Usage')}</a>
          </div>
          <p class="hero-meta rise" id="hero-meta" style="--d:4">${runtime.metaAny}</p>
          ${en ? `<p class="hero-note rise" style="--d:4"><b>Heads-up:</b> Pofuduk’s menus, signs and alerts are in Turkish for now; its chat replies can be in English. AI Usage comes in English.</p>` : ''}
          <div class="hero-stars rise" style="--d:5">
            <span>${x('Beğendiysen GitHub’da yıldız ver:', 'Like them? Star them on GitHub:')}</span>
            <a class="btn btn-sm btn-star star-pill" ${starLink(POF)}>${icon.star}Pofuduk</a>
            <a class="btn btn-sm btn-star star-pill" ${starLink(AIU)}>${icon.star}AI Usage</a>
          </div>
        </div>

        <div class="stage rise" id="stage" style="--d:2">
          <div class="stage-glow" aria-hidden="true"></div>
          <div class="panda-wrap" id="panda-wrap">
            <canvas id="panda" role="img" aria-label="${x('Tanıtım filminin üst kenarında oturan, bacaklarını sallayan panda', 'A panda sitting on the top edge of the film, swinging its legs')}"></canvas>
            <img class="panda-fallback" id="panda-fallback" src="${R}img/pofuduk-192.png" alt="Pofuduk" width="150" height="150" hidden>
          </div>
          <div class="bubble" id="bubble" role="status" aria-live="polite"></div>
          <div class="film" id="film">
            <div class="film-bar">
              <i></i><i></i><i></i>
              <div class="film-parts" role="group" aria-label="${x('Filmin bölümleri', 'Parts of the film')}">
                <button type="button" data-from="0" aria-label="${x('Pofuduk bölümünü izle', 'Watch the Pofuduk part')}">Pofuduk</button>
                <button type="button" data-from="${FILM.second}" aria-label="${x('AI Usage bölümünü izle', 'Watch the AI Usage part')}">AI Usage</button>
              </div>
              <button class="film-uhd" id="film-uhd" type="button" aria-pressed="false" title="${x('4K izle', 'Watch in 4K')}" hidden>4K</button>
            </div>
            <div class="film-box">
              <video id="film-video" poster="${film.cover}" width="1920" height="1080" preload="none" playsinline controls data-uhd="${film.uhd}" data-uhd-type='${FILM.uhdType}' data-end="${FILM.end}" aria-label="${x('Pofuduk ve AI Usage tanıtım filmi: önce masaüstündeki panda, sonra limit halkası. Konuşma yok, anlatım ekrandaki yazılarla.', 'The Pofuduk and AI Usage film: first the panda on the desktop, then the limits ring. No speech; the words are on screen.')}">
                <source src="${film.hd}" type="video/mp4">
              </video>
              <a class="film-card is-pof" href="#${id.pofDl}" aria-label="${x('Pofuduk’u indir', 'Download Pofuduk')}"></a>
              <a class="film-card is-aiu" href="#${id.aiuDl}" aria-label="${x('AI Usage’ı indir', 'Download AI Usage')}"></a>
              <button class="film-play" id="film-play" type="button">
                <span class="film-disc">${icon.play}</span>
                <span class="film-label">${x('Filmi izle', 'Watch the film')}<small>${FILM.length}</small></span>
              </button>
            </div>
          </div>
          <div class="stage-controls">
            <button class="chip" data-act="wave" type="button">👋 ${x('El salla', 'Wave')}</button>
            <button class="chip" data-act="dance" type="button">💃 ${x('Dans et', 'Dance')}</button>
            <button class="chip" data-act="sign" type="button">🪧 ${x('Tabela kaldır', 'Hold up the sign')}</button>
            <a class="chip chip-star btn-star" ${starLink(POF)}>${icon.star}${x('Yıldız ver', 'Star on GitHub')}${sparks}</a>
            <span class="stage-hint">${x("Pofi'ye tıklayabilirsin.", 'You can poke Pofi, too.')}</span>
          </div>
        </div>
      </div>

      <div class="wrap works rise" style="--d:5">
        <p class="works-title">${x('Kullandığın araçlarla çalışır', 'Works with the tools you already use')}</p>
        <div class="works-row">
          <p>${x('Ajan işi bitirince haber verir', 'Tells you when your agent is done')} <span class="works-app">Pofuduk</span></p>
          <ul>
            <li>Claude Code</li><li>Codex</li><li>Cursor</li><li>Antigravity</li><li>Gemini CLI</li><li>Copilot CLI</li><li>OpenCode</li><li>Cline</li><li>Zed</li>
            ${['Roo Code', 'Qwen Code', 'Kimi', 'Amp', 'Factory Droid', 'Goose', 'Kilo CLI', 'Kilo Code', 'Pi', 'Codebuff', 'Xum (Mux)', 'Kode'].map(t => `<li class="works-extra">${t}</li>`).join('')}
            <li class="works-more"><button class="works-toggle" type="button" aria-expanded="false">${x('+12 araç', '+12 more')}</button></li>
          </ul>
        </div>
        <div class="works-row">
          <p>${x('Sohbet eder, iş yapar', 'Chats and works through')} <span class="works-app">Pofuduk</span></p>
          <ul>
            <li>Claude Code</li><li>Codex</li><li>Gemini CLI <small>${x('deneysel', 'experimental')}</small></li>
            <li>Ollama</li><li>${x('OpenAI uyumlu servisler', 'OpenAI-compatible servers')}</li><li>Anthropic API</li>
          </ul>
        </div>
        <div class="works-row">
          <p>${x('Limitlerini gösterir', 'Shows your limits')} <span class="works-app">AI Usage</span></p>
          <ul>
            <li>Claude</li><li>Codex</li><li>Cursor</li><li>Copilot</li><li>Antigravity</li><li>Gemini CLI</li><li>Windsurf</li><li>Kiro</li><li>OmniRoute</li><li>${x('37 API sağlayıcısı', '37 API providers')}</li>
          </ul>
        </div>
        <p class="works-note">${x(`Claude Code ve Codex iki uygulamada da gerçek hesaplarla denendi; Pofuduk’ta Cursor’ın ve Pi’nin kayıtları da. Ötekiler araçların kaynak kodundan yazıldı ve örnek verilerle test edildi. Hangisinin nasıl denendiği <a href="${POF}#takip-ayarlar--takip" rel="noopener">Pofuduk’un</a> ve <a href="${AIU}#desteklenen-kaynaklar" rel="noopener">AI Usage’ın</a> README’lerinde yazıyor.`, `Claude Code and Codex were tried with real accounts in both apps, and so were Cursor’s and Pi’s logs in Pofuduk. The rest were written from each tool’s source code and tested with sample data. The READMEs of <a href="${POF}#takip-ayarlar--takip" rel="noopener">Pofuduk</a> and <a href="${AIU}#desteklenen-kaynaklar" rel="noopener">AI Usage</a> say how each one was tried.`)}</p>
      </div>
    </section>

    <!-- how it works ------------------------------------------------------------------------ -->
    <section class="section" id="${id.how}">
      <div class="wrap">
        <div class="section-head reveal">
          <h2>${x('Üç adımda <em>hazır.</em>', 'Ready in <em>three steps.</em>')}</h2>
          <p class="lead-sm">${x('Claude Code ya da Codex zaten kuruluysa hesap açman ya da API anahtarı girmen gerekmez.', 'If Claude Code or Codex is already set up, there’s no account to create and no API key to paste.')}</p>
        </div>
        <ol class="steps reveal">
          <li style="--i:0">
            <span class="step-n">1</span>
            <h3>${x('İndir, aç.', 'Download and open.')}</h3>
            <p>${x('Windows, macOS ya da Linux paketini kur. Pofuduk ekranının kenarına oturur.', 'Install the package for Windows, macOS or Linux. Pofuduk takes a seat on the edge of your screen.')}</p>
          </li>
          <li style="--i:1">
            <span class="step-n">2</span>
            <h3>${x('Aboneliğini kendisi bulur.', 'It finds your subscription.')}</h3>
            <p>${x('İlk açılışta Claude Code, Codex ve Gemini CLI’ı arar, bulduğunu seçer ve onun hızlı, ucuz modeliyle başlar. Hiçbiri yoksa sohbetteki bir düğme Claude Code’u kurup girişi başlatır.', 'On first launch it looks for Claude Code, Codex and Gemini CLI, picks what it finds, and starts with that tool’s fast, low-cost model. If none is there, a button in the chat installs Claude Code and starts the sign-in.')}</p>
          </li>
          <li style="--i:2">
            <span class="step-n">3</span>
            <h3>${x('Konuş, iş ver.', 'Talk, hand out work.')}</h3>
            <p>${x('Sohbet et, bir iş ver; Cursor’da, Antigravity’de ya da terminalde çalışan kodlama ajanını takip etsin. Dosya yazmadan ya da komut çalıştırmadan önce sana sorar.', 'Chat, give it a task, and let it watch your coding agent in Cursor, Antigravity or a terminal. It asks before it writes a file or runs a command.')}</p>
          </li>
        </ol>
      </div>
    </section>

    <!-- features ---------------------------------------------------------------------------- -->
    <section class="section" id="${id.features}">
      <div class="wrap">
        <div class="section-head reveal">
          <p class="eyebrow">Pofuduk</p>
          <h2>${x('Ekranının kenarında oturur, <em>işini de görür.</em>', 'It sits on your screen <em>and gets things done.</em>')}</h2>
        </div>

        <div class="bento">
          <article class="card card-wide reveal">
            <div class="card-copy">
              <p class="eyebrow">${x('Onaylı işler', 'Approved actions')}</p>
              <h3>${x('Dosya yazmadan, komut çalıştırmadan önce sorar.', 'Asks before it writes a file or runs a command.')}</h3>
              <p>${x('Okuma araçları kendiliğinden çalışır. Komut çalıştırmak, dosya yazmak, web’e ya da panoya erişmek varsayılan olarak her seferinde onay ister. <code>rm -r</code>, <code>sudo</code>, <code>git push --force</code> gibi komutlar her zaman sorulur; üzerine yazılan dosyanın önce yedeği alınır.', 'Reading tools run on their own. Running a command, writing a file, using the web or the clipboard asks every time by default. Commands like <code>rm -r</code>, <code>sudo</code> and <code>git push --force</code> always ask, and a file is backed up before it’s overwritten.')}</p>
            </div>
            <div class="demo demo-chat" data-demo aria-label="${x('Örnek: Pofuduk sohbetinde bir onay kartı', 'Example: an approval card in Pofuduk’s chat')}">
              <div class="msg msg-you" data-step="500">${x('İndirilenler’deki ekran görüntülerini bir klasöre topla.', 'Gather the screenshots in Downloads into one folder.')}</div>
              <div class="msg msg-pofi" data-step="1100">${x('7 ekran görüntüsü buldum. Hepsini <b>İndirilenler/Ekran görüntüleri</b> klasörüne taşıyacağım.', 'Found 7 screenshots. I’ll move them all to <b>Downloads/Screenshots</b>.')}</div>
              <div class="approve" data-step="900">
                <div class="approve-head">${app('Komut çalıştırmak istiyor', 'wants to run a command')}</div>
                <pre>${x('mkdir -p "Ekran görüntüleri" &amp;&amp; mv Screenshot_*.png "Ekran görüntüleri/"', 'mkdir -p Screenshots &amp;&amp; mv Screenshot_*.png Screenshots/')}</pre>
                <div class="approve-actions">
                  <span class="pill pill-on" data-step="1300" data-press>İzin ver</span>
                  <span class="pill">Bu görev boyunca izin ver</span>
                  <span class="pill">Reddet</span>
                </div>
                ${en ? '<small class="gloss approve-gloss">Allow · Allow for this task · Deny</small>' : ''}
              </div>
              <div class="msg msg-pofi msg-done" data-step="900">${icon.check} ${x('Tamam, 7 dosya taşındı.', 'Done, 7 files moved.')}</div>
            </div>
          </article>

          <article class="card reveal">
            <div class="card-copy">
              <p class="eyebrow">${x('Ajan takibi', 'Agent watch')}</p>
              <h3>${x('Ajanın bitince tabela kaldırır.', 'Holds up a sign when your agent is done.')}</h3>
              <p>${x('Ajan bir işi bitirince tabelada adını, balonda işin ne kadar sürdüğünü ve son cevabın ilk cümlesini gösterir. Claude Code ve Codex’in yanında Cursor, Antigravity, Gemini CLI, Copilot CLI, Zed, OpenCode gibi 19 aracın daha kayıtlarını izler. Panda gizliyse sistem bildirimi gönderir.', 'When an agent finishes, the sign says which one it was, and the bubble says how long it took plus the first sentence of its last reply. Besides Claude Code and Codex, it watches the logs of 19 more tools, such as Cursor, Antigravity, Gemini CLI, Copilot CLI, Zed and OpenCode. If the panda is hidden, you get a system notification.')}</p>
            </div>
            <div class="demo demo-sign" data-demo aria-label="${x('Örnek: iş bitti tabelası', 'Example: the job-done sign')}">
              <div class="board" data-step="400"><b>Claude bitti!</b><small>giriş sayfası</small></div>
              <div class="say" data-step="700">${app('12 dakika sürdü. Giriş sayfası yeni tasarıma geçti.', 'Took 12 minutes. The login page now uses the new design.')}</div>
            </div>
          </article>

          <article class="card reveal">
            <div class="card-copy">
              <p class="eyebrow">${x('Abonelikle düşünür', 'Runs on your subscription')}</p>
              <h3>${x('Zaten ödediğin aboneliği kullanır.', 'Uses the subscription you already pay for.')}</h3>
              <p>${x('Kurulu programın kendi girişini kullanır, giriş dosyalarını okumaz. Ollama seçersen her şey bilgisayarında kalır.', 'It uses the installed tool’s own sign-in and never reads its login files. Pick Ollama and everything stays on your machine.')}</p>
            </div>
            <div class="demo demo-scan" data-demo aria-label="${x('Örnek: Pofuduk kurulu araçları arıyor', 'Example: Pofuduk looking for installed tools')}">
              <div class="scan-row is-pick" data-step="500"><span class="scan-name">Claude Code</span><span class="scan-model">Haiku</span>${tick}</div>
              <div class="scan-row" data-step="500"><span class="scan-name">Codex</span><span class="scan-model">${x('hızlı model', 'fast model')}</span>${tick}</div>
              <div class="scan-row" data-step="500"><span class="scan-name">Gemini CLI</span><span class="scan-model">Flash-Lite</span><span class="tag tag-soft">${x('deneysel', 'experimental')}</span></div>
              <div class="scan-row" data-step="500"><span class="scan-name">Ollama</span><span class="scan-model">${x('yerel', 'local')}</span><span class="tag">${x('isteğe bağlı', 'optional')}</span></div>
            </div>
          </article>

          <article class="card card-wide reveal">
            <div class="card-copy">
              <p class="eyebrow">${x('Uyarılar', 'Heads-ups')}</p>
              <h3>${x('Limitin dolmadan, bilgisayarın ısınmadan söyler.', 'Speaks up before a limit runs out or your PC overheats.')}</h3>
              <p>${x('Bir abonelik limiti %80’e ya da %95’e gelince ve bu hızla sıfırlanmadan dolacaksa haber verir. İşlemci uzun süre yoğunsa, bellek ya da disk azaldıysa, bir güncelleme yeniden başlatma bekliyorsa da söyler. Sessiz saatlerde yalnızca önemli uyarılar gelir.', 'It tells you when a subscription limit reaches 80% or 95%, or will run out before it resets at the current pace. It also speaks up when the CPU stays busy, memory or disk runs low, or an update is waiting for a restart. During quiet hours only important alerts come through.')}</p>
            </div>
            <div class="demo demo-alerts" data-demo aria-label="${x('Örnek: Pofuduk’un uyarı balonları', 'Example: Pofuduk’s alert bubbles')}">
              <div class="say" data-step="400">${app('Haftalık Codex limitin %80’de. Bu hızla cuma sabahı dolar.', 'Your weekly Codex limit is at 80%. At this pace it runs out Friday morning.')}</div>
              <div class="say" data-step="1200">${app('Tarayıcı 10 dakikadır 4 çekirdeği meşgul ediyor.', 'The browser has kept 4 cores busy for 10 minutes.')}</div>
              <div class="say" data-step="1200">${app('Çekirdek güncellendi, yeniden başlatınca yenisi yüklenecek.', 'The kernel was updated; the new one loads after a restart.')}</div>
            </div>
          </article>

          <article class="card card-wide reveal">
            <div class="card-copy">
              <p class="eyebrow">${x('Dokun, oyna', 'Poke and play')}</p>
              <h3>${x('Nereye dokunduğuna göre tepki verir, seninle oyun oynar.', 'Reacts to where you poke it, and plays games with you.')}</h3>
              <p>${x('Yanağına tıklarsan yanakları ezilir, basılı tutarsan sıkılır. Göbeğine dokununca kıkırdar, ayağına dokununca tekmeler, patisine tıklayınca beşlik çakar. Sağ tık menüsünde üç oyun var: top sektirme, kuş avı ve ce-ee. Oyunlar ayarlardan kapatılır.', 'Click its cheek and the cheeks squish; hold the button and it gets squeezed. Poke the belly and it giggles, poke a foot and it kicks, click a paw for a high five. The right-click menu has three games: keepy-uppy, bird catching and peekaboo. Games can be turned off in the settings.')}</p>
            </div>
            <div class="demo demo-alerts" data-demo aria-label="${x('Örnek: Pofuduk’un dokunma ve oyun balonları', 'Example: Pofuduk’s touch and game bubbles')}">
              <div class="say" data-step="400">${app('Yanaklarım! 😳', 'My cheeks!')}</div>
              <div class="say" data-step="1200">${app('Gıdıklanıyorum! 🤭', 'That tickles!')}</div>
              <div class="say" data-step="1200">${app('Top sektirelim! Top kafama düşerken bana tıkla, zıplayıp kafa atayım 🏐', 'Keepy-uppy! Click me as the ball drops on my head and I’ll head it 🏐')}</div>
            </div>
          </article>

          <article class="card card-fill reveal">
            <div class="card-copy">
              <p class="eyebrow">${x('Kendi hayatı', 'A life of its own')}</p>
              <h3>${x('Pencerelere tırmanır, kuş kovalar.', 'Climbs windows, chases birds.')}</h3>
              <p>${x('Yüksek bir pencerenin kenarına tutunup kendini yukarı çeker, arada bir de kayar. Geçen kuşu zıplayıp yakalamaya çalışır; baharda burnuna kelebek konar, kışın kar yağar. Bunları saate ve rastlantıya göre kendisi uydurur, ekranındakileri okumaz.', 'It grabs the edge of a tall window and pulls itself up, and now and then it slips. It jumps for passing birds; in spring a butterfly lands on its nose, and in winter it snows. It makes all this up from the clock and chance, and never reads what’s on your screen.')}</p>
            </div>
            <div class="demo demo-alerts" data-demo aria-label="${x('Örnek: tırmanma ve kuş balonları', 'Example: climbing and bird bubbles')}">
              <div class="say" data-step="400">${app('Hıh! Yakaladım!', 'Gotcha!')}</div>
              <div class="say" data-step="1200">${app('Hıııınk… hop!', 'Hnnng… up!')}</div>
              <div class="say" data-step="1200">${app('Merhaba kuşçuk!', 'Hello, birdie!')}</div>
            </div>
          </article>
        </div>

        <div class="tiles reveal">
          <div class="tile" style="--i:0">
            <h4>${x('Sesle yaz', 'Voice typing')}</h4>
            <p>${x('Bilgisayarında çalışan bir whisper.cpp sunucusunu kendisi bulur; konuşursun, yazıya döker.', 'Finds a whisper.cpp server running on your computer and turns what you say into text.')}</p>
          </div>
          <div class="tile" style="--i:1">
            <h4>${x('Sesli cevap', 'Spoken replies')}</h4>
            <p>${x('Kısa panda mırıltıları, yerel Piper sesi ya da OpenAI uyumlu bir ses sunucusu.', 'Little panda murmurs, a local Piper voice, or any OpenAI-compatible speech server.')}</p>
          </div>
          <div class="tile" style="--i:2">
            <h4>${x('Hafif', 'Lightweight')}</h4>
            <p>${x('Yalnızca pandanın sığdığı alanı çizer. Boştayken tek çekirdeğin yaklaşık %2’sini kullanır, gizlenince çizim durur.', 'Draws only the small area the panda needs. Idle, it uses about 2% of one core, and drawing stops while it’s hidden.')}<sup><a href="#olcum">1</a></sup></p>
          </div>
          <div class="tile" style="--i:3">
            <h4>${x('Komut satırı', 'Command line')}</h4>
            <p>${x('<code>pofuduk --task "İndirilenler’i düzenle"</code> arka planda görev verir. <code>--chat</code> ve <code>--toggle</code> da var.', '<code>pofuduk --task "Tidy up Downloads"</code> hands it a background task. <code>--chat</code> and <code>--toggle</code> work too.')}</p>
          </div>
        </div>

        <div class="gallery gallery-pof reveal">
          <figure style="--i:0; --ar:414/624">
            <img src="${R}img/pofuduk-sohbet.webp" alt="${x('Pofuduk’un sohbet penceresi: karşılama ve örnek görevler', 'Pofuduk’s chat window: a greeting and sample tasks')}" width="828" height="1248" loading="lazy">
            <figcaption><h4>${x('Sohbet', 'Chat')}</h4><p>${x('Örnek görevlerle açılır. Bir iş verip kendi işine dönebilirsin; bitince tabelayla haber verir.', 'It opens with a few sample tasks. Hand it a job and get back to yours; it holds up a sign when it’s done.')}</p></figcaption>
          </figure>
          <figure style="--i:1; --ar:884/644">
            <img src="${R}img/pofuduk-ayarlar.webp" alt="${x('Pofuduk’un ayarlar penceresi: Genel bölümü', 'Pofuduk’s settings window: the General page')}" width="1768" height="1288" loading="lazy">
            <figcaption><h4>${x('Ayarlar', 'Settings')}</h4><p>${x('Adı, dili, boyutu ve kısayolu burada; model, izinler, bildirimler, takip ve konuşmanın kendi bölümleri var.', 'Its name, language, size and shortcut live here; model, permissions, notifications, agent watch and voice each have their own page.')}</p></figcaption>
          </figure>
        </div>
        <p class="gallery-note reveal">${x('Görüntüler 0.1.11’den, boş bir profille alındı.', 'Screenshots from 0.1.11 with a fresh profile; they show the Turkish interface.')}</p>
      </div>
    </section>

    <!-- ai usage ---------------------------------------------------------------------------- -->
    <section class="section section-band" id="${id.aiu}">
      <div class="wrap">
        <div class="aiu-head">
          <div class="aiu-copy reveal">
            <p class="eyebrow">${x('AI Usage · ayrı, ücretsiz bir uygulama', 'AI Usage · a separate, free app')}</p>
            <h2>${x('Hangi abonelikte ne kadar hakkın kaldığını <em>tek halkada gör.</em>', 'See what’s left of every AI subscription <em>in one ring.</em>')}</h2>
            <p class="lead-sm">${x('Panelde ya da tepside duran halka, en kısıtlı pencerede kalan yüzdeyi gösterir. Tıklayınca Claude’un 5 saatlik ve haftalık pencereleri, Codex’in limitleri ve OmniRoute’a bağlı hesaplar açılır. Ayarlardan Cursor, Copilot, Antigravity, Gemini CLI, Windsurf ve Kiro’yu açabilir, 37 API sağlayıcısının anahtarını ekleyebilirsin.', 'A ring in your panel or tray shows what’s left in your tightest window. Click it for Claude’s 5-hour and weekly windows, Codex limits, and every account behind OmniRoute. In settings you can turn on Cursor, Copilot, Antigravity, Gemini CLI, Windsurf and Kiro, or add keys for 37 API providers.')}</p>
            <div class="cta-row">
              <a class="btn btn-white" href="#${id.aiuDl}">${icon.download}${x('AI Usage’ı indir', 'Download AI Usage')}</a>
              <a class="btn btn-outline" href="${AIU}" rel="noopener">${icon.github}GitHub</a>
            </div>
          </div>
          <div class="ring-card reveal" aria-label="${x('Örnek: AI Usage halkası ve pencereleri', 'Example: the AI Usage ring and its windows')}">
            <div class="ring-top">
              <svg class="ring" viewBox="0 0 120 120" aria-hidden="true">
                <circle cx="60" cy="60" r="50" class="ring-track"/>
                <circle cx="60" cy="60" r="50" class="ring-fill" style="--v:.29"/>
              </svg>
              <div class="ring-label"><b>${x('%29', '29%')}</b><small>${x('en kısıtlı pencerede kalan', 'left in your tightest window')}</small></div>
            </div>
            <div class="bars">
              <div class="bar" style="--v:.58"><span>${x('Claude · 5 saatlik', 'Claude · 5-hour')}</span><i></i><em>${x('%58 kullanıldı', '58% used')}</em></div>
              <div class="bar is-hot" style="--v:.71"><span>${x('Claude · haftalık', 'Claude · weekly')}</span><i></i><em>${x('%71 · perşembe dolar', '71% · runs out Thursday')}</em></div>
              <div class="bar" style="--v:.24"><span>${x('Codex · haftalık', 'Codex · weekly')}</span><i></i><em>${x('%24 kullanıldı', '24% used')}</em></div>
            </div>
            <p class="ring-note">${x('Örnek veri', 'Sample data')}</p>
          </div>
        </div>

        <div class="gallery reveal">
          <figure style="--i:0; --ar:440/660">
            <img src="${R}img/panel-limits.webp" alt="${x('AI Usage paneli: Claude ve Codex limitleri', 'AI Usage panel: Claude and Codex limits')}" width="440" height="660" loading="lazy">
            <figcaption><h4>${x('Limitler', 'Limits')}</h4><p>${x('Claude, Codex ve OmniRoute hesaplarının kotaları. %80’de, %95’te ve bu hızla dolacağı anlaşılınca bildirim gönderir.', 'Quotas for Claude, Codex and OmniRoute accounts, with a notification at 80%, at 95%, and when the current pace will use it up.')}</p></figcaption>
          </figure>
          <figure style="--i:1; --ar:980/780">
            <img src="${R}img/window-tokens.webp" alt="${x('AI Usage penceresi: son 30 günün token kullanımı', 'AI Usage window: token use over the last 30 days')}" width="980" height="780" loading="lazy">
            <figcaption><h4>${x('Tokenlar', 'Tokens')}</h4><p>${x('Ajanların yerel kayıtlarından günlük, haftalık ve aylık token sayısı, API fiyatlarıyla karşılığı. Geçmiş bu cihazda saklanır.', 'Daily, weekly and monthly token counts from your agents’ local logs, priced at API rates. History stays on this device.')}</p></figcaption>
          </figure>
          <figure style="--i:2; --ar:440/660">
            <img src="${R}img/panel-omniroute.webp" alt="${x('AI Usage paneli: OmniRoute üzerinden geçen trafik', 'AI Usage panel: traffic through OmniRoute')}" width="440" height="660" loading="lazy">
            <figcaption><h4>OmniRoute</h4><p>${x('Yönlendiricinin kaydettiği trafik: maliyet, başarı oranı, gecikme, yedek geçişler, model ve hesap dağılımı.', 'Traffic recorded by the router: cost, success rate, latency, fallbacks, and the split by model and account.')}</p></figcaption>
          </figure>
        </div>
        <p class="gallery-note reveal">${x('Görüntüler 1.4.11’den, örnek veriyle (<code>--demo</code>) alındı, gerçek hesap içermez.', 'Screenshots from 1.4.11 use sample data (<code>--demo</code>) and show the Turkish interface; AI Usage also runs in English.')}</p>

        <div class="together reveal">
          <div class="together-art" aria-hidden="true">
            <div class="mini-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" class="ring-track"/><circle cx="60" cy="60" r="50" class="ring-fill" style="--v:.2"/></svg><b>${x('%20', '20%')}</b></div>
            <svg class="flow" viewBox="0 0 80 24"><path d="M2 12h70m-10-8 10 8-10 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <div class="say">${app('Claude limitinin %80’i gitti. Bu hızla perşembe dolar.', '80% of your Claude limit is gone. At this pace it runs out Thursday.')}</div>
          </div>
          <div>
            <h3>${x('AI Usage ölçer, <em>Pofuduk söyler.</em>', 'AI Usage measures, <em>Pofuduk tells you.</em>')}</h3>
            <p>${x('İkisi birlikte kuruluysa limit uyarılarını panda verir; bir işin bittiğini söylerken limit dolmak üzereyse onu da ekler. Sohbette “Limitlerim ne durumda?” diye sorabilirsin.', 'With both installed, the panda delivers the limit alerts, and when it reports a finished job it mentions a limit that’s about to run out. You can ask “How are my limits?” in chat.')}</p>
            <p class="small">${x('AI Usage yoksa Pofuduk yalnızca Codex limitlerini, Codex’in kendi kayıtlarından okur.', 'Without AI Usage, Pofuduk reads only Codex limits, from Codex’s own logs.')}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- privacy ----------------------------------------------------------------------------- -->
    <section class="section" id="${id.privacy}">
      <div class="wrap">
        <div class="section-head reveal">
          <h2>${x('Neye dokunur, <em>neye dokunmaz?</em>', 'What it touches, <em>and what it doesn’t.</em>')}</h2>
        </div>
        <div class="trust reveal">
          <div class="trust-card" style="--i:0">
            <h3>Pofuduk</h3>
            <ul class="checks">
              <li>${x('Claude Code, Codex ve Gemini CLI’ın giriş dosyalarını okumaz; resmi programları çalıştırır. Claude Code ile Codex’in kendi araçlarını kapatır. Gemini CLI için aynı kısıtlar ayarlı, ama gerçek bir oturumda henüz doğrulanmadı.', 'It never reads the login files of Claude Code, Codex or Gemini CLI; it runs the official programs. It turns off Claude Code’s and Codex’s own tools. Gemini CLI gets the same restrictions, but they haven’t been verified in a real session yet.')}</li>
              <li>${x('İnternete yalnızca seçtiğin modele, ses sunucusuna ve izin verdiğin web isteklerine bağlanır. Yeni sürüm denetimi açıksa GitHub’daki son sürümün bilgi dosyasını okur; denetim ayarlardan kapatılır. 0.1.11’den beri günde bir kez isimsiz bir kullanım sayımı gönderir: rastgele bir kurulum numarası, sürüm, işletim sistemi ve işlemci türü. Mesajların, ayarların ve dosyaların gönderilmez, IP adresi veritabanına yazılmaz, kayıtlar bir yıl sonra silinir; sayım Ayarlar → Hakkında’dan kapatılır. Microsoft Store sürümü bu denetimi de sayımı da yapmaz; onu Store günceller.', 'It connects only to the model you chose, your speech server, and web requests you allow. With the update check on, it reads the latest release’s info file on GitHub; you can turn the check off in the settings. Since 0.1.11 it sends an anonymous usage count once a day: a random install number, the version, the operating system and the CPU type. Your messages, settings and files are not sent, no IP address is written to the database, and records are deleted after a year; turn the count off under Ayarlar → Hakkında (Settings → About). The Microsoft Store version does neither the check nor the count; the Store updates it.')}</li>
              <li>${x('Web aracı varsayılan olarak <code>localhost</code> ya da <code>192.168.x.x</code> gibi iç adreslere gidemez. Komutlar, adında anahtar, şifre ya da token geçen ortam değişkenleri silinmiş olarak çalışır.', 'By default the web tool can’t reach internal addresses such as <code>localhost</code> or <code>192.168.x.x</code>. Commands run without environment variables whose names mention a key, password or token.')}</li>
              <li>${x('API anahtarlarını sistemin anahtar zincirinde şifreli saklar.', 'API keys are stored encrypted in your system keychain.')}</li>
            </ul>
          </div>
          <div class="trust-card" style="--i:1">
            <h3>AI Usage</h3>
            <ul class="checks">
              <li>${x('Limitleri her sağlayıcının kendi sunucusuna sorar. Bunun için Claude Code, Codex ve açtığın diğer araçların bilgisayarında sakladığı oturumu okur; giriş yapmaz, oturumu yenilemez, o dosyalara yazmaz.', 'It asks each provider’s own server for your limits, using the session that Claude Code, Codex and the other tools you enable keep on your computer. It never signs in, refreshes the session or writes to those files.')}</li>
              <li>${x('Fiyat karşılığı için LiteLLM’in herkese açık fiyat listesini indirir. Yeni sürüm denetimi açıksa GitHub’daki son sürümün bilgi dosyasını okur; denetim ayarlardan kapatılır. 1.4.11’den beri günde bir kez isimsiz bir kullanım sayımı gönderir: rastgele bir kurulum numarası, sürüm, işletim sistemi ve işlemci türü. Hesapların, kullanım rakamların ve ayarların gönderilmez, IP adresi veritabanına yazılmaz, kayıtlar bir yıl sonra silinir; sayım Ayarlar → Sistem’den kapatılır. Microsoft Store sürümü bu denetimi de sayımı da yapmaz; onu Store günceller. Bunların dışında bir yere veri göndermez.', 'It downloads LiteLLM’s public price list to work out costs. With the update check on, it reads the latest release’s info file on GitHub; you can turn the check off in the settings. Since 1.4.11 it sends an anonymous usage count once a day: a random install number, the version, the operating system and the CPU type. Your accounts, usage figures and settings are not sent, no IP address is written to the database, and records are deleted after a year; turn the count off under Settings → System. The Microsoft Store version does neither the check nor the count; the Store updates it. Nothing else leaves your computer.')}</li>
              <li>${x('Token geçmişi bu cihazda, SQLite veritabanında durur.', 'Token history stays on this device, in a SQLite database.')}</li>
            </ul>
            <p class="note">${x('Sağlayıcıların kullanım servisleri belgelenmiş değil. Bir sağlayıcı değiştirirse o kaynak, güncelleme gelene kadar çalışmayabilir.', 'Providers’ usage endpoints aren’t documented. If a provider changes one, that source may stop working until an update ships.')}</p>
          </div>
        </div>
        <p class="trust-foot reveal">${x(`İkisinin de kaynak kodu açık: neyi okuduklarını <a href="${POF}" rel="noopener">Pofuduk</a> ve <a href="${AIU}" rel="noopener">AI Usage</a> depolarında görebilirsin.`, `Both are source-available: see exactly what they read in the <a href="${POF}" rel="noopener">Pofuduk</a> and <a href="${AIU}" rel="noopener">AI Usage</a> repositories.`)}</p>
      </div>
    </section>

    <!-- download ---------------------------------------------------------------------------- -->
    <section class="section section-band" id="${id.download}">
      <div class="wrap">
        <div class="section-head dl-intro reveal">
          <h2>${x('İkisini de <em>ücretsiz indir.</em>', 'Download both, <em>free.</em>')}</h2>
          <p class="lead-sm">${x('İkisi ayrı uygulama, istediğini ya da ikisini birden kurabilirsin. Birlikte kurulunca limit uyarılarını panda verir.', 'They’re separate apps: install either one, or both. With both installed, the panda delivers the limit alerts.')}</p>
        </div>

        <div class="dl-app" id="${id.pofDl}">
          <div class="dl-head reveal">
            <div class="dl-title"><img src="${R}img/pofuduk-192.png" alt="" width="48" height="48"><div><h3>Pofuduk</h3><p>${x('Masaüstünde yaşayan panda asistan', 'A panda assistant that lives on your desktop')}</p></div></div>
            <p id="dl-version">${runtime.version.replace('{v}', POF_VERSION)} · <a href="${POF}/releases" rel="noopener">${runtime.allReleases}</a></p>
          </div>
          ${en ? '<p class="dl-lang reveal"><b>Language:</b> Pofuduk’s menus, signs and alerts are in Turkish for now. Set chat replies to English under <b>Ayarlar → Genel → Dil</b> (Settings → General → Language).</p>' : ''}
          <div class="dl-grid reveal" id="dl-grid">
            <div class="dl-card" data-os="windows" style="--i:0">
              <h4>Windows <small>${x('10 ve 11', '10 and 11')}</small></h4>
              <div class="dl-buttons">
                <a class="btn btn-primary" href="${POF_STORE}" rel="noopener">${icon.store}Microsoft Store</a>
              </div>
              <p>${x(`Microsoft Store’da <b>${POF_STORE_VERSION}</b> var (Store bunu ${POF_STORE_PACKAGE} olarak gösterir). Store’dan kurulan sürümde Windows uyarı vermez, yeni sürümleri Store getirir.`, `The Microsoft Store has <b>${POF_STORE_VERSION}</b> (the Store shows it as ${POF_STORE_PACKAGE}). Installed from the Store, Windows shows no warning and the Store brings new versions.`)}</p>
              <p class="small">${x('Ya da PowerShell’e yapıştır: bilgisayarına uyan son sürümü indirir, denetler, sihirbazsız kurar ve açar.', 'Or paste this into PowerShell: it downloads the latest version for your PC, checks it, installs it without the wizard and starts it.')}</p>
              <div class="code code-sm"><pre><code>irm https://raw.githubusercontent.com/ipeq32/pofuduk/main/kur.ps1 | iex</code></pre><button class="copy" type="button">${runtime.copy}</button></div>
              <p class="small">${x('Bu kurulum yönetici yetkisi istemez, Başlat menüsüne ve masaüstüne kısayol ekler.', 'This install doesn’t need admin rights and adds Start menu and desktop shortcuts.')}</p>
              <p class="trial" data-trial>${x('PowerShell komutu GitHub’ın Windows Server 2025 makinesinde x64 uygulamasını, Windows 11 ARM makinesinde ARM uygulamasını kurup açtı; kaldırma da denendi. Gerçek bir bilgisayarda henüz denenmedi.', 'On GitHub’s machines the PowerShell command installed and started the x64 app on Windows Server 2025 and the ARM app on Windows 11 ARM; uninstalling was checked too. Not yet tried on a real PC.')}</p>
              <p class="trial">${x('Store’un x64 paketi Microsoft’un sertifikasyonundan geçti ve GitHub’ın Windows Server makinesinde kurulup açıldı; ARM paketi kurulmadı. Store’dan gerçek bir bilgisayara kurulması henüz denenmedi.', 'The Store’s x64 package passed Microsoft’s certification and was installed and started on GitHub’s Windows Server machine; the ARM package wasn’t installed. Installing from the Store on a real PC isn’t tried yet.')}</p>
            </div>
            <div class="dl-card" data-os="mac" style="--i:1">
              <h4>macOS <small>${x('Apple Silicon ve Intel', 'Apple Silicon and Intel')}</small></h4>
              <div class="dl-buttons">
                <a class="btn btn-outline" data-asset="mac-arm64">${icon.download}Apple Silicon (.dmg)</a>
                <a class="btn btn-outline" data-asset="mac-x64">${icon.download}Intel (.dmg)</a>
              </div>
              <p>${x('Pofuduk’u Uygulamalar klasörüne sürükle. Uygulama Apple’ın Developer ID sertifikasıyla imzalı ve Apple onaylı (notarized); macOS yalnızca internetten indirilen her uygulamada sorduğu gibi açmak isteyip istemediğini sorar.', 'Drag Pofuduk to Applications. The app is signed with an Apple Developer ID and notarized by Apple; macOS only asks whether to open it, as it does for any app downloaded from the internet.')}</p>
              <p class="small">${x('Daha önce imzasız bir sürümde anahtar kaydettiysen ilk açılışta bir kez Anahtar Zinciri izni sorulabilir: <b>Her Zaman İzin Ver</b>.', 'If you saved keys in an older, unsigned version, macOS may ask once for Keychain access on first launch: choose <b>Always Allow</b>.')}</p>
              <p class="trial" data-trial>${x('Apple Silicon ve Intel uygulaması derleme makinelerinde imzalandı ve Apple onayından geçti, Gatekeeper ikisini de kabul etti; Apple Silicon uygulaması açılıp denendi. Gerçek bir Mac’te henüz denenmedi.', 'The Apple Silicon and Intel apps were signed and notarized on the build machines, and Gatekeeper accepted both; the Apple Silicon app was started and checked. Not yet tried on a real Mac.')}</p>
            </div>
            <div class="dl-card" data-os="linux" style="--i:2">
              <h4>Linux <small>x86_64</small></h4>
              <div class="dl-buttons">
                <a class="btn btn-outline" data-asset="appimage">${icon.download}AppImage</a>
                <a class="btn btn-outline" data-asset="deb">${icon.download}.deb</a>
                <a class="btn btn-outline" data-asset="rpm">${icon.download}.rpm</a>
              </div>
              <p>${x('AppImage kurulum istemez: <code>chmod +x</code> verip çalıştır. Ubuntu ve Debian için .deb, Fedora ve openSUSE için .rpm.', 'The AppImage needs no install: <code>chmod +x</code> it and run. Use .deb on Ubuntu and Debian, .rpm on Fedora and openSUSE.')}</p>
              <p class="small">${x('Ubuntu 24.04 ve sonrasında .deb paketini kullan; AppImage oradaki korumalı alan kısıtı yüzünden açılmayabilir.', 'On Ubuntu 24.04 and later, use the .deb; the AppImage may not start there because of sandbox restrictions.')}</p>
              <p class="trial">${x('AppImage derleme makinesinde ve bir Linux bilgisayarında sanal ekranda açılıp denendi; .deb ve .rpm derlendi, kurulup henüz denenmedi.', 'The AppImage was opened and checked on the build machine and on a Linux PC, on a virtual screen; .deb and .rpm were built but not yet installed and tried.')}</p>
            </div>
          </div>
          <p class="dl-foot reveal">${x('macOS paketleri 0.1.7’den beri imzalı ve Apple onaylı. Windows ve Linux paketleri bir geliştirici sertifikasıyla imzalı değil; Windows tarayıcıyla indirilen kurulum dosyasında bu yüzden bir kez uyarabilir. Microsoft Store sürümünü Microsoft imzalar, onda bu uyarı çıkmaz.', 'The macOS packages are signed and notarized since 0.1.7. The Windows and Linux packages aren’t signed with a developer certificate, so Windows may warn once about an installer downloaded in the browser. Microsoft signs the Microsoft Store version, so it gets no such warning.')}</p>
        </div>

        <div class="dl-app" id="${id.aiuDl}">
          <div class="dl-head reveal">
            <div class="dl-title">${icon.ring}<div><h3>AI Usage</h3><p>${x('Yapay zeka aboneliklerinin limitleri tek halkada', 'Your AI subscription limits in one ring')}</p></div></div>
            <p id="aiu-version">${runtime.version.replace('{v}', AIU_VERSION)} · <a href="${AIU}/releases" rel="noopener">${runtime.allReleases}</a></p>
          </div>
          <div class="dl-grid reveal" id="aiu-grid">
            <div class="dl-card" data-os="windows" style="--i:0">
              <h4>Windows <small>${x('10 ve 11', '10 and 11')}</small></h4>
              <div class="dl-buttons">
                <a class="btn btn-primary" href="${AIU_STORE}" rel="noopener">${icon.store}Microsoft Store</a>
              </div>
              <p>${x(`Microsoft Store’da <b>${AIU_STORE_VERSION}</b> var (Store bunu ${AIU_STORE_PACKAGE} olarak gösterir). Store’dan kurulan sürümde Windows uyarı vermez, yeni sürümleri Store getirir.`, `The Microsoft Store has <b>${AIU_STORE_VERSION}</b> (the Store shows it as ${AIU_STORE_PACKAGE}). Installed from the Store, Windows shows no warning and the Store brings new versions.`)}</p>
              <p class="small">${x('Ya da PowerShell’e yapıştır: son sürümü indirir, denetler, sihirbazsız kurar ve tepside açar.', 'Or paste this into PowerShell: it downloads the latest version, checks it, installs it without the wizard and starts it in the tray.')}</p>
              <div class="code code-sm"><pre><code>irm https://raw.githubusercontent.com/ipeq32/ai-usage/main/kur.ps1 | iex</code></pre><button class="copy" type="button">${runtime.copy}</button></div>
              <p class="small">${x('Bu kurulum yönetici yetkisi istemez. Başlat menüsüne eklenir, istersen oturum açılışında tepside başlar.', 'This install doesn’t need admin rights. It adds a Start menu entry and, if you like, starts in the tray when you sign in.')}</p>
              <p class="trial" data-trial>${x('Kurulum programı derleme makinesinde (Windows Server) sessizce kuruldu, uygulama açılıp denendi; Başlat menüsü ve oturum açılışı girişleri denetlendi, kaldırma hepsini sildi. PowerShell komutu da GitHub’ın Windows Server 2025 makinesinde kurup açtı. Gerçek bir Windows bilgisayarda henüz denenmedi.', 'The installer ran silently on the build machine (Windows Server) and the app was started and checked; the Start menu entry and the sign-in item were checked, and uninstalling removed them all. The PowerShell command also installed and started it on GitHub’s Windows Server 2025 machine. Not yet tried on a real PC.')}</p>
              <p class="trial">${x('Store paketi Microsoft’un sertifikasyonundan geçti ve GitHub’ın Windows Server makinesinde kurulup açıldı. Store’dan gerçek bir bilgisayara kurulması henüz denenmedi.', 'The Store package passed Microsoft’s certification and was installed and started on GitHub’s Windows Server machine. Installing from the Store on a real PC isn’t tried yet.')}</p>
            </div>
            <div class="dl-card" data-os="mac" style="--i:1">
              <h4>macOS <small>${x('14 ve sonrası', '14 and later')}</small></h4>
              <div class="dl-buttons">
                <a class="btn btn-outline" data-asset="mac-arm64">${icon.download}Apple Silicon (.dmg)</a>
                <a class="btn btn-outline" data-asset="mac-x64">${icon.download}Intel (.dmg)</a>
              </div>
              <p>${x('AI Usage’ı Uygulamalar klasörüne sürükle; menü çubuğunda çalışır. Paket Apple’ın Developer ID sertifikasıyla imzalı ve Apple onaylı (notarized); macOS yalnızca açmak isteyip istemediğini sorar.', 'Drag AI Usage to Applications; it lives in the menu bar. The package is signed with an Apple Developer ID and notarized by Apple; macOS only asks whether to open it.')}</p>
              <p class="trial" data-trial>${x('İki paket de derleme makinesinde (Apple Silicon ve Intel) imzalandı ve Apple onayından geçti, Gatekeeper kabul etti; Uygulamalar klasörüne kurulup açıldı ve denendi. Gerçek bir Mac’te henüz denenmedi.', 'Both packages were signed and notarized on the build machines (Apple Silicon and Intel) and Gatekeeper accepted them; they were installed to Applications, started and checked. Not yet tried on a real Mac.')}</p>
            </div>
            <div class="dl-card" data-os="linux" style="--i:2">
              <h4>Linux <small>x86_64</small></h4>
              <div class="dl-buttons">
                <a class="btn btn-outline" data-asset="appimage">${icon.download}AppImage</a>
                <a class="btn btn-outline" data-asset="deb">${icon.download}.deb</a>
                <a class="btn btn-outline" data-asset="rpm">${icon.download}.rpm</a>
              </div>
              <p>${x('AppImage kurulum istemez: <code>chmod +x</code> verip çalıştır. Ubuntu ve Debian için .deb, Fedora için .rpm. Ubuntu 22.04, Debian 12 ya da daha yenisi gerekir.', 'The AppImage needs no install: <code>chmod +x</code> it and run. Use .deb on Ubuntu and Debian, .rpm on Fedora. Needs Ubuntu 22.04, Debian 12 or newer.')}</p>
              <p class="small">${x('Paketler tepside bir ikonla çalışır; GNOME’da bunun için AppIndicator eklentisi gerekir. KDE Plasma’nın panel bileşeni için kaynak koddan kurulum gerekir (aşağıda).', 'The packages run as a tray icon; on GNOME that needs the AppIndicator extension. For the KDE Plasma panel widget, install from source (below).')}</p>
              <p class="trial" data-trial>${x('.deb temiz Ubuntu 22.04, 24.04 ve Debian 12’ye, .rpm Fedora 41’e kurulup açıldı; AppImage derleme makinesinde açıldı. Hepsi sanal ekranda denendi, gerçek bir masaüstünde henüz değil.', 'The .deb was installed and started on clean Ubuntu 22.04, 24.04 and Debian 12, the .rpm on Fedora 41; the AppImage was started on the build machine. All on a virtual screen, not yet on a real desktop.')}</p>
            </div>
          </div>
          <p class="dl-foot reveal">${x('macOS paketleri 1.4.7’den beri imzalı ve Apple onaylı. Windows ve Linux paketleri bir geliştirici sertifikasıyla imzalı değil; Windows tarayıcıyla indirilen kurulum dosyasında bu yüzden bir kez uyarabilir. Microsoft Store sürümünü Microsoft imzalar, onda bu uyarı çıkmaz. Kaynak koddan kurmak için (Python 3.10+, KDE Plasma bileşeni dahil): <code>git clone https://github.com/ipeq32/ai-usage</code>, sonra klasörde <code>./install.sh</code>.', 'The macOS packages are signed and notarized since 1.4.7. The Windows and Linux packages aren’t signed with a developer certificate, so Windows may warn once about an installer downloaded in the browser. Microsoft signs the Microsoft Store version, so it gets no such warning. To install from source (Python 3.10+, includes the KDE Plasma widget): <code>git clone https://github.com/ipeq32/ai-usage</code>, then <code>./install.sh</code> in the folder.')}</p>
        </div>
      </div>
    </section>

    <!-- stars: both projects, on a night sky ------------------------------------------------- -->
    <section class="section stars" id="${id.stars}">
      <div class="sky" aria-hidden="true">${sky}</div>
      <div class="wrap">
        <div class="stars-head reveal">
          ${emblem}
          <h2>${x('İkisine de <em>bir yıldız</em> ver.', 'Give them both <em>a star.</em>')}</h2>
          <p class="lead-sm">${x('İkisi de ücretsiz ve ikisini de tek bir geliştirici yazıyor. GitHub’daki yıldızlar, projeleri başkalarının da bulmasına yardım ediyor.', 'Both are free, and both are written by one developer. Stars on GitHub help other people find them.')}</p>
        </div>
        <div class="star-cards reveal">
          <article class="star-card" data-star-card="ipeq32/pofuduk" style="--i:0">
            <img src="${R}img/pofuduk-192.png" alt="" width="72" height="72">
            <h3>Pofuduk</h3>
            <p>${x('Masaüstünde yaşayan panda asistan', 'A panda assistant that lives on your desktop')}</p>
            <a class="btn btn-lg btn-star" ${starLink(POF)}>${icon.star}<span class="star-cta">${x('Pofuduk’a yıldız ver', 'Star Pofuduk')}</span><span class="star-done">${x('Teşekkürler 💛', 'Thank you 💛')}</span>${sparks}</a>
            <small>github.com/ipeq32/pofuduk</small>
          </article>
          <article class="star-card" data-star-card="ipeq32/ai-usage" style="--i:1">
            ${icon.ring}
            <h3>AI Usage</h3>
            <p>${x('Yapay zeka aboneliklerinin limitleri tek halkada', 'Your AI subscription limits in one ring')}</p>
            <a class="btn btn-lg btn-star" ${starLink(AIU)}>${icon.star}<span class="star-cta">${x('AI Usage’a yıldız ver', 'Star AI Usage')}</span><span class="star-done">${x('Teşekkürler 💛', 'Thank you 💛')}</span>${sparks}</a>
            <small>github.com/ipeq32/ai-usage</small>
          </article>
        </div>
        <p class="star-progress" id="star-progress" aria-live="polite"></p>
        <p class="star-note">${x('GitHub hesabınla depo sayfasındaki Star düğmesine basman yeterli; yıldızı istediğin zaman geri alabilirsin.', 'Press Star on the repository page with your GitHub account; you can take the star back any time.')}</p>
      </div>
    </section>

    <!-- support ----------------------------------------------------------------------------- -->
    <section class="section" id="${id.support}">
      <div class="wrap">
        <div class="section-head reveal">
          <h2>${x('Bir sorun mu var, <em>bir fikrin mi?</em>', 'Found a bug? <em>Have an idea?</em>')}</h2>
          <p class="lead-sm">${x('Hata bildirimleri ve öneriler GitHub’da toplanıyor. Kısa bir form var; GitHub hesabı gerekir.', 'Bug reports and ideas live on GitHub. There’s a short form; you’ll need a GitHub account.')}</p>
        </div>
        <div class="support-grid reveal">
          <div class="support-card is-main" style="--i:0">
            <span class="support-icon">${icon.bug}</span>
            <h3>${x('Hata bildir', 'Report a bug')}</h3>
            <p>${x('Ne yaptın, ne bekliyordun, ne oldu? Sürümü ve sistemini yazman yeterli.', 'What did you do, what did you expect, what happened? Add your version and system.')}</p>
            <div class="support-actions">
              <a class="btn btn-primary btn-sm" href="${issue(POF, 'hata')}" rel="noopener">Pofuduk${icon.arrow}</a>
              <a class="btn btn-outline btn-sm" href="${issue(AIU, 'hata')}" rel="noopener">AI Usage${icon.arrow}</a>
            </div>
          </div>
          <div class="support-card" style="--i:1">
            <span class="support-icon">${icon.idea}</span>
            <h3>${x('Fikir öner', 'Suggest an idea')}</h3>
            <p>${x('Pandanın yapmasını istediğin bir şey ya da AI Usage’ta görmek istediğin bir sağlayıcı.', 'Something you’d like the panda to do, or a provider you’d like AI Usage to show.')}</p>
            <div class="support-actions">
              <a class="btn btn-outline btn-sm" href="${issue(POF, 'oneri')}" rel="noopener">Pofuduk${icon.arrow}</a>
              <a class="btn btn-outline btn-sm" href="${issue(AIU, 'oneri')}" rel="noopener">AI Usage${icon.arrow}</a>
            </div>
          </div>
          <div class="support-card" style="--i:2">
            <span class="support-icon">${icon.code}</span>
            <h3>${x('Kodu incele, yıldız ver', 'Read the code, leave a star')}</h3>
            <p>${x('İkisinin de kaynak kodu GitHub’da. Beğendiysen depo sayfasında yıldız verebilir, bir değişiklik önermek için pull request açabilirsin.', 'Both live on GitHub. If you like them, star them on the repository page, or open a pull request to propose a change.')}</p>
            <div class="support-actions">
              <a class="btn btn-outline btn-sm" href="${POF}" rel="noopener">${icon.github}Pofuduk</a>
              <a class="btn btn-outline btn-sm" href="${AIU}" rel="noopener">${icon.github}AI Usage</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- faq --------------------------------------------------------------------------------- -->
    <section class="section faq" id="${id.faq}">
      <div class="wrap faq-grid">
        <div class="section-head reveal">
          <h2>${x('Sık <em>sorulanlar</em>', 'Frequently <em>asked</em>')}</h2>
          <p class="lead-sm">${x(`Cevabını bulamadın mı? <a href="#${id.support}">GitHub’da sor.</a>`, `Didn’t find your answer? <a href="#${id.support}">Ask on GitHub.</a>`)}</p>
        </div>
        <div class="faq-list reveal">
          <details>
            <summary>${x('Ücretli mi?', 'Does it cost anything?')}</summary>
            <p>${x('Hayır, ikisi de ücretsiz. Pofuduk’un kullandığı modelin maliyeti bağladığın abonelikten ya da API hesabından düşer; Ollama ile bilgisayarında çalışan bir model seçersen ek maliyet yok.', 'No, both are free. The model Pofuduk uses is paid by the subscription or API account you connect; pick a model running locally with Ollama and there’s no extra cost.')}</p>
          </details>
          <details>
            <summary>${x('İşte kullanabilir miyim?', 'Can I use it at work?')}</summary>
            <p>${x(`Evet. İkisi de <a href="${LICENSE}" rel="noopener">Commons Clause koşuluyla MIT</a> lisanslı: iş dahil her yerde kullanabilir, kodu değiştirip paylaşabilirsin. Yasak olan tek şey satmak, yani yazılımı ya da değerini büyük ölçüde ondan alan bir ürünü veya hizmeti para karşılığı sunmak.`, `Yes. Both are licensed under <a href="${LICENSE}" rel="noopener">MIT with the Commons Clause</a>: use them anywhere, work included, and change and share the code. The one thing you can’t do is sell them, meaning offer the software, or a product or service whose value comes mostly from it, for a fee.`)}</p>
          </details>
          ${en ? `<details>
            <summary>Is the app in English?</summary>
            <p>Partly. Pofuduk’s menus, signs and alerts are in Turkish for now; its chat replies follow the language you pick under Ayarlar → Genel → Dil (Settings → General → Language). AI Usage already comes in English and Turkish and follows your system language.</p>
          </details>` : ''}
          <details>
            <summary>${x('Hangi aboneliklerle çalışır?', 'Which subscriptions does it work with?')}</summary>
            <p>${x('Claude Pro ya da Max (Claude Code ile), ChatGPT (Codex ile) ve Google hesabı ya da Google AI Pro (Gemini CLI ile, deneysel). Programın kurulu ve giriş yapılmış olması yeterli; modeli sohbetin altındaki çipten değiştirebilirsin.', 'Claude Pro or Max (through Claude Code), ChatGPT (through Codex), and a Google account or Google AI Pro (through Gemini CLI, experimental). The tool just needs to be installed and signed in; switch models from the chip under the chat.')}</p>
          </details>
          <details id="${id.tools}">
            <summary>${x('Cursor ya da Antigravity kullanıyorum. İşime yarar mı?', 'I use Cursor or Antigravity. Is this for me?')}</summary>
            <p>${x('Evet. Pofuduk, Cursor’ın ve Antigravity’nin ajan kayıtlarını yalnızca okuyarak izler: ajan işini bitirince haber verir, soru sorduğunda ya da planını onaylamanı beklediğinde de söyler. Claude Code, Codex, Gemini CLI, Copilot CLI, OpenCode, Cline, Roo Code, Zed ve 11 aracın daha işinin bitişini aynı yolla izler. AI Usage da Cursor’ın, Copilot’un, Antigravity’nin, Windsurf’ün ve Kiro’nun kullanım limitlerini gösterir; bunlar ayarlardan tek tek açılır.', 'Yes. Pofuduk watches Cursor’s and Antigravity’s agent logs, read-only: it tells you when the agent is done, and also when it asks a question or waits for you to approve its plan. It watches Claude Code, Codex, Gemini CLI, Copilot CLI, OpenCode, Cline, Roo Code, Zed and 11 more tools the same way to see when they finish. AI Usage shows the usage limits of Cursor, Copilot, Antigravity, Windsurf and Kiro; you turn each one on in settings.')}</p>
            <p>${x('Pofuduk’la sohbet etmek için ise Claude Code, Codex, Gemini CLI, Ollama ya da bir API gerekir; Cursor ve Antigravity aboneliğiyle sohbet etmez. Pofuduk’ta Cursor’ın kuralları gerçek kayıtlarla karşılaştırıldı. Antigravity’ninkiler ve AI Usage’daki bu araçların okuyucuları kaynak koddan yazıldı, gerçek bir hesapla henüz denenmedi.', 'To chat with Pofuduk you need Claude Code, Codex, Gemini CLI, Ollama or an API; it doesn’t chat through a Cursor or Antigravity subscription. In Pofuduk, Cursor’s rules were checked against real logs. Antigravity’s, and AI Usage’s readers for these tools, were written from source code and haven’t been tried with a real account yet.')}</p>
          </details>
          <details>
            <summary>${x('Terminal kullanmam gerekir mi? Claude’u masaüstü uygulamasından kullanıyorum.', 'Do I need the terminal? I use Claude in the desktop app.')}</summary>
            <p>${x('Hayır, ikisi de normal bir uygulama gibi açılır. Claude aboneliğini kullanmak için ikisi de bilgisayarındaki Claude Code’dan yararlanır: Pofuduk onunla sohbet eder, AI Usage limitini onun girişiyle okur. Claude Code kurulu değilse ya da giriş yapılmamışsa ikisi de bir düğme gösterir. Düğme bir terminal penceresi açar, Claude Code’u Anthropic’in resmi komutuyla kurar ve girişi başlatır; pencerede Claude Code’un birkaç sorusunu yanıtlayıp tarayıcıda Claude hesabınla giriş yaparsın. Claude Code için Claude Pro, Max ya da üstü bir plan gerekir. Limit hesabına bağlı olduğu için masaüstü uygulamasında ve claude.ai’de sohbet ettikçe AI Usage’ın halkası da dolar. Masaüstü uygulamasının Code sekmesindeki işler Claude Code’un kayıtlarına yazılır: Pofuduk bunlar bitince de haber verir, AI Usage tokenlarını sayar. Sıradan sohbetler bu kayıtlara yazılmaz; tokenları sayılmaz ve bittiklerinde haber verilmez.', 'No, both open like any other app. To use your Claude subscription, both rely on Claude Code on your computer: Pofuduk chats through it, and AI Usage reads your limits with its sign-in. If Claude Code isn’t installed or signed in, both show a button. It opens a terminal window, installs Claude Code with Anthropic’s official command and starts the sign-in; you answer a few of Claude Code’s questions there and sign in with your Claude account in the browser. Claude Code needs a Claude Pro, Max or higher plan. Limits belong to your account, so chatting in the desktop app or on claude.ai fills AI Usage’s ring too. Work in the desktop app’s Code tab is written to Claude Code’s logs: Pofuduk tells you when it finishes, and AI Usage counts its tokens. Ordinary chats aren’t written there, so their tokens aren’t counted and you aren’t told when they finish.')}</p>
          </details>
          <details>
            <summary>${x('Bir mesaj aboneliğimden ne kadar harcar?', 'How much of my subscription does a message use?')}</summary>
            <p>${x('Pofuduk’un attığı her adım, kurulu programa bir istektir. Denemelerimizde Claude Haiku ile bir adım yaklaşık 3 saniye sürdü. Codex her adımda yeniden açıldığı için 7–10 saniye sürüyor ve limitten daha fazla harcıyor.', 'Every step Pofuduk takes is one request to the installed tool. In our tests a step with Claude Haiku took about 3 seconds. Codex restarts for every step, so it takes 7–10 seconds and uses more of your limit.')}</p>
          </details>
          <details>
            <summary>${x('Neden “Windows bilgisayarınızı korudu” uyarısı çıkıyor?', 'Why do I get a “Windows protected your PC” warning?')}</summary>
            <p>${x('Windows paketleri bir geliştirici sertifikasıyla imzalı değil; Windows tarayıcıyla indirilen imzasız kurulum dosyalarında bu uyarıyı bir kez gösterir. Geçmek için <b>Ek bilgi → Yine de çalıştır</b>. Microsoft Store’dan kurulan sürümde bu uyarı çıkmaz. İndirme kartlarındaki PowerShell komutuyla kurulumda da çıkmaması beklenir; bu yol gerçek bir bilgisayarda henüz denenmedi. macOS paketleri Pofuduk 0.1.7 ve AI Usage 1.4.7’den beri Apple’ın Developer ID sertifikasıyla imzalı ve Apple onaylı. İstersen paketi kaynak koddan kendin de derleyebilirsin.', 'The Windows packages aren’t signed with a developer certificate, and Windows shows this warning once for unsigned installers downloaded in the browser. To continue, choose <b>More info → Run anyway</b>. The Microsoft Store version never gets it. Installing with the PowerShell command on the download cards shouldn’t get it either; that route hasn’t been tried on a real PC yet. The macOS packages are signed with an Apple Developer ID and notarized since Pofuduk 0.1.7 and AI Usage 1.4.7. You can also build the package from source yourself.')}</p>
          </details>
          <details>
            <summary>${x('Linux’ta hangi masaüstlerinde çalışır?', 'Which Linux desktops does it run on?')}</summary>
            <p>${x('Pofuduk X11 üzerinden çizilir, Wayland oturumlarında XWayland ile açılır. KDE Plasma 6 Wayland’de geliştirilip denendi. GNOME’da AI Usage’ın tepsi ikonu için AppIndicator eklentisi gerekir.', 'Pofuduk draws through X11 and opens through XWayland in Wayland sessions. It was built and tested on KDE Plasma 6 Wayland. On GNOME, AI Usage’s tray icon needs the AppIndicator extension.')}</p>
          </details>
          <details>
            <summary>${x('AI Usage limitleri nereden biliyor?', 'Where does AI Usage get the limits from?')}</summary>
            <p>${x('Claude ve Codex için sağlayıcının kendi kullanım servisine, OmniRoute için OmniRoute’un arayüzüne sorar. Ayarlardan açtığın Cursor, Copilot, Antigravity gibi araçlar için o aracın bu bilgisayardaki oturumunu ya da yerel sunucusunu, API anahtarları için sağlayıcının bakiye adresini kullanır. Tokenları ajanların bilgisayarındaki kayıt dosyalarından sayar.', 'For Claude and Codex it asks the provider’s own usage service; for OmniRoute, OmniRoute’s own API. For tools you turn on in settings, such as Cursor, Copilot or Antigravity, it reads that tool’s session or local server on this computer, and for API keys the provider’s balance endpoint. It counts tokens from your agents’ log files on your computer.')}</p>
          </details>
        </div>
      </div>
      <p class="wrap footnote" id="olcum"><sup>1</sup> ${x('Ryzen 9 9950X3D’de ölçüldü: boştayken tek çekirdeğin ~%2,3’ü, bütün işlemcinin ~%0,07’si.', 'Measured on a Ryzen 9 9950X3D: idle, about 2.3% of one core, about 0.07% of the whole CPU.')}</p>
    </section>
  </main>

  <footer class="footer">
    <div class="wrap footer-grid">
      <div class="footer-brand">
        <a class="brand" href="${home}"><img src="${R}img/pofuduk-192.png" alt="" width="28" height="28"><span>Pofuduk</span></a>
        <p>${x('Masaüstünde yaşayan panda asistan ve yapay zeka limitlerini gösteren halka. Claude Code, Codex, Cursor, Antigravity, Gemini CLI, Copilot ve daha fazlasıyla çalışır.', 'A desktop panda assistant, and a ring that shows your AI limits. Works with Claude Code, Codex, Cursor, Antigravity, Gemini CLI, Copilot and more.')}</p>
      </div>
      <nav aria-label="Pofuduk">
        <h4>Pofuduk</h4>
        <a href="#${id.pofDl}">${x('İndir', 'Download')}</a>
        <a href="${POF}/releases" rel="noopener">${x('Sürümler', 'Releases')}</a>
        <a href="${POF}" rel="noopener">GitHub</a>
        <a href="${POF}#takip-ayarlar--takip" rel="noopener">${x('İzlediği araçlar', 'Tools it watches')}</a>
        <a class="footer-star" ${starLink(POF)}>${icon.star}${x('Yıldız ver', 'Star on GitHub')}</a>
      </nav>
      <nav aria-label="AI Usage">
        <h4>AI Usage</h4>
        <a href="#${id.aiuDl}">${x('İndir', 'Download')}</a>
        <a href="${AIU}" rel="noopener">GitHub</a>
        <a href="${AIU}#desteklenen-kaynaklar" rel="noopener">${x('Desteklenen kaynaklar', 'Supported sources')}</a>
        <a class="footer-star" ${starLink(AIU)}>${icon.star}${x('Yıldız ver', 'Star on GitHub')}</a>
      </nav>
      <nav aria-label="${x('Destek', 'Support')}">
        <h4>${x('Destek', 'Support')}</h4>
        <a href="#${id.support}">${x('Hata bildir', 'Report a bug')}</a>
        <a href="#${id.support}">${x('Fikir öner', 'Suggest an idea')}</a>
        <a href="#${id.tools}">${x('Hangi araçlarla çalışır?', 'Which tools does it work with?')}</a>
        <a href="#${id.faq}">${x('SSS', 'FAQ')}</a>
      </nav>
    </div>
    <div class="wrap footer-bottom">
      <p>${x(`Kaynak kodu açık · <a href="${LICENSE}" rel="noopener">Commons Clause koşuluyla MIT</a>: kullanmak serbest, satmak yasak.`, `Source-available · <a href="${LICENSE}" rel="noopener">MIT with the Commons Clause</a>: free to use, not for sale.`)}</p>
      <div class="lang-switch" role="group" aria-label="${x('Dil', 'Language')}">
        <a href="${trHome}" lang="tr" hreflang="tr"${en ? '' : ' aria-current="page"'}>Türkçe</a>
        <a href="${enHome}" lang="en" hreflang="en"${en ? ' aria-current="page"' : ''}>English</a>
      </div>
    </div>
    <p class="wrap legal">${x('Claude, Claude Code, ChatGPT, Codex, Gemini, Antigravity, Cursor, GitHub Copilot ve sayfada adı geçen diğer ürün adları sahiplerinin markalarıdır. Bu projeler bu şirketlerin hiçbiriyle bağlantılı değildir ve onlar tarafından onaylanmamıştır.', 'Claude, Claude Code, ChatGPT, Codex, Gemini, Antigravity, Cursor, GitHub Copilot and the other product names on this page are trademarks of their owners. These projects aren’t affiliated with or endorsed by any of those companies.')}</p>
  </footer>

  <!-- after a download, once: Pofi asks for a star for that app (js/site.js fills the name and link) -->
  <div class="star-toast" id="star-toast" role="status" hidden>
    <img src="${R}img/pofuduk-192.png" alt="" width="44" height="44">
    <div class="star-toast-copy">
      <b id="star-toast-title"></b>
      <p id="star-toast-text"></p>
      <div class="star-toast-actions">
        <a class="btn btn-star btn-sm" id="star-toast-go" ${starLink(POF)}>${icon.star}<span id="star-toast-label"></span></a>
        <button class="btn btn-ghost btn-sm" id="star-toast-later" type="button">${x('Şimdi değil', 'Not now')}</button>
      </div>
    </div>
    <button class="star-toast-x" id="star-toast-x" type="button" aria-label="${x('Kapat', 'Close')}">×</button>
  </div>

  <script type="module" src="${R}js/site.js"></script>
</body>
</html>
`;
}
