# Tanıtım filmleri

Üç kurgu var ve her kare koddan çizilir; metin, süre ya da görüntü değişince film yeniden üretilir.

- `birlikte` (1:52): sitedeki film. Önce `pofuduk`, sonra tepsideki halkaya yaklaşıp `aiusage`, en sonda iki ayrı indirme kartı. `--dil en` ile İngilizce çizilir; Pofuduk'un arayüzü orada da Türkçedir ve film bunu söyler.
- `pofuduk` (60 sn) ve `aiusage` (54 sn): aynı bölümler tek başına, kendi kapanışlarıyla.
- `afis`: sitedeki filmin kapağı

Dosyalar:

- `film/birlikte.js`, `film/pofuduk.js`, `film/aiusage.js`: kurgu (yazılar, saniyeler, hareketler); metinler `L('Türkçe', 'English')`
- `film/motor.js`, `film/masaustu.js`, `film/film.css`: kurgu motoru, masaüstü, görünüm
- `film/ses.html`: müzik ve sesler (kodla üretilir; pandanın sesleri uygulamanın kendi `sounds.js` dosyasından)
- `server.mjs`: yandaki `../../pofuduk` deposunun gerçek arayüzünü sunar (yalnızca okur, uygulamayı açmaz)
- `qt/cek.py`: AI Usage'ın gerçek panelini ve penceresini örnek veriyle kare kare çeker → `kareler/`

```sh
npm install                                   # playwright-core; Chrome yolu CHROME ile verilebilir
for t in panel pencere; do SADECE=$t YAVAS=40 python3 qt/cek.py kareler $([ $t = panel ] && echo 4 || echo 3); done
for t in panel pencere; do SADECE=$t-in YAVAS=1 python3 qt/cek.py kareler $([ $t = panel ] && echo 4 || echo 3); done
node server.mjs 8650                          # önizleme: http://127.0.0.1:8650/film.html?film=pofuduk&oynat
node cek.mjs pofuduk --kare 3,12,30 --out /var/tmp/kare        # tek kareler
node cek.mjs pofuduk --dsf 2 --out /var/tmp/pofuduk.mkv        # 4K ana kopya
python3 denetim.py /var/tmp/pofuduk.mkv        # eksik çizilmiş parça var mı
node ses.mjs pofuduk ses/pofuduk.wav
./bitir.sh pofuduk /var/tmp/pofuduk.mkv 3.2                    # cikti/: 1080p, 4K, kapak (yalnızca izlenecek dosyalar)
```

Sitedeki film:

```sh
for t in panel pencere panel-in pencere-in; do DIL=en SADECE=$t YAVAS=$(case $t in *-in) echo 1;; *) echo 40;; esac) python3 qt/cek.py kareler/en $(case $t in panel*) echo 4;; *) echo 3;; esac); done   # İngilizce arayüz
node ses.mjs birlikte ses/birlikte.wav; node ses.mjs birlikte ses/birlikte-en.wav en
node cek.mjs birlikte --dsf 2 --out /var/tmp/tr.mkv; node cek.mjs birlikte --dil en --dsf 2 --out /var/tmp/en.mkv
./site.sh tr /var/tmp/tr.mkv; ./site.sh en /var/tmp/en.mkv      # ../public/video/: 1080p (H.264) ve 4K (AV1), her biri 25 MiB'ın altında
node cek.mjs afis --kare 0 --out /var/tmp/kapak && ffmpeg -y -i /var/tmp/kapak/000.00.png -vf scale=1600:900:flags=lanczos -quality 86 ../public/video/kapak.webp
(cd .. && npm run pages)                       # adreslerdeki sürüm değişsin
```

İkinci filmin kurgu adı `aiusage`, çıktı adı `ai-usage`. `qt/cek.py` makine boştayken çalışmalı; "en geç kare" 16 ms'yi geçerse yeniden çek.
