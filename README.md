# Pofuduk ve AI Usage sitesi

Pofuduk ile AI Usage'ın ortak tanıtım ve indirme sayfası. Türkçe (`/`) ve İngilizce (`/en/`), açık ve koyu temalı, statik bir site: yayına alınan klasör `public/`, yayın ortamında derleme adımı gerekmez. Tek sunucu tarafı parça, iki uygulamanın isimsiz kullanım sayımını alan küçük Worker'dır (aşağıda).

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
| `public/video/*` | Tanıtım filmi, `video/` klasöründe koddan üretilir (`video/README.md`): her dil için 1080p (H.264) ve 4K (AV1), bir de ortak kapak |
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

**Araç listeleri.** Hero'nun altındaki "Kullandığın araçlarla çalışır" şeridi, ajan takibi kartı, SSS'deki "Cursor ya da Antigravity kullanıyorum" cevabı ve alt bilgi aynı sayıları kullanır; uygulamalar araç ekledikçe hepsini birlikte güncelle. Sayılar yayımlanmış sürümlerden alındı (Pofuduk 0.1.11, AI Usage 1.4.11):

- **Pofuduk'un izlediği araçlar:** Claude Code ve Codex (`src/main/watch/agents.js`) ile `src/main/watch/others.js`'teki 21 kayıt. Cursor'ın editörü ile komut satırı ajanı, Kimi CLI ile Kimi Code birer ürün sayılır: toplam 21 ürün, Claude Code ve Codex'in yanında 19 araç.
- **AI Usage:** "37 API sağlayıcısı", AI Usage README'sindeki destek tablosunun API anahtarı satırından sayıldı.
- Pofuduk Cursor ve Antigravity'yi yalnızca izler; onlarla sohbet etmez. Metinlerde bu iki tür desteği karıştırma. Neyin gerçek bir hesapla denendiği iki uygulamanın README'sinde yazar ve şeridin altındaki not onları özetler.

## Tanıtım filmi

Hero'daki pencere iki uygulamayı tek filmde anlatır (1:52, Türkçe ve İngilizce) ve Pofi pencerenin üst kenarında oturur. Üstteki "Pofuduk" ve "AI Usage" düğmeleri filmin iki bölümünü oynatır, altlarındaki çizgi nerede olunduğunu gösterir. Film oynarken Pofi yerinde oturur ve konuşmaz. Son karedeki iki kart iki indirme bölümüne götürür: uygulamalar ayrı ayrı indirilir ve bunu düğmelerin üstündeki satır, filmin geçişi ve filmin sonu söyler.

- Tıklanana kadar yalnızca kapak yüklenir (yaklaşık 20 KB); film kendiliğinden başlamaz.
- "4K" düğmesi yalnızca tarayıcı o dosyayı akıcı oynatabileceğini söylerse çıkar (`mediaCapabilities`), telefonda görünmez. 4K dosya açılamazsa ya da görüntü siyah gelirse film 1080p ile kaldığı yerden sürer. Dosya 8 bittir: Linux'ta NVIDIA kartlı Chrome 10 bit AV1'i siyah gösteriyor.
- Bölümün başladığı saniye, son kartların göründüğü saniye ve süre `src/site/page.mjs`'in başındaki `FILM`'dedir; filmin kurgusu değişirse onları da değiştir.
- Filmler bir yıl önbellekte kalır. Adresin sonundaki sürüm (`?v=…`) dosyanın içeriğinden gelir, bu yüzden film değişince `npm run pages` çalıştır.
- Cloudflare en fazla 25 MiB'lık dosya kabul eder ve dosya parçalarını (Range, 206) kendisi göndermez; Safari onsuz video oynatmaz, öteki tarayıcılar da filmde ileri geri gidemez. Bu yüzden `/video/*` istekleri önce Worker'a gider (`run_worker_first`), parçayı o gönderir. `npm run serve` parça göndermez; filmi `npx wrangler dev` ile dene.

## İndirme bağlantıları

`js/site.js` açılışta her iki deponun GitHub'daki son sürümünü (`releases/latest`) sorar ve düğmeleri oradaki dosyalarla doldurur; ziyaretçinin sistemine uyan kart ve hero düğmesi seçilir. Her uygulamanın ayarı `APPS` listesindedir: depo, yedek sürüm etiketi (`tag`), dosya adı kalıpları (`assets`) ve yedek dosya adları (`fallback`). Sorgu cevap vermezse (çevrimdışı, istek sınırı, henüz yayımlanmış sürüm yok) yedek etiketin dosya adlarına bağlanır. Yeni bir sürüm çıkınca bir şey değiştirmek gerekmez; yalnızca dosya adlarının biçimi değişirse `assets` ve `fallback` güncellenir. Sayfada sunucunun yazdığı sürüm numaraları (`src/site/page.mjs`'in başındaki `POF_VERSION` ve `AIU_VERSION`) yalnızca ilk anda görünür.

Her kartın altındaki deneme satırı, o paketin gerçekten nerede denendiğini yazar. Paketler yeniden derlenip başka yerde denendikçe güncelle; denenmemiş bir şeyi denenmiş gibi yazma.

## Yayına alma

Site iki adreste, aynı dosyalarla yayınlanır:

- **https://pofuduk.kshup.com** (asıl adres, Cloudflare Workers): aşağıdaki `npm run deploy` ile.
- **https://ipeq32.github.io/pofuduk-site/** (yedek adres, GitHub Pages): `main` dalına her gönderimde `.github/workflows/pages.yml` `public/` klasörünü olduğu gibi yayınlar.

Yedek adres, DNS'i `pofuduk.kshup.com` adını çözemeyen bilgisayarlar içindir; `github.io` adları her yerde çözülür. Pages'e özel alan adı tanımlanmaz: tanımlanırsa GitHub `github.io` adresini o alan adına yönlendirir ve yedek kalmaz. `main`'e gönderip Cloudflare'e yüklemeyi unutursan iki adres farklı sürüm gösterir.

Asıl adres `src/site/page.mjs`'in başındaki `SITE` değişkenindedir; `og:image`, `og:url`, `canonical` ve `hreflang` bağlantıları ondan kurulur. Sayfanın içindeki bütün bağlantılar görelidir, bu yüzden aynı dosyalar hem `/pofuduk-site/` altında hem bir alan adının kökünde çalışır. İndirme düğmelerinin yedek etiketleri Pofuduk `v0.1.8` ve AI Usage `v1.4.10`'dir.

- **Cloudflare Workers (asıl adres):** `npx wrangler login` ile bir kez giriş yap, sonra `npm run deploy`. Bu komut siteyi derler ve `public` klasörünü `pofuduk-site` adlı Worker'a yükler; `wrangler.jsonc` Worker'ı `pofuduk.kshup.com` alan adına bağlar. Başlıklar `public/_headers` dosyasından gelir.
- **Vercel:** Bu depoyu içe aktar. `vercel.json` derlemeyi kapatır, `public` klasörünü yayınlar ve aynı başlıkları ekler.

Güvenlik kuralları (CSP) sayfanın yalnızca kendi dosyalarını ve GitHub'ın sürüm sorgusunu (`api.github.com`) yüklemesine izin verir. Dışarıdan font, analitik ya da betik yoktur. GitHub Pages başlık gönderemediği için aynı kural sayfanın içinde `<meta http-equiv="Content-Security-Policy">` olarak da durur (yalnızca `frame-ancestors` başlık olarak çalışır).

## İsimsiz kullanım sayımı

Pofuduk (0.1.11'den) ve AI Usage (1.4.11'den), ayarlarındaki düğme açıkken günde bir kez `https://pofuduk.kshup.com/api/ping` adresine şu beş alanı gönderir: `app` (`pofuduk` ya da `ai-usage`), `id` (uygulamanın ilk gönderimde oluşturduğu rastgele UUID), `v` (sürüm), `os` (`linux`, `win32`, `darwin`) ve `arch` (`x64`, `arm64`, `ia32`, `arm`, `other`). İlk gönderim açılıştan beş dakika sonra gider. Kaynak kodundan çalıştırılan kopyalar, `--smoke` ve `--demo`, CI ortamı ve Microsoft Store sürümleri göndermez.

`src/worker/index.js` yalnızca bu beş alanı ve izinli değerleri kabul eder. Her uygulama, kurulum ve UTC günü için `pofuduk-sayim` adlı D1 veritabanında tek satır tutar (`migrations/0001_pings.sql`). IP adresi, User-Agent ya da ülke veritabanına yazılmaz. Bir yıldan eski satırları her gece 03.17'de (UTC) bir zamanlanmış görev siler (`wrangler.jsonc`: `triggers.crons`). Aynı adresten dakikada en fazla 20 istek kabul edilir, fazlası 429 alır (`ratelimits`); bu sayaç Cloudflare'in belleğinde bir dakika durur, veritabanına yazılmaz. Sitenin dosyaları Worker'dan önce sunulur; Worker'a yalnızca `/api/ping`, film (`/video/*`) ve dosyası olmayan adresler ulaşır, sonuncular her zamanki 404'ü alır. Sayım yalnızca asıl adreste çalışır; GitHub Pages ve Vercel yalnızca dosyaları sunar.

```sh
npm run sayim            # son bir yılda sayılan kurulumlar; bugün, son 7 ve 30 günde kullanan; sürüm ve sistem dağılımı; son 14 gün
npm run sayim -- --local # `wrangler dev`in bu bilgisayarda tuttuğu kopya
```

Veritabanı bir kez kurulur: `npx wrangler d1 create pofuduk-sayim`, çıkan `database_id` `wrangler.jsonc`'a yazılır, sonra `npx wrangler d1 migrations apply pofuduk-sayim --remote`. Yerelde denemek için `npx wrangler d1 migrations apply pofuduk-sayim --local` ve `npx wrangler dev --test-scheduled` (silme görevi `/__scheduled` adresiyle çalıştırılır); uygulamalar `POFUDUK_PING_URL` ve `AI_USAGE_PING_URL` ile yerel Worker'a yönlendirilir.

"Hata bildir" ve "Fikir öner" düğmeleri iki uygulamanın depolarındaki GitHub formlarına açılır (`.github/ISSUE_TEMPLATE/hata.yml`, `oneri.yml`).

## Yıldız ricası

Sayfa ziyaretçiden iki depoya da (Pofuduk ve AI Usage) GitHub'da yıldız vermesini rica eder. Asıl yeri indirme bölümünden sonraki gece gökyüzü bölümüdür (`#yildiz`, İngilizcede `#star`): iki proje için iki kart ve büyük altın düğmeler. Menüdeki altın "Yıldız ver" düğmesi oraya götürür. Ayrıca hero'daki indirme düğmelerinin altında iki proje için iki altın düğme, pandanın altında bir düğme, "Kodu incele, yıldız ver" kartı ve alt bilgide bağlantılar var. Her bağlantı `data-star="sahip/depo"` taşır ve depoyu yeni sekmede açar; yıldız orada, ziyaretçinin GitHub hesabıyla verilir. Yıldız sayısı gösterilmez ve GitHub'a fazladan istek atılmaz.

- **Görünüm:** altın rengi düğmelerden yalnızca yıldız düğmelerindedir (AI Usage'ın halkası ve filmdeki bölüm çizgisi de sarıdır). Üzerlerinden bir parıltı geçer, yıldız simgesi döner; menüdeki ve pandanın altındaki düğmenin çevresinden altın bir halka yayılır, köşelerde kıvılcımlar çakar. Gece bölümündeki düğmeler halka yerine ışıltıyla nefes alır.
- **Tıklama:** düz bir tıklamada düğmeden altın yıldızlar patlar, düğme sıçrar ve GitHub yaklaşık 0,4 saniye sonra yeni sekmede açılır (pencere engellenirse aynı sekmede). Ziyaretçi sayfaya dönünce ekrandan yıldız yağar, Pofi dans edip teşekkür eder ve diğer proje hâlâ bekliyorsa onu ister; ziyaretçi yıldız bölümünde değilse sağ altta da onun için küçük bir kart çıkar (bölümde kartlar zaten bunu söylüyor). Ctrl ya da orta tıkla açılan bağlantıya karışılmaz.
- **Durum:** açılan projeler bu tarayıcıda `pofuduk-stars` anahtarında tutulur (ilk sürümün `pofuduk-star` bayrağı Pofuduk sayılır). Açılan projenin kartı ve düğmesi "Teşekkürler 💛" der ve dinlenir; bölümün altında "Bir tane kaldı: …" yazar. Pandanın altındaki düğme hep bekleyen projeyi gösterir. İkisi de açılınca kimse bir daha istemez.
- **Pofi kendisi ister:** sayfa açıldıktan yaklaşık 18 saniye sonra (film oynuyorsa bitince ya da durunca) "Bir yıldız?" tabelasını kaldırır (tabela İngilizce sayfada da Türkçe, uygulamanın tabelası gibi), balonda bekleyen projeyi ister ve alttaki düğme zıplar. Her ziyarette bir kez. Hareket azaltılmışsa ya da `?debug` açıksa gösteri olmadığı için istemez; bağlantılar yine görünür.
- **İndirmeden sonra:** bir dosya indirilince sağ altta, indirilen uygulamanın adıyla küçük bir kart çıkar (o proje zaten açıldıysa çıkmaz). "Şimdi değil" ya da × bu tarayıcıda iki hafta hem kartları hem Pofi'nin ricasını susturur (`pofuduk-star-later`).
- **Hareket azaltılmışsa** düğmeler altın ama durağandır; patlama ve yağmur olmaz, bağlantı doğrudan açılır.

Tıklamanın yıldız verildiği anlamına gelmediğini unutma: sayfa yalnızca bağlantının açıldığını bilir. Metinler bu yüzden "yıldız verdin" demez, teşekkür eder.
