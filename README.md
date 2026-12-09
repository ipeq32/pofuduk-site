# Pofuduk ve AI Usage sitesi

Pofuduk ile AI Usage'ın ortak tanıtım ve indirme sayfası. Türkçe (`/`) ve İngilizce (`/en/`), açık ve koyu temalı, statik bir site: yayına alınan klasör `public/`, sunucu tarafı ya da yayın ortamında derleme adımı gerekmez.

## Önizleme

```sh
npm run serve        # http://127.0.0.1:8642
```

Tema sistemin ayarını izler; menüdeki düğmeyle değiştirilince seçim tarayıcıda saklanır. Tarayıcının dili sayfanınkinden farklıysa üstte öbür dile geçmeyi öneren bir bant çıkar.

Adrese `?debug` eklenirse hero'daki otomatik gösteri durur ve panda `window.pofi` olarak denetlenebilir: `pofi.act('wave')`, `pofi.act('dance', 4200)`, `pofi.sign({ text: 'Codex bitti!', sub: 'testler' })`, `pofi.poke()`.

## Neler nereden geliyor

| Dosya | Kaynak |
|---|---|
| `public/js/panda.js` | `src/panda.js`, three.js ile birlikte esbuild'le paketlenir. Model yükleme ve kol/tabela kodu Pofuduk'un `src/renderer/pet/` dosyalarından alındı. |
| `public/models/panda.glb` | Pofuduk deposundaki `assets/model/panda.glb` |
| `public/img/*.webp` | AI Usage deposundaki `docs/*.png` (örnek veriyle, `--demo`) |
| `public/fonts/`, `public/css/fonts.css` | Fontsource (SIL OFL): başlıklarda Outfit, metinde Inter, kodda IBM Plex Mono, pandanın tabelasında Nunito; yalnızca latin ve latin-ext |
| `public/index.html`, `public/en/index.html` | `src/site/page.mjs` şablonundan `scripts/pages.mjs` üretir. İki dil yan yana yazılır: `x('Türkçe', 'English')`. |
| `css/site.css`, `js/site.js`, `js/theme.js` | Elle yazıldı. Sayfanın çalışırken kullandığı metinler (indirme bilgisi, balonlar) şablondaki `#i18n` bloğundan gelir. |

Bunlar depoya dahildir, yani yayın ortamının bir şey derlemesi gerekmez. Metin değişince yalnızca sayfaları, model, görüntüler ya da panda kodu değişince hepsini yeniden üret (kardeş depolar `../pofuduk` ve `../ai-usage` yerinde olmalı), sonra `public/` altındaki değişiklikleri commit'le:

```sh
npm install
npm run pages        # yalnızca iki dil sayfası
npm run build        # panda, yazı tipleri, görüntüler ve sayfalar
```

**Metin kuralları.** Pofuduk'un menüleri, tabelası ve uyarıları şimdilik yalnızca Türkçe; yalnızca sohbet ayardaki dili izler. İngilizce sayfada uygulamanın kendi gösterdiği metinler bu yüzden Türkçe kalır ve altında İngilizce çevirisi durur (`app()` ve balonlardaki `gloss`). Lisans gereği "açık kaynak" değil "kaynak kodu açık" denir. Neyin gerçekten denendiği, neyin yalnızca derlendiği ayrı yazılır.

## İndirme bağlantıları

`js/site.js` açılışta GitHub'dan son sürümü (`releases/latest`) sorar ve düğmeleri oradaki dosyalarla doldurur; ziyaretçinin sistemine uyan kart ve hero düğmesi seçilir. Sorgu cevap vermezse (depo private, çevrimdışı, istek sınırı) `FALLBACK_TAG` sürümünün dosya adlarına bağlanır. Yeni bir sürüm çıkınca bir şey değiştirmek gerekmez; yalnızca dosya adlarının biçimi değişirse `ASSETS` ve `FALLBACK` güncellenir.

### AI Usage

AI Usage'ın derlenmiş paketi yok. İndirme kartları GitHub'ın `main` dalı için verdiği zip'e (`ai-usage-main.zip`) bağlanır; içindeki `install.sh` / `install.ps1` kurar. Sürüm etiketi (`AIU_VERSION`) ve zip adresi `src/site/page.mjs`'in başında. AI Usage'ın sürümü değişince oradaki sayıyı da güncelle.

## Yayına alma

Depolar public. Kalan sıra: `v0.1.0` taslak sürümü GitHub'da yayımlanır, sonra site yayına alınır. Sürüm yayımlanana kadar indirme bağlantıları 404 verir.

Alan adı belli olunca `src/site/page.mjs` içindeki `og:image` ve `hreflang` bağlantılarını tam adrese çevir.

- **Cloudflare Pages:** Bu depoyu bağla. Build command boş, build output directory `public`. Başlıklar `public/_headers` dosyasından gelir.
- **Vercel:** Bu depoyu içe aktar. `vercel.json` derlemeyi kapatır, `public` klasörünü yayınlar ve aynı başlıkları ekler.

Güvenlik başlıkları (CSP) sayfanın yalnızca kendi dosyalarını ve GitHub'ın sürüm sorgusunu (`api.github.com`) yüklemesine izin verir. Dışarıdan font, analitik ya da betik yoktur.

"Hata bildir" ve "Fikir öner" düğmeleri iki uygulamanın depolarındaki GitHub formlarına açılır (`.github/ISSUE_TEMPLATE/hata.yml`, `oneri.yml`).
