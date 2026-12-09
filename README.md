# Pofuduk ve AI Usage sitesi

Pofuduk ile AI Usage'ın ortak tanıtım ve indirme sayfası. Tek sayfalık, statik bir site: yayına alınan klasör `public/`, sunucu tarafı ya da derleme adımı gerekmez.

## Önizleme

```sh
npm run serve        # http://127.0.0.1:8642
```

Adrese `?debug` eklenirse hero'daki otomatik gösteri durur ve panda `window.pofi` olarak denetlenebilir: `pofi.act('wave')`, `pofi.act('dance', 4200)`, `pofi.sign({ text: 'Codex bitti!', sub: 'testler' })`, `pofi.poke()`.

## Neler nereden geliyor

| Dosya | Kaynak |
|---|---|
| `public/js/panda.js` | `src/panda.js`, three.js ile birlikte esbuild'le paketlenir. Model yükleme ve kol/tabela kodu Pofuduk'un `src/renderer/pet/` dosyalarından alındı. |
| `public/models/panda.glb` | Pofuduk deposundaki `assets/model/panda.glb` |
| `public/img/*.webp` | AI Usage deposundaki `docs/*.png` (örnek veriyle, `--demo`) |
| `public/fonts/`, `public/css/fonts.css` | Fontsource: IBM Plex Sans, IBM Plex Mono, Nunito (SIL OFL); yalnızca latin ve latin-ext |
| `public/index.html`, `css/site.css`, `js/site.js` | Elle yazıldı |

Bunlar depoya dahildir, yani yayın ortamının bir şey derlemesi gerekmez. Model, görüntüler ya da panda kodu değişince yeniden üretmek için (kardeş depolar `../pofuduk` ve `../ai-usage` yerinde olmalı):

```sh
npm install
npm run build
```

## İndirme bağlantıları

`js/site.js` açılışta GitHub'dan son sürümü (`releases/latest`) sorar ve düğmeleri oradaki dosyalarla doldurur; ziyaretçinin sistemine uyan kart ve hero düğmesi seçilir. Sorgu cevap vermezse (depo private, çevrimdışı, istek sınırı) `FALLBACK_TAG` sürümünün dosya adlarına bağlanır. Yeni bir sürüm çıkınca bir şey değiştirmek gerekmez; yalnızca dosya adlarının biçimi değişirse `ASSETS` ve `FALLBACK` güncellenir.

## Yayına alma

Yayın sırası: depolar public olur, `v0.1.0` taslak sürümü GitHub'da yayımlanır, sonra site yayına alınır. Depolar private kaldıkça indirme bağlantıları başkaları için 404 verir.

- **Cloudflare Pages:** Bu depoyu bağla. Build command boş, build output directory `public`. Başlıklar `public/_headers` dosyasından gelir.
- **Vercel:** Bu depoyu içe aktar. `vercel.json` derlemeyi kapatır, `public` klasörünü yayınlar ve aynı başlıkları ekler.

Güvenlik başlıkları (CSP) sayfanın yalnızca kendi dosyalarını ve GitHub'ın sürüm sorgusunu (`api.github.com`) yüklemesine izin verir. Dışarıdan font, analitik ya da betik yoktur.
