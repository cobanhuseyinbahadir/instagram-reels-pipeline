# Hemdem Motoru

Görsel planı kodla çizip dikey MP4'e çeviren motor. Her kare kodla çizilir; bilgisayardaki Chrome (ya da Edge) kareleri görüntüye çevirir, ffmpeg videoya toplar. İki stil var:

- **Hemdem Minyatür** (`minyatur.js`, 15 Kasım 2026'dan itibaren **geçerli stil**): tek bir minyatür resmi, tezhip bordürü, ışıkla parlayan altın varak, sabit parşömen altyazı. İlham: Lemo-Opuscar "Gilded Illumination" (MIT) ve Osmanlı minyatür / tezhip geleneği.
- **Hemdem Eskiz** (`eskiz.js`, eski): tonlu kâğıda titrek mürekkep, suluboya, el yazısı. İlham: Lemo-Opuscar "Urban Sketch · Pen & Wash" (MIT). Yalnızca eski videolar için.

İki motor da Hemdem için sıfırdan yazıldı, Opuscar kodu içermez. Referanslar: `../tasarim/REFERANSLAR.md`.

## Minyatür

Film dosyasında `style: 'minyatur'` yazınca motor kâğıt çizmez; film resmin tamamını çizer, motor her karenin üstüne sabit parşömen altyazıyı (`M.drawSubs`) ve tezhip bordürünü (`M.border`) ekler.

```js
window.FILM = {
  style: 'minyatur',
  duration: 42, fps: 30, seed: 11,
  subs: [{ a: 0.4, b: 2.4, text: 'Kahveni içtin.' } /* ... */],
  timeMap: null,
  render(g, t, M) {            // dünya koordinatı: 1080×1920 resim
    const cam = M.track([[0, [672, 1150, 2.3]], [5.6, [540, 960, 1]]], t);
    M.camera(g, { x: cam[0], y: cam[1], zoom: cam[2] });
    M.sky(g, 72, 72, 936, 900);
    // ... resmin tamamı
  },
  overlay(g, t, M) {           // ekran koordinatı: kartuş vb.
    M.cartouche(g, ['Bir fincan kahvenin', { text: 'kırk yıl hatırı vardır.', italic: true }], M.clamp((t - 5) / 1.2));
  },
};
```

Başlıca araçlar (`minyatur.js`):

| Araç | Ne yapar |
|---|---|
| `M.shape(g, yol, renk, koyuBant)` | Minyatür kalıbı: düz renk + içte koyu bant + mürekkep kontur |
| `M.hiLine`, `M.triad`, `M.pearls` | Üstübeç çizgi, üçlü nokta, inci dizisi |
| `M.gold(g, yol, lit)` | Altın varak; `lit = {x, y, r, k}` ışığın yeri ve gücü (`k` 0 sönük, 1 parlak) |
| `M.lantern`, `M.glow`, `M.rings`, `M.flash` | Kandil, ışık halesi, altından yayılan halkalar, parıltı |
| `M.seated`, `M.standing`, `M.head` | Oturan (bağdaş) ve ayakta figür (`dir`, `scale`, `hand`, `lean`, `step`, `cap`, `hair`, `beard`, `scarf`, `longHair`) |
| `M.sky`, `M.stars`, `M.cloud`, `M.rock`, `M.ground` | Lacivert gök, sönük altın yıldızlar, çin bulutu, süngerimsi kaya, eğik zemin |
| `M.cypress`, `M.crown`, `M.tulip`, `M.arch`, `M.cup`, `M.chain` | Servi, yaprak kümesi, lale, sivri kemer, fincan, zincir |
| `M.camera`, `M.track`, `M.prog`, `M.pop` | Resmin içinde kamera; anahtar karelerden değer; yumuşak ilerleme; yaylanarak beliriş |
| `M.cartouche` | Üst kartuş (Sav, kelime), kalemle açılır |
| `M.C`, `M.PAT` | Pigment paleti; desenler (altın varak, granüllü lacivert, adaçayı, parşömen) |

Örnek kurgu: **`ornekler/minyatur-sahneli.js`** (5 çekim, 4 geçiş; yeni filmler bu yapıyla yazılır). `ornekler/minyatur-kahvehane.js` yalnızca çizim araçlarının örneğidir (tek resim; kurgu örneği değil).

## Hazır parçalar (16 Kasım 2026, Z1 ve K1'de çizildi; 17 Kasım: K4 ve Z7)

`M.parcalar(g)` Z1'de çizilen ve denetlenen parçaları hazır verir. Mevcut API'ye dokunmaz; film dosyasında `const P = M.parcalar(g);` ile alınır, parçalar her karede yeniden çağrılır. **Önce buradan bak, aynı nesneyi yeniden çizme** (yeni nesne yine tek başına büyük çizilip denetlenir).

| Parça | Çağrı | Not |
|---|---|---|
| `P.defter(sx, cy, s, o)` | sırt x, orta y, ölçek; `o`: `ac` 0 kapalı..1 açık, `lit`, `satir` 0..1, `cevir` 0..n (dönen sayfa), `yat` | Kapalıyken `[sx, sx+90s] × 120s` |
| `P.sandik(x0, yOn, w, h, d, a, o)` | ön yüz `x0..x0+w × yOn..yOn+h`, ağız derinliği `d`, kapak `a` 0..1 | `o.ic()` ağız içi (kırpılı), `o.icUst()` taşan |
| `P.mendil(cx, cy, r, o)` | eşkenar dörtgen mendil | `o`: `ry`, `kanat` 0..1, `iz: [w,h]`, `ic()` |
| `P.telefon(cx, cy, s, o)` | orta nokta | `o`: `ekran` 0..1, `ters` 0..1, `rot`, `yat` |
| `P.nazarlik(x, y, r, sw)` | çengel noktası; `sw` sallanma açısı | tek nazarlık |
| `P.bebek(o)` | `o`: `x, y, dir, scale, step, bob, sway, oturur, kol` | ~1 yaş, ayak hizası (0,0) |
| `P.oturan(o)` | oturan figür, kalın konik kol | `o`: `x, y, dir, scale, lean, bob, hand: [hx,hy], coat, coatD, sash, scarf/hair…` |
| `P.kol(sx, sy, hx, hy, coat, coatD, w, w1)`, `P.kolCiz`, `P.kolUst(o)` | yerel koordinatta kol; el nesnenin üstünde kalsın diye kol yeniden çizilir | |
| `P.el`, `P.kalem(x, y, a, L)`, `P.lale(x, y, s)`, `P.kilim(x0, y0, x1, y1)` | küçük parçalar | |
| `P.yerel(o, wx, wy)`, `P.dunya(o, lx, ly)`, `P.figT`, `P.ek`, `P.lerp` | figür koordinat yardımcıları | |
| `P.BABA`, `P.TORUN`, `P.KURSUN` | Z1'in figür renkleri ve kurşun rengi | |
| `P.bardak(x, yTaban, o)` | ince belli çay bardağı (K1) | `o`: `s`, `f` dolum 0..1, `kenar` `'altin'`/`'firuze'`, `lit`, `catlak` açı (π/2 tam önde), `catlakAltin` 0..1, `rot` |
| `P.tabak(x, y, s)`, `P.caydanlik(x, yTaban, s)` | çay tabağı; iki katlı çaydanlığın bakır alt gövdesi (K1) | |
| `P.demlik(o)`, `P.demlikKulp(x, y, s)`, `P.akis(x0, y0, x1, y1, bas, son, s)` | porselen lale nakışlı demlik (K1); `o`: `x, y` ya da `el: [x,y]` + `a` açı, emzik ucunu döndürür; `akis` emzikten akan çay | |
| `P.buhar(x, y, t, o)` | iki ince buhar ipliği (K1); `o`: `h, a, kal` | Birleşen buhar motorda yok (içerik sahibinin kararı); K1'in `film.js`'inde durur |
| `P.ocak(x0, x1, yTezgah, o)` | iki gözlü ocak (K4); `o`: `beyaz` (eski ev), `alev` alevin x'i, `t` titreşim | Tezgâh üstü `yTezgah-38` |
| `P.tava(cx, yTaban, o)` | tava (K4); `o`: `renk`, `renkD` (ör. `C.COPPER` bakır), `sap` -1 sol / 1 sağ, `sapL`, `rot`, `icRenk`, `icerik: [[x, y, tur, a]]` (ağız merkezine göre) | Varsayılan demir (`P.IRON`) |
| `P.parca(x, y, tur, a)` | doğranmış parça (K4): `'sogan'`, `'domates'`, `'biber'` | |
| `P.tahta(x0, x1, yTezgah)` | kesme tahtası (K4) | Üst yüz `yTezgah-20` |
| `P.yarimSogan(cx, cy, r, o)`, `P.butunSogan(cx, cy, r)` | soğan (K4); yarımın kesik yüzü dönük, halkalar altın varak; `o.isik` 0..1 ışık içten dışa, `o.k` | |
| `P.bicak(x, y, a, s)`, `P.kasik(hx, hy, bx, by)` | bıçak ((x,y) sapın ucu, `a` yön) ve tahta kaşık (el → kaşık ağzı) (K4) | |
| `P.radyo(cx, cy, o)` | eski masa radyosu (K4); `o`: `renk`, `renkD`, `dugme` açı, `ibre` -1..1 | |
| `P.pencere(x0, y0, x1, y1, ic)` | beyaz pervazlı iki kanatlı pencere (K4); `ic()` camın içini çizer (kırpılı) | Geçişte çerçeve olarak da kullanılır |
| `P.nis(cx, top, bot, w, o)` | sivri kemerli niş (K4); `o`: `dol` 0..1 altın zemin, `ic()` içindeki küçük minyatür, `k` | |
| `P.kase(x, y, a)` | firuze kâse, eğik (K4) | |
| `P.vapur(x, ySu, o)`, `P.mini(x, y, coat, o)` | çift katlı İstanbul vapuru (K4); `o`: `s` ölçek, `kafalar` 0..1 güvertede üç baş. `mini`: uzaktan baş-omuz (`scarf`, `hair`) | `(x, ySu)` su hizasının ortası |
| `P.duman(x, y, t, kal)`, `P.deniz(x0, x1, y0, y1, t)` | baca dumanı (`kal` 0..1 kalınlaşıp yayılır) ve dalgalı deniz bandı (K4) | |
| `P.IRON`, `P.IRON_D`, `P.HAIR` | K4'ün demir ve saç renkleri | |
| `M.head(g, x, y, { gulus, gulusAc })` | belirgin gülüş (Z7): kıvrık gülen göz, köşeleri kalkık açık ağız, yanak allığı. `gulus` 0..1 görünürlük (yüz yavaşça gülüşe döner), `gulusAc` 0..1 ağız açıklığı. Tek başına: `M.gulus(g, x, y, k, ac)` | Varsayılan kapalı. Küçük ölçekte en iyi kapalı göz + kalkık köşeli ağızla okunur |
| `M.standing(g, { kolInce: true })`, `M.kolInce(g, s, h, w, r)` | ince, zarif kol (Z7): iki dirsekli, bileğe doğru incelir, bilekte altın manşet, ince el. `s`/`h` omuz ve el (yerel), `w` omuz genişliği, `r: [renk, koyu]` | Varsayılan kapalı (eski kalın kol çizilir) |

Denetim kareleri: `ornekler/parca-denetimi/` (sınama filmi `ornekler/parca-denetimi-17kasim.js`). K4 ve Z7'nin `film.js`'leri kendi kopyalarıyla (`K.*`, `kolInce`, `gulenYuz`) çalışmaya devam eder; yeni filmler `P.*` / `gulus` / `kolInce` kullanır.

`P.odaArka` ve `P.SAND` (Z1'in sandık odası) Z1'e özgüdür, taşınmadı; `gunluk/2026-11-16/04-video-Z1/film.js` içinde durur. Z1'in `film.js`'i kendi kopyasıyla çalışmaya devam eder (değiştirilmedi).

## Müzik kütüphanesi (16 Kasım 2026)

`motor/muzik/` hazır ud parçalarını ve `KATALOG.md` künyelerini tutar. Yeni müzik üretmeden önce katalogdan duyguya uyan parça seçilir. `birlestir.js` parçayı videonun süresine keser, girişte 1 sn, çıkışta 2 sn solar ve sesin 20 LU altına oturtur; parça videodan **kısaysa** kullanılmaz (yeni üretim).

## Stil seçimi: Minyatür ve Crayon (19 Kasım 2026)

Her video tek bir stille yapılır; seçim film dosyasının `style` alanındadır (`sahne.html` buna göre çizer):

| `style` | Ad | Ne çizer |
|---|---|---|
| `'minyatur'` | **Hemdem Minyatür** | Lacivert zemin, düz pigment, altın varak, kalın kontur; tezhip bordürü ve resim alanı kırpması (`M.PIC`) |
| `'crayon'` | **Hemdem Crayon** (mum boya) | Grenli kâğıt, tarama izli dolgu, kırık çift kontur, sulu boya yıkaması; **bordür ve kırpma yok**, resim 1080×1920'nin tamamı |

Crayon `crayon.js`'te minyatürün üstüne ince bir katmandır: `M.shape`'i `M.crayon` açıkken mum boya gibi çizer, kapalıyken eskisini çağırır; `sahne.html` `style:'crayon'`da karenin başında `CR.begin`, sonunda `CR.end` çalıştırır. Minyatür filmlerin çıktısı değişmez (19 Kasım'da `minyatur-kahvehane` karesi önce/sonra aynı md5).

**Ortak (iki stilde de aynı kod):** `M.cekimler` ve geçiş türleri, `M.camera`/`M.track`/`M.lwK`, `M.c`/`M.k` ses zamanı ve `subs: 'ses'`, parşömen altyazı bandı (`M.drawSubs`, `subY`), `M.cartouche`, `M.instaMaske` (`--maske`), `overlay`, `M.seated`/`M.standing`/`M.head` ve `M.parcalar` (hepsi `M.shape` ile çizdiği için crayon'da otomatik mum boya olur), `M.yuru`/`M.gul`.

**Crayon'da farklı:**
- `render(g, t, M, CR)`: dördüncü argüman `CR`; `setup(M, CR)`. Zemin motorda kâğıttır; film zemini boyamak istiyorsa kendi şekliyle çizer.
- **Sulu boya:** `CR.wash(g, [{ yol, renk, alpha, from, p, r, kenar, evenodd }], direnc)`; yıkama çizilmiş şekillerin üstüne *multiply* biner, bu yüzden şekillerden **sonra**, figürlerden **önce** çağrılır. `direnc(q)` beyaz mum çizgilerini (yıldız, ay) yıkamadan siler; yıkama geldikçe belirirler.
- **Işık:** `CR.isik(g, x, y, r, renk, alpha)` yumuşak sıcak yıkama. Halka, ışın, parıltı çizgisi **yok** (saat/güneş gibi durur). Işık `p` ile yavaş açılır.
- **Yıkama kenarı tuzağı:** Yıkamanın alt/yan kenarı bir nesnenin ortasına denk gelmemeli; yoksa nesne yatay bir şeritle ikiye bölünür (Z11 denemesinde duvar yıkaması kanepeyi kesti). Duvar yıkamasını zemine/halıya kadar uzat, kenarı nesne kenarlarına denk getir.
- **Altın, `M.glow/flash/rings`, `silme` geçişinin lacivert servi bandı** minyatüre özgüdür; crayon'da kullanma. Geçişte `kesme`, `esles`, `cerceve` ya da `silme` + `on: fn` (kendi mum boya ön planın) kullan.
- Tarama ve kâğıt beneği (`CR.setup`) beyaz noktaları hafifletildi (19 Kasım); fazlasını çoğaltma.
- Altyazı parşömeni ve kartuş crayon'da da çizilir (19 Kasım'da `sahne.html`'e eklendi); kartuş ızgara güvenli alanı y 300–470.

Örnek: `ornekler/crayon-deneme.js` (tek çekim, sessiz); kareler `../tasarim/crayon-deneme/` (`kare-son-v2.png` düzeltilmiş hâli). Henüz crayon ile tam film (çekimli, sesli) yapılmadı; ilk deneyim Z11.

## Kesik Kâğıt (v2) — `style: 'kesik-kagit'` (24 Kasım 2026)

Hemdem v2: **sabit terapi odası + sabit kadın danışman + her videoda yeni konuk**; düz, temiz kenarlı kâğıt parçaları (yalnızca çok hafif kesim sapması; oda ve koltuklarda dalga yok), yumuşak gölge, düz sıcak renkler. Kod: `kesik-kagit.js` (`window.KK`, minyatür motorunun `M`'sine yaslanır). Çizim yolu: oda, koltuklar, gövdeler ve kafalar SVG olarak (kâğıt kenarı + gölge filtresiyle) açılışta bir kez büyük çözünürlükte tuvale çevrilir; her karede yalnızca kamera, kafa, göz, ağız ve kol seçimi çizilir. Kâğıt görünümü kareler arasında sabit kalır. Referans çizim: `../tasarim/cutout-deneme/oda-frontal.html`; test kareleri: `../tasarim/kesik-kagit-test/`; örnek film: `ornekler/kesik-kagit/film.js` (V4'ün konuğu Kaan; zamanlar yanındaki **sentetik** `hizalama.json`'dan).

```bash
# motor/ klasöründen
node render.js ornekler/kesik-kagit/film.js --still 2.0 --out kare.png
node render.js <film.js> --scale 0.5 --fps 24 --out onizleme.mp4 --voice ses.wav --music muzik.mp3   # ön izleme (yarım çözünürlük)
node render.js <film.js> --out final.mp4 --voice ses.wav --music muzik.mp3                          # final
```

Süre: yarım çözünürlükte 1 sn video ≈ 3 sn üretim. Açılışta katmanlar çizilir (~3–5 sn); her `render.js` çalıştırması bunu bir kez öder (parça parça üretimde her parça).

### film.js şeması

```js
window.FILM = {
  style: 'kesik-kagit',
  subs: 'ses', kapanis: 2.5, subKapat: false,   // altyazı bandı minyatürle ortak (M.drawSubs, subY 1440)
  konuk: { ... },                                // aşağıdaki parametreler
  plan: 'oto',                                   // ya da elle: [{ t0, t1?, kadraj, yaklas?, giris?, gecis? }, ...]
  el: [{ kim: 'danisman', t0: 14, t1: 17 }],     // isteğe bağlı: elle, bilinçli ve az el jesti (varsayılan: jest yok)
  tepki: [{ kim: 'konuk', t0: 20, t1: 22, agiz: 'gulumse' }, { kim: 'konuk', t0: 30, t1: 30.6, tur: 'ege' }],
  overlay(g, t, M, KK) { KK.kartus(g, ['Satır 1', { text: 'satır 2', italic: true }], M.prog(t, 0.5, 1)); },   // kapak kartuşu (y 300–470)
  // isteğe bağlı: acilis: 'dogrudan' (geniş plan itmesi yok), kapanisGenis: false, planUzunluk: 9, cozunurluk: 4
  // katmanlar her zaman 4 px/birim çözünürlükte rasterlanır (en yakın zoom ve yarım çözünürlük ön izleme keskin kalır)
};
```

**Konuşmacı** her cümle ve kelime kaydından gelir: `hizalama.json`'da `konusmaci: 'danisman' | 'konuk'`. Yoksa sırayla `yonerge.json`'daki cümlenin `konusmaci`'sı (render.js dosyayı `window.YONERGE` olarak verir), sonra `film.konusmaci[]` dizisi. Hiçbiri yoksa motor hata verir. Ses olmadan (yalnızca resim denemesi) `film.cumleler` aynı biçimde elle verilebilir.

### Konuk parametreleri (`konuk: {}`)

| Alan | Değerler | Not |
|---|---|---|
| `ad`, `cinsiyet` | `'erkek'` \| `'kadin'` | kadın varsayılan saçı **uzun açık saç**; başörtüsü yok (MARKA.md kuralı) |
| `ten` | `'acik' 'bugday' 'esmer' 'koyu'` ya da `#hex` | |
| `yuz` | `'yuvarlak'` (varsayılan, eski kafa) `'oval-uzun'` `'kare-cene'` `'ucgen-cene'` `'genis-yanak'` | 26 Kasım: kafa/çene silüeti. Göz, kaş, ağız, kulak, yanak allığı, küpe, kulaklık ve gözlük şekle göre yerleşir (ağız animasyonu ve `basEgim` değişmeden çalışır). Varsayılan çıktısı eskisiyle piksel piksel aynıdır (V4/V13/V15 etkilenmez). Erkek konuklar arasında ayrışmak için kullan: Kaan ve Arda yuvarlak, Emre (V17) `kare-cene` |
| `sac` | `{ stil, renk }`; stil: `kisa` `kisa-dagin` `kisa-kivircik` (kısa kıvırcık erkek saçı, bukleler kafaya yakın, kulak açık) **`kisa-yan-kisa`** (yanlar çok kısa/tıraşlı soluk ton, üstü kısa ve dik blok) **`yandan-ayrik`** (sol ayrık, saç sağa taranmış, perçem şakağa sarkar) **`arkaya-tarali`** (yüksek saç çizgisi, tarak izleri arkaya akar) `kare` `uzun` `kivircik` `topuz` `kel` (yeni stiller 26 Kasım; saç yüz şekline göre oturur) | renk adı (`'koyu-kahve'`, `'siyah'`, `'kestane'`, `'sari'`, `'kizil'`, `'gri'`…) ya da `#hex`. Saç arkası gövdenin gerisinde kalır |
| `ust` | `{ tur, renk, ic, kol }`; tur: `tisort` `kazak` `kapusonlu` `bomber` `gomlek` `bluz` `elbise` **`tulum`**; `kol`: `'uzun'` \| `'kisa'` | `bomber`: fermuar yarı açık, `ic` altındaki tişört rengi, rib yaka ve etek. **`tulum`** (26 Kasım): göğüs önlüğü + cep, iki omuz askısı, sol askıda tek yuvarlak düğme (`dugme`, varsayılan bakır `#B87333`); `renk` tulum rengi, `ic` altındaki tişört (kol rengi de bu; kısa/uzun kollu); bacaklar otomatik tulum renginde **iki ayrı bacak** (etek yok), `alt` yazmana gerek yok |
| `alt` | `{ tur: 'pantolon' \| 'etek', renk, corap, bacak }`, `ayakkabi`, `bacakSallan: true` | **Pantolon = koltukta iki ayrı bacak** (kalça/uyluk, diz kıvrımı, dizden aşağı iki ayrı baldır ve paça, ayakkabılar; arada boşluk) — **erkek konukta varsayılan** (26 Kasım: "erkeklere etek giydiriyorsun"); etek/çan görünümü yalnız `tur: 'etek'`/`elbise` ve kadın pantolonunda (eski davranış korunur; kadın pantolonu için `bacak: 'ayri'` ile açılır, erkekte `bacak: 'eski'` ile kapanır). `kargo` değişmedi. `bacakSallan: true`: sağ baldır ve ayakkabı dizden hafifçe sallanır (±3°) |
| `aksesuar` | `'kulaklik-boyun' 'kulaklik-kulak' 'telefon-diz' 'okul-cantasi-yer' 'gozluk' 'kupe' 'atki'` **`'biyik'`** (ince, ağızın üstünde) **`'sakal-kisa'`** (çene hattı boyunca kısa sakal, ağız çevresi ten) | yüz kılı rengi `kilRenk` (varsayılan saç rengi);  `kulaklik-kulak`: sağ kulakta tek beyaz kablosuz kapsül (kafa katmanında, kafayla döner). `okul-cantasi-yer`: koltuğun sol dibinde yerde kömür siyahı okul sırt çantası (el çantası `canta` ayrı, değişmedi). Kapüşonlu üstte iplikler artık boyun bandıyla "M" oluşturmaz (halka kapüşon + ayrı sarkan iplikler); kapüşon omuzlara düşmüş görünür. Notlar: | `gozlukTur: 'kare'`, `atkiRenk` |
| `poz` | `'rahat'` (eller dizde) \| `'one-egik'` (öne eğik, dirsekler dizde, iki elle tutulan telefon) \| `'cokuk'` \| **`'cepte'`** (çökük gövde; kollar gövdeye yakın iner, uçları ön ceple örtülür, **el çizilmez**; kapüşonlu/sweatshirt için) | |
| `kas`, `agiz` | `'duz' \| 'kaygili'`; dinlenme ağzı `'duz' 'dusuk' 'gulumse'` | |

#### Çeşitlilik seçenekleri (28 Kasım 2026; hepsi isteğe bağlı, eski konuk blokları değişmeden aynı çizilir)

| Alan | Değerler | Not |
|---|---|---|
| `sac.stil` | **`'geri-dalgali'`** | orta uzun, dalgalı, geriye taranmış: yanlarda ve ensede kulak hizasına inen dalgalı kütle + tepede dalga hacmi (erkek/kadın) |
| `sac.beyaz` | `'sakak'` \| `'yaygin'`; `sac.beyazRenk` (varsayılan `#ECE9E2`) | `sakak`: iki şakakta ince beyaz yaprak (36–50 yaş); `yaygin`: şakak + tepede dağınık beyaz teller (tuz-biber, 55+). Yalnız saçın içinde kalır; `kel`de etkisiz |
| `yasCizgi` | `'hafif'` (~36–45) \| `'orta'` (~46–58) \| `'belirgin'` (~60–70) ya da 1–3 | hafif: göz kenarı + ağız kenarı izi; orta: + alın 2 çizgi, göz altı, burun-ağız çizgisi; belirgin: + alın 3 çizgi, derin burun-ağız ve ağız köşesi. Alın çizgisi saçın altında kalır (kel/yüksek alında tam görünür) |
| `burun` | `'kucuk'` `'orta'` `'iri'` `'kemerli'` `'sivri'` (varsayılan: burun çizilmez) | küçük gölge biçimleri; bıyıkla birlikte bıyık önde |
| `kas` | `'kalin'` `'ince-kavis'` `'yay'` `'dusuk-dis'` (+ eski `'duz'` `'kaygili'`); `kasRenk` | yaşlıda `kasRenk: '#6A6A68'` gri kaş |
| `aksesuar` | **`'sakal-dolgun'`** (çene altına uzanan, ağız çevresi ten) **`'keci'`** (çene sakalı) **`'biyik-kalin'`** (dolgun, uçları sarkık) + eski `'biyik'` `'sakal-kisa'` | renk `kilRenk`; beyaz/gri sakal için `kilRenk: '#CFCDC6'` |
| `gozlukTur` | `'yarim'` (yarım çerçeve) `'oval'` `'ince'` `'kalin-kare'` + eski `'yuvarlak'` `'kare'`; `gozlukRenk` | `aksesuar` içinde `'gozluk'` gerekir |
| `alt.kesim` | **`'duz'` `'dar'` `'bol'` `'klasik'`** | **YENİ PANTOLON** (aşağıya bak). Verilmezse eski pantolon çizilir |

**Yeni pantolon (`alt: { tur: 'pantolon', renk, kesim }`):** düz renkli kâğıt katmanları; her parça kendi gölgesini taşır. Uyluk hafif daralır, diz kapağı yuvarlak, üstünde iki-üç kıvrım kaması ve altında **diz katı hilali**; baldır dışa hafif açık; ayakkabıda burun kapağı, koyu taban, bağ izi. `duz`: ütü çizgili düz paça + kısa paça bandı; `klasik`: düz + bir paça katı (diz altı); `dar`: ince baldır, paçasız (`corapAlt` ile bilek çorabı görünür); `bol`: geniş baldır, iki paça katı, diz altında ekstra kıvrım. `kesim` verilince kadında da pantolon iki ayrı bacak olur (`bacak: 'eski'` ile eski çan görünüm); etek/elbise etkilenmez. `ayakkabi`, `corapAlt`, `bacakSallan` aynen çalışır. **Varsayılan DEĞİŞMEDİ:** `kesim` yazılmayan konuk (V4–V27) eski pantolonla çizilir; eski videoların yeniden üretimi bozulmaz. Yeni konuklarda `kesim` yazmak önerilir.

Örnek (Selim, 36, muhasebeci):
```js
konuk: {
  ad: 'Selim', cinsiyet: 'erkek', ten: 'bugday', yuz: 'oval-uzun',
  sac: { stil: 'geri-dalgali', renk: '#9A6B3F', beyaz: 'sakak' }, yasCizgi: 'hafif', burun: 'orta', kas: 'yay',
  ust: { tur: 'kazak', renk: '#A9502F', kol: 'uzun' }, alt: { tur: 'pantolon', renk: '#3E4147', kesim: 'duz' }, ayakkabi: '#2A2523',
  poz: 'rahat', agiz: 'duz', basEgim: 4,
}
```
Deneme kareleri: `tasarim/cutout-deneme/konuk-cesitlilik/` (Selim, yaşlı Nuri: `yaygin` + `belirgin` + `sakal-dolgun` + `yarim` gözlük + `bol`; Kerem: `kel` + `keci` + `biyik-kalin` + `dar`; Hale: kadın `klasik` pantolon).


Renk adları `kesik-kagit.js` başındaki `COL` tablosundadır; ekleme oraya yapılır. Yeni giysi türü ya da saç stili gerekirse `konukGovde` / `sacArka` / `sacOn` içine eklenir. Danışman sabittir (parametresi yok): küçük topuz, yuvarlak gözlük, krem hırka, teal bluz, lacivert etek, not defteri, terracotta koltuk. Konuk her videoda koltukta **oturarak başlar**; giriş sahnesi yoktur. Koltuklar aynı boy ve genişliktedir.

### Kadraj ve kamera kuralları

- **Kadrajlar:** `'genis'` (bütün oda), `'danisman'` (kutu 597,838 360×640; danışman kadrajın **sağında**), `'konuk'` (kutu 133,864 360×640; konuk **solunda**). Soneklerle: `'konuk-yakin'` (kutu ×0,82, yüz aynı yerde kalır), `'danisman-genis'` (×1,25); **`'danisman-konuk-arka'`** (ara kadraj, kutu 200,560 700×1244: danışman sağda yakın-orta planda, konuk solda kenarda, yüzü okunur; konuk `tepki` ile `agiz: 'uzgun'` verilir, `gecis: 'zoom-out'` ile girilir, `'danisman'` + `'zoom-in'` ile çıkılır). Konuşana kesilir; tek karakterli yüz zoom'u budur.
- **Her planda yavaş yaklaşma:** `yaklas` (varsayılan 0,07; geniş planda 0,04) plan boyunca kutunun küçülme oranı.
- **Geçiş:** `gecis: 'kesme'` (sert), `'zoom-kesme'` (varsayılan: ilk 0,22 sn'de %7 geniş başlayıp oturur) ya da **`'zoom-out'` / `'zoom-in'`** (akıcı kamera: önceki planın son kadrajından bu planın kadrajına yavaş ease ile akar; `gecisSure` varsayılan 1,5 sn, kapanışta 2,5–3 sn; genişlik/yükseklik geometrik, algısal olarak düzgün zoom). `zoom-out`: genişe aç (kapanış, nadir nefes); `zoom-in`: tekrar konuşana yaklaş. Örnek: `{ t0: 70.5, kadraj: 'genis', gecis: 'zoom-out', gecisSure: 2.8, yaklas: .03 }`.
- **`giris: [a, b]`:** geniş plandan o kadraja yumuşak itme (otomatik planda ilk planda `[0.3, 1.2]`: geniş açılış, sonra konuğa).
- **Otomatik plan (`plan: 'oto'`):** cümlelerin konuşmacısından türer. Konuşmacı değişince cümleden 0,12 sn önce kesilir; aynı konuşmacının uzun bloğu (>9 sn) cümle sınırında bölünür ve kadraj normal/yakın dönerek zoom-kesme yapar; son cümleden 0,35 sn sonra geniş plana kapanış kesmesi. Elle `plan` verilirse `t1` yazılmayan planın sonu bir sonrakinin başıdır.
- **Ağız:** ayrı parça (kapalı / yarı / açık), `hizalama.json`'daki kelime aralıklarına göre oynar (kelime dışında kapalı). Konuşan kafa kelimede hafif sallanır; **konuşmayan** karakter göz kırpar (dinlerken daha sık) ve karşı cümle bitince küçük bir baş eğme yapar. Elle tepki için `tepki`. **Boşta yüz düzdür:** danışman konuştuktan sonra gülümsemeye dönmez (`danismanAgiz` varsayılan `'duz'`); konuk dinlenme ağzı `konuk.agiz` (varsayılan `'dusuk'`). Gülümseme yalnızca bilinçli ve seyrek: `tepki: [{ kim, t0, t1, agiz: 'gulumse' }]`; dinleyen konuk için `agiz: 'uzgun'` (derin düşük ağız + hafif eğilme) da verilebilir.
- **El jesti:** otomatik jest YOKTUR (25 Kasım: danışman gereksiz el kaldırıp indiriyordu). Jest yalnızca `el: [{ kim: 'danisman', t0, t1 }]` ile, anahtar cümlede ve az verilir; kalkış/iniş .35 sn'lik yumuşak solmadır. Konukta jest (el göğüste) de yalnızca `el: [{ kim: 'konuk', ... }]` ile.
- **Kartuş:** `KK.kartus(g, satırlar, p)` kapakta kartuşu y 300–470'e koyar. Zoom planlarında yüz de bu bantta durabilir; kapak karesi için geniş plan kullan ya da kartuş zamanını geniş plana denk getir.

### Hayal bulutu (`kesik-kagit-hayal.js`, 24 Kasım 2026)

```js
hayal: [{ t0: 31.95, t1: 35.7, kim: 'danisman', sahne: 'tatil' }, { t0: 35.7, t1: 37.2, kim: 'danisman', sahne: 'tartisma' }, ...]
```
Konuşanın yanında açılan kesik kâğıt bulut balonu (kabarcıklı kuyruk konuşanın yüzüne uzanır; `t0`'da büyüyerek açılır, `t1`'de solar) ve içinde mini sahne. `kim` hayali kuran/anlatan karakter; bulut kadrajın **boş tarafında** durur (danışmanda yüzün solu-üstü, konukta sağ-üst; geniş planda iki karakterin arası-üstü, plan geçişinde yumuşak taşınır) ve yüzü kapatmaz. Bitişik girdiler (aralık < 0,3 sn, aynı `kim`) tek bulutta sahne değişimidir; `t0`'ı cümledeki ilgili kelimenin `hizalama.json` zamanına koy. Danışmanda bulut en geniş `'danisman-genis'`te, en küçük `'danisman-yakin'`te görünür; hayal anlarında `'danisman'`/`'danisman-genis'` kullan. **Hayalin hayal olduğu belli olsun diye ortak hayal paleti (`KK.HP`):** bulut içi soluk pastel (krem-lavanta zemin `#ECE6F6`, pastel mavi/gül/nane/tereyağı/lila, en koyu ton tozlu mor `#7E7699`; siyah ve koyu kahve yok), üstüne lavanta buğu ve kenarda vinyet; bulut kenarı yumuşak beyazımsı, parıltı halesi ve küçük yıldız noktaları vardır. Oda paleti (hardal, terracotta, koyu mavi) bulut içine girmez; yeni sahne yazarken yalnız `HP` renklerini kullan. Sahneler (yerel kutu ±50×±40 birim, `(g, e, t)`): `tatil` (plaj, palmiye, güneş, bavul), `tartisma` (iki konuşma balonu, yüzsüz iki siluet), `terfi` (masa, evrak, yıldız, tebrik kutusu), `pazartesi` (yorgun figür, kahve, saat 8:00), `yeniev` (ev, sallanan anahtar), `taksit` (takvim, fatura, düşen paralar), `telefon` (ekranda yüzük/yıldız/ev/kalp kartları kayar), `siralar`, `yollar`, `cay`, `dertler`, `yanyana`, `yemek`, `yuzler`, `arkakoltuk` (25 Kasım; V4/V13/V14 için), **`vida`** (26 Kasım, V17: gri bisiklet zincir dişlisinin yakını, üç cıvatadan biri gevşek ve kalkık (beyaz rondelalı, lila, soketi yavaş döner), yanında yatan L alyan anahtarı; şeftali zemin, yazı yok), **`mesaj`** (27 Kasım, V26: tek balonlu telefon, balonda "tamam", altında üç nokta sırayla yanar; `mesajSessiz` aynısı noktasız), **`gece`** (27 Kasım, V26: yuvarlak pencerede hilal ay yukarı kayar, 3 krem yıldız teker teker solar), **`raflar`** (26 Kasım, V17: arka depo rafı; üst rafta beş sıralı kutu, orta rafta zincir dişlisi + iç lastik halkası + iki kutu, alt raf boş ve tozlu, havada süzülen toz; yazı ve simge yok). Yeni sahne `KK.hayalSahneler`'e eklenir. Figür çizilirse el kuralı: sahnelerde **el çizilmez**; kollar gizli, yüzler sade.

### El kuralı (MARKA.md 8)

Açık elde **5 parmak** (dört parmak + başparmak, yuvarlak uçlu, ince çizgili: `hand5`); kapalı, tutan ya da kenetli elde dört parmak çizgisi, **başparmak çizilmez** (`fist5`); düz daire el yok. Yeni poz eklerken yalnız bu iki parçayı kullan.

### Bilinen sınırlar

- Danışman ve konuk kolları sabit parçalar (dinlenme / jest); iki arası geçiş .35 sn'lik yumuşak solmadır.
- Konuğun ayakta ya da giriş animasyonu yok (karar gereği). Çocuk/yaşlı konuk için ayrı gövde ölçüsü yok; yetişkin gövdesi, saç/giysi ile ayrışır.
- Gerçek v2 sesi (Mia + konuk sesi) ile henüz denenmedi; örnek test sentetik zamanlarla yapıldı.

## Hemdem Işık — `style: 'isik'` (1 Aralık 2026, geçerli v2 stili)

İçerik sahibi Kesik Kâğıt'ın tutmadığını (yakın plan tek yüz, hep aynı koltuk, tek düze kapaklar) görüp yeni dili seçti. İlham: büyük bir Türkçe reels sayfasının en çok izlenen videoları incelendi (ilkeler alındı, çizimleri kopyalanmadı). İlkeler:

- **Oda yalnızca çerçeve** (açılış, kapanış). Videonun çoğu, konuğun anlattığı duyguyu gösteren **görsel benzetme sahnelerinde** geçer; her sahne ayrı bir dünya, kapaklar birbirine benzemez.
- **Duyguyu yüz değil benzetme taşır:** figürler küçük ve sade (kapalı huzurlu göz, küçük gülümseme), ışık ve nesne anlatır (sırtların değdiği yerden doğan ışık, birleşen buhar).
- **Işıkla anlatılan tek görsel fikir** (`IS.glow`, `IS.koni`, `IS.gunIsigi`, `IS.dark`), gravür gibi ince tarama (`IS.sh`), kum dokusu (motor her karede ekler).
- **Vakit serbest, gece zorunlu değil:** `IS.VAKIT` (`gece`, `sabah`, `gunduz`, `aksam`: gök, duvar, yer, ışık rengi, önerilen karanlık), `IS.gok`, `IS.pencere(..., { vakit, cisim, bulut })`, `IS.gunes`, `IS.bulut`. Vakit sahnenin duygusuna göre seçilir, video içinde değişebilir. Gündüz örneği: `ornekler/isik-gunduz.js` (sabah mutfağı).
- **Örnekler kalıp değildir:** deneme filmlerindeki motifler (gece penceresi, sırt sırta ışık, çay buharı) ilkeyi gösterir; her video görüntüsünü kendi konusundan çıkarır, aynı motif art arda tekrar edilmez.
- **3–5 sn'de bir yeni görüntü**, çekim içinde kamera yavaşça yaklaşır, kesmede kısa karartma (`IS.cekimler`).
- **Büyük beyaz altyazı** (Nunito 800, 54 px, en çok 2 satır × 680 px, y 1330), parşömen yok. Kapak sorusu serif (`IS.kapak`, y 330–430).

Kod: `isik.js` (`window.IS`), minyatür motorunun `M`'sine yaslanır (`M.c`, `M.k`, `subs: 'ses'`, `hizalama.json` aynen çalışır). Örnek: `ornekler/isik-deneme.js` (12 sn, sessiz, 3 çekim). İlk el yapımı deneme: `../tasarim/yeni-gorsel-deneme/`.

```js
window.FILM = {
  style: 'isik', subs: 'ses', kapanis: 2.5, seed: 3,
  render(g, t, M, IS) {
    IS.cekimler(g, t, [
      { a: 0,          b: M.c(3).bas, ciz: (g, u) => { /* oda: IS.koltuk + IS.kisi (konuk) + IS.danisman */ }, odak: [540, 1000] },
      { a: M.c(3).bas, b: M.c(6).bas, ciz: (g, u) => { /* benzetme sahnesi */ } },
      { a: M.c(6).bas, b: 999,        ciz: (g, u) => { /* kapanış */ }, yaklas: .05 },
    ]);
  },
  overlay(g, t, M, IS) { IS.kapak(g, ['Yanında susabildiğin', 'biri var mı?'], IS.ramp(t, M.c(9).bas, .8)); },
};
```

| Araç | Ne yapar |
|---|---|
| `IS.sh(g, yol, renk, tarama=.16, capraz=0, kontur=3)` | düz renk + tarama gölgesi + çapraz tarama + mürekkep kontur |
| `IS.glow(g, x, y, r, renk, a)`, `IS.dark(g, x, y, r0, r1, a)`, `IS.koni(...)` | sıcak hale (screen); ışıktan uzaklaştıkça kararma; lamba ışık konisi |
| `IS.pencere(g, x, y, w, h, { vakit, cisim, bulut, yuvarlak })` | pencere ya da yuvarlak lombar; içinde vakte göre gök (varsayılan gece) |
| `IS.VAKIT`, `IS.gok(g, yol, x, y, w, h, { vakit, cisim, bulut })`, `IS.gunes`, `IS.bulut`, `IS.gunIsigi(g, noktalar, a)` | vakit paletleri; gök (güneş/ay, bulut, yıldız); pencereden düşen gün ışığı lekesi |
| `IS.kisi(g, x, y, s, dir, o)` | oturan figür (yandan). `o.yer`: yerde, dizler yukarıda. `sacOn: 'kisa' 'uzun' 'topuz'`, `gozluk`, `gozAcik`, `gulum: false`, `egim`, `kol: [omuz, dirsek, el]`, `elde(g, s)` |
| `IS.koltuk`, `IS.danisman(g, x, y)`, `IS.yumruk` | yandan koltuk; sabit danışman (topuz, gözlük, teal, defter); kapalı el (el kuralı: başparmak yok) |
| `IS.cekimler(g, t, [{a, b, ciz(g, u, t), odak, yaklas}], { acilisKarart, kapanisKarart })` | çekim içi yavaş yaklaşma, kesmede .3+.35 sn karartma |
| `IS.yaz(g, metin, { y, size, alpha })`, `IS.drawSubs` | beyaz altyazı (motor `subs`'u kendisi çizer) |
| `IS.kapak(g, satırlar, a)`, `IS.imza(g, a)` | kapak sorusu, "hemdem" imzası |
| `IS.ramp(t, a, d)`, `IS.P(fn)`, `IS.C` | yumuşak rampa, Path2D, palet |

Bilinen sınırlar (ilk sürüm): figür yalnız oturan/yandan (ayakta ve önden yok); yüz ifadesi çok sade; konuk görünümü elle `kisi` seçenekleriyle verilir (Kesik Kâğıt'ın `konuk` kartı parametreleri bu stilde yok). Konuk görseli (`konuk-gorsel.png`) bu stilde `IS.kisi` ile oda karesi olarak çizilir.

## Kâğıt Dünyası parçaları — `kagit-dunya.js` (`window.KD`, 3 Aralık 2026, deneme stili)

Kâğıttan kesilmiş figürler, ahşap masa, yırtık kenar, temas gölgesi, yukarıdan el, tek doygun kırmızı = ip. `sahne.html` dosyayı yükler; film `style: 'minyatur', cerceve: false` kabuğunu kullanır, `render(g, t, M)` içinde `KD.*` çağrılır. Minyatür/crayon/Işık filmlerini etkilemez (yalnızca `window.KD` tanımlar). Kit (lif, masa, kalıp) `ornekler/kagit-dunya-deneme.js` ile aynıdır. Her parça `(g, x, y, o)` alır; kamera dönüşümü çağıranındır.

| Parça | İmza | Not |
|---|---|---|
| Pastel dünya (3 Aralık: tahta masa yerine) | `KD.arka(g, { gok, yer, ufuk })`, `KD.patika(g, { x, y0, y1, w0, w1, sal })`, `KD.bulut(g, x, y, s)` | gök, bulut, uzak tepe, çim; figür ayakları ufuktan (varsayılan 1130) aşağıda. Patika ufka doğru daralan krem yol |
| Vakitler (akşam, yıldızlı gece) | `KD.arka(g, { vakit: 'gun'|'aksam'|'gece', t })`, `KD.tonla(g, vakit, a, t)`, `KD.yildiz`, `KD.ay(g, x, y, r, { hilal })` | akşam: leylak-şeftali gök, alçak güneş; gece: lacivert gök, kâğıt yıldızlar, ince hilal, ateş böcekleri. `tonla` figürlerden sonra çağrılır (akşam sıcak, gece mavi ton; gökte hafif kalır, ay ve yıldız parlak). Karşılaştırma filmi: `ornekler/kagit-dunya-vakitler.js` |
| Süsler | `KD.kalp(g, x, y, s, { renk, rot, a })`, `KD.cicek(g, x, y, s, { renk, sap, seed })` | `s` yarı genişlik. Kalp ve çiçek tonları sönük (`KD.C.KALP`, `KD.C.CICEK`); ipin dışında doygun kırmızı yok. `okulYol` kaldırıma çiçek koyar (`cicek: false` kapatır) ve `kalp: { wx, y, s, a }` alır |
| Doğa ve hayvanlar | `KD.agac(g, x, y, { s, tur: 'yuvarlak'|'cam', t })` → `{ dal, tepe }`, `KD.kedi`, `KD.kopek`, `KD.kus(g, x, y, { s, dir, t, ucus, renk })` | x,y zemin noktası; `dir` ±1 bakış yönü; kedi/köpek kuyruk sallar, kuş uçabilir. Kuşu `agac`ın döndürdüğü `dal` noktasına koy. Denetim: `ornekler/kagit-dunya-hayvanlar.js` |
| Zemin | `KD.masa(g)`, `KD.lamba(g, x, y, r, a)`, `KD.vinyet(g, t)`, `KD.zemin(g, x, y, w, h, renk)`, `KD.aniGok(g, x, y, w, h)` | masa kenardan kenara; vinyet kameranın dışında, karenin sonunda |
| Yetişkin / çocuk | `KD.yetiskin(g, x, y, { kim: 'A'\|'B'\|'cocuk', s, dir, yur, t, bas, don, egim, agiz, kolL, kolR, elL, elR, goz, golge })` | x,y ayak tabanı. `yur` yürüyüş fazı (rad; yoksa ayakta); `don` -1..1 bakış/baş dönüşü; `egim` gövde eğimi (omuz yaklaşma/eğilme); `kolL/kolR` el hedefi (gövde koordinatı, ayak tabanına göre, IK); `elL/elR`: `'ac'` 5 parmak, `'kapali'` 4 boğum başparmaksız, `'serce'` yumruk + serçe uzar. Dönen: `{ serceL, serceR, elL, elR, bas }` (çağıran koordinatı) |
| Kırmızı ip | `KD.ip(g, a, b, { via, gevsek, p, w, seed, gunes, dugum })` → `{ pts, len, ucu }` | `a,b` = `yetiskin`in `serceL/serceR`'i; `gevsek` gevşek pay (px); `p` 0..1 çizilerek belirme; `w` sabit kalınlık (8); köşe dolanması: `via: [..., ...KD.ipKose(cx, cy, r, a0, a1), ...]`; `gunes` ışık parlaması |
| Fotoğraf | `KD.fotograf(g, x, y, { w, h, rot, kalk, cocuk: { wx, ph }, zoom, ic })` | sol-üst köşe kalkık; içte okul kapısı + boş kaldırım + çocuk; sarartma/tarih yok |
| Okul çıkışı / yol | `KD.okulYol(g, x, y, { w, h, kam, kivrim, ev, okul, cocuk: { wx, ph }, cs, zoom, sade })`, `KD.okulKapisi`, `KD.evGirisi`, `KD.yolKivrim` | ayrı katmanlar paralaksla kayar (`kam` = dünya x: gök .1/tepe .15, bina+kapı+ev .85, kaldırım+çocuk 1.0); `kivrim` kıvrımın dünya x'i (`false` = düz); ev terracotta (sönük), okul mavi-yeşil |
| Telefon | `KD.telefon(g, x, y, { w, h, rot, ses, t })` | füme çerçeve, krem boş ekran, `ses` 0..1 yumuşak halka; yazı/marka yok |
| Eller | `KD.el(g, x, y, { ang, tip, s })`, `KD.ustEl(g, x, y, { tip: 'ac'\|'kapali', ang })` | `ustEl` yukarıdan uzanan büyük el (varsayılan parmaklar aşağı); açık 5 parmak, kapalıda başparmak yok |

Kurallar kodda: B kadın (açık kestane çene hizası dalgalı açık saç, başörtüsü yok); A nötr, kısa koyu kahve saç; kıyafetler ayrı katmanlı (kazak/ceket, iki ayrı bacak); **ipin dışında doygun kırmızı yok** (terracotta ve yanak tonu sönük). Gelişmiş: yürüyen çocuk için `yur` fazını zamanla artır (`t*9.5`), kamera `kam`'ı çocuğun `wx`'ine bağla; kıvrım ipi için `KD.ipYol` ile yolu önceden al.

Denetim: `ornekler/kagit-dunya-parcalar.js` (t'nin tam kısmı parçayı seçer: 0 A, 1 B, 2 A+B, 3 çocuk, 4 eller, 5 ip, 6 fotoğraf, 7 yol, 8 telefon, 9 masa üstü entegre); kareler `ornekler/parca-denetimi/kd-*.png`. Örnek: `node render.js ornekler/kagit-dunya-parcalar.js --still 9.5 --out kare.png`.

Bilinen sınırlar: figürler önden (yürüyüşte ayaklar yana basar, deneme kızıyla aynı); omuz yaklaşma `egim` ile, başı çevirme `don`/`bas` ile ima edilir (tam profil yok); fotoğraf içi çocuk yalnız yürür/durur; ip `gevsek`/`p` zamanı çağıran tarafından sürülür (otomatik kamera yok).

## Eskiz (eski)

Gerekenler: Node 20+, ffmpeg, Chrome ya da Edge. Kurulum: bu klasörde `npm install`.

## Dosyalar

| Dosya | Görevi |
|---|---|
| `minyatur.js` | Minyatür çizim araçları (tarayıcıda çalışır, `window.M`) — geçerli stil |
| `eskiz.js` | Eskiz çizim araçları (tarayıcıda çalışır, `window.E`) — eski stil |
| `sahne.html` | Film dosyasını yükler, fontları hazırlar, kareyi çizer |
| `render.js` | Tek kare (PNG) ya da video (MP4) üretir |
| `birlestir.js` | Video parçalarını birleştirir, ses ve müzik ekler. Müziği ölçüp sesin 20 LU altına oturtur (`--music-db`), son karışımı -14 LUFS'a ayarlar ve ölçümü yazar |
| `muzik-uret.js` | Hemdem fon müziğini (solo ud) ElevenLabs Music ile sözsüz üretir; `muzik.mp3` |
| `ses-uret.js` | **Seslendirme (15 Kasım'dan itibaren):** ElevenLabs ile cümle cümle üretir, duraklarla birleştirir; `ses.wav`, `hizalama.json` (cümle ve kelime gerçek zamanları), `dinleme.md` |
| `ses-analiz.js` | *(eski, insan kaydı için)* Ses kaydındaki konuşma bölümlerini ve duraklamaları bulur |
| `ses-temizle.js` | *(eski, insan kaydı için)* Ham kaydı temizler (gürültü, sert "s", sıkıştırma, baş/son sessizlik, -16 LUFS) ve kalite raporu verir |
| `okuma-sablon.html` | *(eski)* Okuma kartı şablonu |
| `ornekler/` | Örnek film dosyaları |

## Komutlar

Hepsi `motor/` klasöründen çalıştırılır.

```bash
# tek kare
node render.js <film.js> --still 4.5 --out kare.png

# video (sessiz). Uzun videoları 15 sn'lik parçalar halinde üret (her parça ~3 dk sürer)
node render.js <film.js> --from 0 --to 15 --out parca-1.mp4
node render.js <film.js> --from 15 --to 30 --out parca-2.mp4

# hızlı taslak: yarı çözünürlük, 24 kare/sn (yaklaşık 4 kat hızlı)
node render.js <film.js> --scale 0.5 --fps 24 --out taslak.mp4

# parçaları birleştir (+ ses + müzik)
node birlestir.js final.mp4 parca-1.mp4 parca-2.mp4 parca-3.mp4 parca-4.mp4 --voice ses.wav --music muzik.mp3 [--music-db -20]

# fon müziği üret (ElevenLabs Music, solo ud kalıbı)
node muzik-uret.js <klasor> --sure 48 [--istem "slightly melancholic, a hint of hope"]

# seslendirme üret (ElevenLabs; anahtar Windows'taki ELEVENLABS_API_KEY değişkeninden okunur)
node ses-uret.js <yonerge.json> <klasor> --dene        # yalnızca harcanacak karakteri ve kalan kotayı gösterir
node ses-uret.js <yonerge.json> <klasor>               # değişen ya da eksik cümleleri üretir, birleştirir
node ses-uret.js <yonerge.json> <klasor> --sadece 4,7  # bu cümleleri aynı ayarla yeniden dener
```

**Netlik filtresi (26 Kasım 2026, isteğe bağlı):** yönergeye `"netlik": { "konuk": "konusma" }` yazılırsa o konuşmacının cümlelerine (API'ye gitmeden, kredi harcamadan) EQ + hafif kompresyon uygulanır (boğuk/"arkadan gelen" ses için; ayar `ses-uret.js` içindeki `NETLIK`). Alan yoksa çıktı eskisiyle aynıdır; cümlede `"netlik": false` o cümle için kapatır.

**İki sesli yönerge (Hemdem v2: danışman + konuk).** Üst düzeyde `sesler` ve her cümlede `konusmaci` ('danisman' | 'konuk') varsa `ses-uret.js` iki sesli çalışır; yoksa tek sesli akış (`ses`) aynen sürer. Ses kimliği sırası: cümlede `ses` > `sesler[konusmaci].id` > üst düzey `ses`. `durak` boşsa konuşmacı değişiminde 0.6 sn, aynı konuşmacıda 0.4 sn; "danışman kısa bir an durur" gibi uzun durak cümlede `"durak": 1.5`.

```json
{
  "sesler": { "danisman": { "id": "PdYVUd1CAGSXsTvZZTNn", "ad": "Mia" },
              "konuk":    { "id": "tILIOdKERNNbBHVEXk7I", "ad": "Hasan Yasin" } },
  "model": "eleven_v4", "basSessizlik": 0.3, "sonPay": 0.6,
  "cumleler": [
    { "konusmaci": "konuk",    "metin": "Ben ne yapıyorum?", "etiket": "[quietly, uncertain]" },
    { "konusmaci": "danisman", "metin": "Sanki ...", "etiket": "[warm, calm]", "durak": 1.5 }
  ]
}
```

**`kesBas` (cümle başı kesik çıkarsa).** Cümleyi kırpma başlangıcıdır: ElevenLabs hizalaması ilk kelimenin başını varsayılan olarak `ilk kelime başı − 0.04 sn`'ye keser. Hizalama cümle başındaki kısa kelimeyi geç gösteriyorsa (ilk kelime ≲0.1 sn ya da dinlemede başı duyulmuyor) kesik çıkar; yeniden üretmek çözmez, çünkü hizalama yine aynı yanılır. Yönergede o cümleye `"kesBas": <sn>` verilir (cümle ses dosyasındaki saniye; kırpma oradan başlar, ilk kelimenin başı da buna çekilir). Örnekler: Z11 "Ya" (`kesBas: 0.06`); V13 c14 "Buna" (hizalamada 0.06 sn, gerçekte ~0.36 sn; `kesBas: 0.04` ile çözüldü). Kod: `ses-uret.js` 152. satır civarı.

`hizalama.json`'da her cümle kaydında ve her kelime kaydında `konusmaci` ('danisman' | 'konuk'; cümlede ayrıca `ses` adı) bulunur; ağız senkronu hangi karakterin konuştuğunu buradan okur. `dinleme.md`'ye "Kim" sütunu eklenir. Örnek: `gunluk/2026-11-24/04-video-V4/yonerge.json`.

```bash

# (eski) insan kaydını çözümle
node ses-analiz.js ses.wav --json ses-analiz.json
```

Hız: 1080×1920, 30 kare/sn'de 1 sn video ≈ 10–12 sn üretim süresi.

## Film dosyası

Her video bir `film.js` dosyasıdır ve `window.FILM` nesnesini tanımlar:

```js
window.FILM = {
  duration: 58,            // plan zamanına göre toplam süre (sn)
  fps: 30,
  paper: '#1F2A3A',        // kâğıt rengi (MARKA.md paletinden)
  ink: '#EDE7DE',          // mürekkep ve yazı rengi
  accent: '#E2A65A',       // renkli nesnenin rengi
  seed: 12,                // kâğıt dokusu tohumu
  subs: [                  // altyazılar (plan zamanı). hidden: true olanlar çizilmez
    { a: 0.0, b: 1.3, text: 'Mesajı yazdın.' },
    { a: 23.4, b: 26.0, text: '...', hidden: true },
  ],
  timeMap: null,           // gerçek ses kaydına uydurmak için (aşağıda)
  setup(E) { /* çizimleri bir kez hazırla: this.x = E.drawing(...) */ },
  render(g, t, E) { /* t anındaki kareyi çiz (t = plan zamanı) */ },
};
```

- `setup` bir kez çalışır. Bütün `E.drawing`, `E.wash` nesnelerini burada üret (pahalıdır).
- `render` her karede çalışır. Kâğıt otomatik çizilir, altyazılar otomatik eklenir.
- `render` içinde `E.camera(g, {x, y, zoom})` ile dünya koordinatlarına geç; ekran koordinatında yazı için `g.setTransform(1,0,0,1,0,0)`.
- Ekran 1080×1920. Altyazı alanı alttan ~300 px (y ≈ 1620). Önemli çizimleri y < 1500 tut.
- Örnek: `ornekler/figur-denemesi.js` ve `gunluk/2026-11-12/04-video-Z3/stil-karesi.js`.

## Çekimler ve geçişler (15 Kasım 2026)

Video tek resim değildir: 5–9 çekim, her çekimde aksiyon ve hareket eden kamera, çekimler arası tasarlanmış geçişler.

```js
render(g, t, M) {
  const oda = (g, t) => { M.camera(g, {...}); /* odanın dünyası */ };
  const ani = (g, t) => { M.camera(g, {...}); /* anının dünyası */ };
  M.cekimler(g, t, [
    { a: 0,          b: M.c(5).bas, ciz: oda, gecis: { tur: 'esles' } },
    { a: M.c(5).bas, b: M.c(6).bas, ciz: ani, gecis: { tur: 'silme', d: 1.0, on: 'servi' } },
    { a: M.c(6).bas, b: 99,         ciz: ic },
  ]);
}
```

| Geçiş | Ne yapar | Ayarlar |
|---|---|---|
| `kesme` | sert kesme | — |
| `esles` | eşleşen şekil kesmesi + kısa altın parıltı; şekillerin aynı yerde, aynı büyüklükte olmasını çekimlerin kameraları sağlar | — |
| `silme` | önden geniş bir ön plan (servi sırası / bulut) geçer, arkasında sahne değişir; kesme anı tam ortada | `d` (sn), `on: 'servi' \| 'bulut' \| fn(g, x0, w, t)` |
| `cerceve` | kamera A'daki bir açıklığın (kapı, kemer, pencere) içine dalar; açıklıkta B görünür; A o anda donar | `d`, `delik` (Path2D, A'nın ekran koordinatı), `kutu: [x, y, w, h]` |
| (kesintisiz) | aynı çekim içinde `M.track` ile kamera yolculuğu | — |

Hareket araçları: `M.yuru(t, t0, d, x0, x1)` → `{x, step, bob}` (ayakta figüre `step`, `bob` ver), `M.gul(t, t0, d)` → `{bob, tilt, agiz}` (figüre aynen ver), figürlerde `lean` (eğilme), `hand` (`M.track` ile el yolu), `tilt` (baş), `agiz` (gülen ağız). `M.cupR(g, x, y, rot, {gold, lit, kahve})` fincanı açıyla çizer (π = ters), `M.saucer` tabağı. Kamera yaklaştıkça konturlar otomatik incelir (`M.lwK`).

`sonCumle: N` filmi ilk N cümleyle sınırlar (deneme için); bu durumda `ses.wav`'ı da N. cümlenin sonunda kes (`ffmpeg -af atrim=0:<son>`), yoksa sonraki cümlenin başı videoya taşar.

## Ses zamanı (15 Kasım 2026'dan itibaren)

Ses videodan önce üretilir (`ses-uret.js`). `render.js`, film dosyasının klasöründe `hizalama.json` varsa onu sayfaya verir (başka bir dosya için `--hizalama <yol>`). Film bütün zamanlarını sesten alır; elle saniye yazılmaz.

| Araç | Ne verir |
|---|---|
| `M.c(n)` | n. cümle: `{ bas, son, metin, kelimeler }` (gerçek saniye, 1'den başlar) |
| `M.k(n, 'kelime', sira?)` | n. cümlede o kelimenin başladığı saniye (büyük/küçük harf, noktalama önemsiz; ek almış hâli de bulur) |
| `M.sesSure` | seslendirmenin toplam süresi |
| `subs: 'ses'` | altyazılar cümlelerden otomatik kurulur; parşömene sığmayan cümle kelime sınırından bölünür (gerekirse 3 parçaya), her parça kendi kelimesinin söylendiği anda gelir |
| `gizli: [12]` | bu cümleler altyazıda gösterilmez (ör. Sav kartuşta yazılırken) |
| `subKapat: true` | görünür altyazılar arasında 1 sn'den uzun boşluk (`gizli` cümle) varsa parşömen orada kapanır, sonraki altyazıyla kısa animasyonla yeniden açılır (K4'te c6–c7'de ~6 sn boş parşömen görünmüştü). Varsayılan kapalı: eski filmler değişmez; gizli cümle içeren yeni filmlerde açın |
| `subY: 1440` | parşömen altyazının üst kenarı (varsayılan 1440, bant 1440–1536). 16 Kasım'a kadar 1690'dı; Instagram'ın alttaki kullanıcı adı ve açıklama alanıyla (y ≈ 1650 ve aşağısı) çakışıyordu. Önemli öğeler bandın üstünde kalır |
| `instaMaske: true` | Instagram'ın kırptığı ve arayüzle kapladığı alanlar (`M.KOR`) kareye yarı saydam kırmızı çizilir; yalnızca denetim içindir, final videoda kullanılmaz. Komut satırından: `node render.js <film.js> --still 4.5 --maske --out maske.png` |

**Instagram güvenli alanı (17 Kasım 2026).** Instagram Reels'i telefonda ekranı dolduracak kadar büyütür; yanlardan ~55 px, üst-alttan ~10–15 px gider (K1 karesi ile telefon ekran görüntüsü karşılaştırılarak ölçüldü). Bu yüzden bordür içeri alındı: `M.PAY = { x: 60, y: 22 }` düz lacivert pay, `M.BW = 72` bordür, resim alanı `M.PIC` x 132–948, y 94–1826. Altyazı parşömeni en fazla `M.SUB_MAXW = 620` px (sağdaki beğeni/yorum sütunu x > 885'te); `subs: 'ses'` uzun cümleleri gerekirse 3 parçaya böler, bölünemeyen satırın yazısı küçülür. Kartuş x 170–910 arasında (üst köşelerde geri oku ve kamera simgesi), sığmayan satır küçülür. Kör noktaların listesi `M.KOR`.
| `kapanis: 2.5` | son cümleden sonra ekranda kalma süresi; `duration` verilmezse süre = ses + kapanış |

```js
window.FILM = {
  style: 'minyatur', subs: 'ses', kapanis: 2.5,
  render(g, t, M) {
    const lamba = M.prog(t, M.c(3).bas, 1.2);               // 3. cümle başlarken kandil yanar
    const altin = M.prog(t, M.k(5, 'fincanı'), 1.0);         // "fincanı" denildiği an ışık fincana değer
    const cam = M.track([[0, [672, 1150, 2.3]], [M.c(9).bas - 0.6, [672, 1150, 2.3]], [M.c(9).bas + 0.3, [540, 960, 1]]], t);
    // ...
  },
};
```

Ses `duzelt` turunda değişirse `hizalama.json` yenilenir; film kendiliğinden yeni sese oturur.

### (Eski) Zaman eşleme (`timeMap`)
İnsan kaydı dönemindeki filmler plan zamanıyla yazılıp `timeMap: [[planSn, gercekSn], ...]` ile kayda kaydırılıyordu. Yeni filmlerde kullanılmaz.

## Araçlar (`E`)

### Zaman ve matematik
- `E.prog(t, a, b, easing?)` → t'nin [a,b] aralığındaki ilerlemesi 0..1 (varsayılan yumuşak). Doğrusal için `x => x`.
- `E.lerp(a, b, p)`, `E.clamp(v)`, `E.ease`, `E.easeOut`, `E.rng(seed)`, `E.noise1(x, seed)`
- `E.camLerp(camA, camB, p)` → iki kamera arası.

### Geometri (nokta dizisi döndürür)
- `E.line(x1,y1,x2,y2)`, `E.curve([[x,y],...])` (noktalardan geçen yumuşak eğri), `E.ellipse(cx,cy,rx,ry,a0?,a1?)`
- `E.rectLines(x,y,w,h)` (dört ayrı çizgi, listeyi yay: `...E.rectLines()`), `E.roundRect(x,y,w,h,r)`

### Hazır figür ve eşyalar (nokta dizisi **listesi** döndürür)
- `E.bustBack(x, y, s, {tilt, slump, bun})` → sırtı dönük baş ve omuz (s=1: ~260×300 px; x,y başın tepesi). `slump` 0..1 omuz düşüklüğü (yorgunluk: 0.6–0.9), `tilt` başın eğimi, `bun: true` topuz (yaşlı bir kadın figürü). Dolgu için `E.bustBackFill` aynı seçeneklerle `{body, head, bun}` verir.
- `E.sittingBack(x, y, s, {tilt, slump})` → oturan, sırtı dönük figür (s=1: ~300×520 px)
- `E.teaGlass(x, y, s)` → ince belli çay bardağı ve tabak (x,y tabağın ortası)
- `E.phone(x, y, w, h)` → telefon; `.screen` ekran dikdörtgenini verir
- `E.windowFrame(x, y, w, h)`, `E.railing(x, y, w, h, n)`, `E.speechBubble(x, y, w, h, 'left'|'right')`

Yüz asla çizilmez. Gerçek kişiler portre olarak çizilmez.

### Çizim
- `E.stroke(points, {width, wobble, color, gaps, overshoot, seed})` → tek çizgi
- `E.drawing(listOfPoints, {seed, width})` → çizim; `.draw(g, p, {boil})` p (0..1) kadarını **çizim sırasıyla** çizer
- `E.drawStroke(g, stroke, p, {boil})`
- `boil`: çizgilerin hafif kıpırdaması. Her karede `1 + (Math.floor(t * 12) % 4)` ver.

### Suluboya
- `E.wash(shape, {color, alpha, rough, reserve, glow, offset, origin, seed})` → leke. `shape`: kapalı nokta dizisi ya da `{cx, cy, r}` / `{cx, cy, rx, ry}`.
  - `alpha` 0.5–0.9; `rough` kenar pürüzü (küçük nesne 5–10, büyük alan 25–45); `glow` 0..1 koyu kâğıtta ışık etkisi; `origin` rengin yayıldığı nokta.
- `.draw(g, reveal, alpha)` → `reveal` 0..1 rengin gelişi (origin'den yayılır); geri çekilme için `reveal`'i 1'den 0'a indir; `alpha` ile solma.
- Büyük alanlar için `E.wash` değil **`E.bloom`** kullan (aşağıda).

### Büyük renk yayılımı
- `E.bloom({cx, cy, rx, ry}, {color, alpha, glow, origin, seed, count, dabs, holes})` → sayfanın büyük bir bölümüne yayılan suluboya: üst üste binen düzensiz lekeler, kenarda dağılan damlalar, içeride kâğıdın göründüğü küçük boşluklar. "Renk bütün sayfaya yayılıyor", "renk camdan taşıyor" gibi anlar için. `alpha` 0.6–0.8.
- `.draw(g, reveal, alpha)` → `reveal` 0..1, `origin`'den yumuşak kenarlı bir ıslak cepheyle yayılır.

### Dolgu (siluet)
- `E.fillPoly(g, points, color?, alpha?)` → kapalı şekli kâğıt rengiyle doldurur, arkasındaki çizgi ve rengi örter. Önce dolgu, sonra figürün çizgileri.
- `E.bustBackFill(x, y, s, opts)` → `bustBack` ile aynı parametreler; `{body, head}` dolgu şekillerini verir. Figürlerin önündeki/arkasındaki çizgilerden ayrışması ve **siluet olarak okunması** için insan figürlerinde her zaman kullan.

### Yazı
- `E.hand(g, lines, x, y, {size, align, p, color, lineHeight})` → el yazısı (Caveat). `p` 0..1 soldan sağa yazılış. Satır başına en fazla ~22 karakter (size 70).
- `E.subtitle(g, text, {y, alpha})` → elle altyazı (normalde `subs` yeterli).
- `E.signature(g, alpha)` → ortada "Hemdem" imzası (Fraunces).

### Geçiş
- `E.pageTurn(g, p, drawOld, drawNew)` → sağdan sola sayfa çevirme. `drawOld`/`drawNew` fonksiyonları kendi kamera ayarlarını yapmalı.

## Bilinen sınırlar
- Kalem sesi ve ortam sesi motor tarafından üretilmez. Müzik `muzik-uret.js` ile üretilir.
- El ve parmak, kalabalık, yüz ifadesi, hızlı aksiyon çizilmez (görsel planda yedeğe düş).
- Figürler basit ve sembolik; amaç tanınmak değil, kendini koyabileceğin bir yer bırakmak.

- `film.el[]` girdisine isteğe bağlı `gecis` (sn, varsayılan .35) ve `opak: true` (jest kalkış/inişinde dinlenme kolu tam opak kalır; çapraz solmadaki yarı saydam kol/çift el önlenir). V26 plan 11 için eklendi (27 Kasım); varsayılan davranış değişmedi (V17/V15 karesi önce/sonra özdeş).

> **30 Kasım 2026 (isteğe bağlı, geriye dönük uyumlu):** `ust: { desen: 'kareli', desenRenk }` gövde ve kolları ekose (zemin = `renk`, bantlar = `desenRenk`, yarı saydam; kırmızı + siyah = bufalo ekosesi) yapar.
> Verilmezse hiçbir şey değişmez. V29 Rıza'da kullanıldı; `sac.stil: 'kel'` ile yanlardaki saç parçası istenmiyorsa `sac.renk` ten rengi verilir.

- 30 Kasım: `sac.stil: 'kisa-duzgun-dagin'` kisa-dagin ailesinin düzgün hali (kısa, yuvarlak uçlu, düzenli tutamlar); `kisa-dagin` değişmedi.
- 30 Kasım: `gozlukTur: 'ince-kare'` ince (3 px) kare/yuvarlatılmış dikdörtgen çerçeve; `kalin-kare` değişmedi.
