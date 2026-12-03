# Hemdem — Reels Üretim Sistemi

Psikoloji ve felsefe temalı, Türkçe Instagram reels üretim hattı. Marka, ton ve kırmızı çizgiler için önce **MARKA.md** okunur.

## Şef

**Bu projede ana oturum her zaman Şef'tir.** İçerik sahibiyle sadece Şef konuşur (`.claude/skills/sef/SKILL.md`). Agent'lar çıktılarını Şef'e teslim eder; Şef içerik üretmez, çıktıları `sef-kriterleri.md` dosyasındaki kriterlere göre değerlendirir, öneri sunar, onayı içerik sahibinden alır ve `gunluk/<tarih>/durum.md` dosyasına kaydeder. Sistemin kendisinde (agent talimatları, motor, marka rehberi) değişiklik istendiğinde Şef bunu içerik sahibinin açık isteğiyle yapar.

## Üretim hattı

Her agent bir adım üretir. Bir sonraki adıma ancak içerik sahibi onay verince geçilir. *(16 Kasım 2026: kare dizisi ayrı onay kapısı olmaktan çıktı; konu haftada bir toplu gelir.)*

| # | Agent | Çıktı | Onay |
|---|---|---|---|
| 1 | `konu-avcisi` | **Haftada bir** `gunluk/<hafta-başı-tarihi>/01-konular-hafta.md` (10–14 zamansız öneri, Z ve K karışık; özel güne 1–2 gün kala Ö için kısa ek çalıştırma → `01-konu-Ö.md`). Günlük işte Şef bu listeden ve `arsiv/saklanan-oneriler.md`'den seçtirir | Bir konu seçilir |
| 2 | `senarist` | `gunluk/<tarih>/02-metin-<kod>.md` (40–45 sn'lik video için seslendirme metni, en fazla 50 sn) | — |
| 2b | `dogrulayici` | `gunluk/<tarih>/02b-dogrulama-<kod>.md` (söz, telif, olgu, kırmızı çizgi denetimi; v2 videolarda farklı çalışır, bir sonraki bölüme bak) | Doğrulanmış metin onaylanır |
| 3 | `ses-yonetmeni` (yönerge) | `gunluk/<tarih>/02c-seslendirme-<kod>.md` + `04-video-<kod>/yonerge.json` (her cümleye ton etiketi ve durak) | Yönerge onaylanır |
| 3b | `ses-yonetmeni` (üret / düzelt / müzik) | `04-video-<kod>/ses.wav`, `hizalama.json`, `dinleme.md`, `muzik.mp3` (solo ud), `ses-notu.md` (ElevenLabs) | İçerik sahibi dinler: onay ya da cümle numarasıyla not → yalnızca o cümleler yeniden üretilir |
| 3c | `gorsel-yonetmen` | `gunluk/<tarih>/03-gorsel-plan-<kod>.md` (kurgu: 5–9 çekim, her çekimde aksiyon ve kamera hareketi, çekimler arası geçişler, cümlelere bağlı; "Hemdem Minyatür" stilinde) | Plan onaylanır |
| 4 | `video-uretici` (ön izleme; kare dizisi ve kurgu tablosu bu işin içinde) | `04-video-<kod>/film.js`, `onizleme.mp4` (yarım çözünürlük, ses + müzik), `kareler/dizi.png` (storyboard; ön izlemeyle birlikte sunulur), `kareler/cekim-*.png` | Ön izleme (+ dizi) onaylanır |
| 4c | `video-uretici` (final) | `04-video-<kod>/final.mp4` + 10 MB altı `final-instagram.mp4` (ffmpeg 2 geçiş, ~1400k video, 128k ses) | Son kontrol |
| 5 | `yayinci` | `05-yayin-<kod>.md` (Instagram açıklaması, 3–5 etiket, alt metin, kapak yazısı, paylaşım saati) + **telefon paketi**: `G:\Drive'ım\Instagram\Hemdem\<tarih>\<kod>\` altına `video.mp4`, `kapak.png`, `aciklama.txt` (19 Kasım 2026) | Paket onaylanır → **Şef paylaşır** (Claude in Chrome, içerik sahibinin Instagram oturumu; "Paylaş"tan önce ekranı gösterip açık onay alır) |

## Günlük ritim ve oturumlar (16 Kasım 2026)

İçerik sahibi bir videoda 5 saatlik kullanım limitini dolduruyordu (Z1: agent'larda ~1,24M token). Hedef **günde 2 video**; bunun için:

- **Güncel ritim (26 Kasım 2026, içerik sahibi): günde 1 video, akşam paylaşılır.** Öğlen videosu şimdilik yok; aşağıdaki 2 video planı ileride dönülecek hedef. Üretim gün içinde ya da öğleden sonra yapılır, akşam paketi hazır olur.
- **Günde 2 video (hedef, şimdilik askıda):** öğlen **12:30–13:30** hafif (genelde K: kelime), akşam **21:00–22:00** derin (genelde Z: söz ve duygu).
- **Her video (ve akşam paylaşımı gibi ayrı işler) yeni bir oturumda yürür.** Şef gün başında `gunluk/<tarih>/durum.md`'den devam eder; uzun oturum her turu pahalandırır.
- **Konu haftada bir** toplu gelir (10–14 öneri); günlük işte Şef bu listeden ve `arsiv/saklanan-oneriler.md`'den seçtirir.
- **Agent modelleri:** `konu-avcisi`, `dogrulayici`, `yayinci`, `ses-yonetmeni` → `sonnet` (frontmatter `model: sonnet`); `senarist`, `gorsel-yonetmen`, `video-uretici` güçlü modelde kalır.
- **Yazılı gönderiler ChatGPT'de (27 Kasım 2026, içerik sahibi):** Kaydırmalı ya da tek görselli yazılı gönderileri içerik sahibi ChatGPT'ye yaptırır; Claude tarafı (Şef ve agent'lar) yalnızca **video** üretir ve odağı iyi video. Şef yazılı gönderi önermez, üretmez. Claude'un yaptığı tek deneme saklandı: `gunluk/2026-11-27/yazili-elalem/` ("Elalem ne der?", 5 kare, Crayon 4:5).
- **Müziksiz deneme (27 Kasım 2026, içerik sahibi):** Videolar **müziksiz** üretilir (`muzik.mp3` yok, render `--music`'siz). Müziği içerik sahibi paylaşırken telefondan Instagram kütüphanesinden ekler (sakin, tercihen sözsüz ya da enstrümantal sürüm, seslendirmenin altında düşük seviye). Sevilen parçalar: `arsiv/muzik-listesi.md`. Deneme ilk 3 videoda; `olcumler.md`'de eski videolarla karşılaştırılır, sonra kalıcı karar verilir. Deneme süresince aşağıdaki müzik kütüphanesi kuralı askıdadır.
- **Müzik kütüphanesi:** `motor/muzik/KATALOG.md`. Konu çok farklı değilse eski parça kullanılır; yeni müzik yalnızca duygu belirgin farklıysa ya da uygun parça yoksa, en fazla 2 denemeyle.
- **Ses notları tek turda** toplanır. **Kare dizisi onay kapısı yok.**
- **Hemdem v2 (24 Kasım 2026; 3 Aralık 2026'da SONLANDIRILDI, tek anlatıcı):** sabit terapi odası + sabit kadın danışman + her videoda yeni konuk; stil **Kesik Kâğıt** (frontal kompozisyon, konuşana tek karakterli yüz zoom'u, ayrı ağız parçası). Kararlar ve referans çizimler: `MARKA.md` → 8 "Hemdem v2", `tasarim/cutout-deneme/`. **24 Kasım: agent talimatları (senarist, dogrulayici, Şef, sef-kriterleri) v2'ye uyarlandı, V4 ile deneme;** ses (iki sesli), görsel plan ve video motoru (Kesik Kâğıt) hâlâ kuruluyor. Eski videolar (Z/K/Ö) için aşağıdaki v1 hattı olduğu gibi çalışır; v2 (`V…` kodlu) videolar için bir sonraki bölümdeki v2 hattı geçerlidir.

`<kod>` Konu Avcısı'nın öneri kodudur (ör. `Z3`, `K1`, `Ö`). Eski günlerde görülen `G1–G4` kodları kaldırılan gündem önerileridir.

Ses (3, 3b) metin onaylanır onaylanmaz hazırlanır ve görsel planla (3c) paralel ilerleyebilir. Video ses onaylandıktan sonra üretilir; bütün zamanlarını sesten (`hizalama.json`) alır, bu yüzden sessiz taslak ve zaman haritası yoktur.

## Hemdem v2 hattı (Danışman + Konuk, Kesik Kâğıt; 24 Kasım 2026) — SONLANDIRILDI (3 Aralık 2026)

> **3 Aralık 2026, içerik sahibi: Hemdem v2 (danışman + konuk) SONLANDIRILDI; tek anlatıcıya dönüldü.** Bu bölüm ve aşağıdaki v2 / Işık / Kesik Kâğıt (danışman + konuk) anlatımları **artık kullanılmaz**; yalnızca tarihçe olarak durur, silinmedi. Yeni videolar tek anlatıcılı eski hatla yapılır (Z/K/Ö kodları; stil Minyatür, Crayon ya da deneme aşamasındaki Kâğıt Dünyası). Konuk kartı, iki sesli ses, konuk görseli ve `V…` kodu yoktur. Karar: `arsiv/dersler.md` (3 Aralık).

Aşağıdaki tablo tarihçedir. **Geçerli hat: yukarıdaki "Üretim hattı" tablosu (tek anlatıcı).** Konu `arsiv/hemdem-v2-konular.md` yerine haftalık Konu Avcısı listesinden ya da `arsiv/saklanan-oneriler.md`'den gelir.

| # | Agent | Çıktı | Onay |
|---|---|---|---|
| 1 | `konu-avcisi` / `arsiv/hemdem-v2-konular.md` | `V` kodlu konu | Konu seçilir |
| 2 | `senarist` (v2 modu) | `02-metin-<kod>.md`: başta **Konuk kartı** (kim, dert ve ilk cümle, kavram, görünüm, duruş ve ses, kırmızı çizgi notu), ardından KONUK/DANIŞMAN etiketli metin; tek çalıştırma. İlk cümle danışmanın kanca-sorusu (aynı zamanda kapak yazısı), ikinci cümle konuğun çarpıcı itirafı (26 Kasım), kavram adı ve tanımı son üçte birde, hedef 50–60 sn (esnek) | **Kart + metin birleşik kapı:** Şef ikisini birlikte tasvir eder, içerik sahibi onaylar |
| 2b | `dogrulayici` (editör / üst akıl hocası; 26 Kasım) | `02b-dogrulama-<kod>.md` (kanca, dil ve hissiyat, sert/yanlış anlaşılır cümle uyarıları, süre ve kart dengesi) | Editör notundan geçen metin onaylanır |
| 3 / 3b | `ses-yonetmeni` | **İki sesli** ses: danışman Mia, konuk karta göre ses; her cümle KONUK/DANIŞMAN etiketine göre. **Konuk görseli yönergeyle birlikte** (26 Kasım kuralı; 27 Kasım: kart + metin onaylanınca yönergeyle aynı anda başlar, yönerge kapısına konuk görseliyle gelinir): `video-uretici` (iş: `konuk`) karttan konuğu çizer → `04-video-<kod>/konuk/konuk-gorsel.png` (geniş + yüz nötr + yüz üzgün); Şef sesle birlikte sunar | Yönerge ve dinleme onayı (eskisi gibi); konuk görseli de aynı kapıda onaylanır |
| 3c / 4 | `gorsel-yonetmen` / `video-uretici` | **Kesik Kâğıt** stilinde plan, ön izleme, final (konuk koltukta başlar); `durum.md`'ye `Stil: Kesik Kâğıt` | Plan ve ön izleme onayı (eskisi gibi) |
| 5 | `yayinci` | Eskisi gibi | Eskisi gibi |

Ayrıntılar: `.claude/agents/senarist.md` (v2 modu), `.claude/agents/dogrulayici.md`, `.claude/skills/sef/SKILL.md` (v2 hattı), `sef-kriterleri.md` → 2b. Görsel yönetmen, video üretici, ses yönetmeni ve motor v2 uyarlaması ayrı çalışmalardır.

## Motor

**Hemdem Kâğıt Dünyası (3 Aralık 2026; bir süre kullanılacak, izleyici tepkisi ölçülecek):** kâğıttan kesilmiş figürler, yırtık kenar, temas gölgesi, yukarıdan uzanan kâğıt el, tek doygun kırmızı = ip. Hazır parçalar `motor/kagit-dunya.js` (`window.KD`: pastel kâğıt dünya `KD.arka`/`KD.patika`, süsler `KD.kalp`/`KD.cicek`/`KD.bulut`, figür `KD.yetiskin` (A, B kadın, çocuk), `KD.ip`, `KD.fotograf`, `KD.okulYol`, eller); film dosyasında `style: 'minyatur', cerceve: false`, `durum.md`'de `Stil: Kâğıt Dünyası`. Kurallar (içerik sahibi, Kırmızı ip): **arka plan tahta masa değil, pastel kâğıt dünya; araya çiçek, kalp (sönük pembe), yol süsü; telefon gibi gereksiz nesne yok; figürler ekran ortasında simetrik; ilk cümle altyazıda bölünmez; bir cümleye bağlı sahne uzun tutulmaz.** Ayrıntı: `motor/README.md` → Kâğıt Dünyası parçaları. İlk video: Kırmızı ip (`gunluk/2026-12-03/`). **Hayal gücü serbest (3 Aralık 2026, içerik sahibi: "kısıra girme, yeni konuda yeni objeler çizmekten korkma, hayal gücümüzü geniş tutalım"):** hazır parçalarla yetinme; her konunun kendi nesnelerini, mekânlarını ve benzetmelerini yeni çiz (yeni nesneyi önce boş zeminde büyük çizip denetle), önceki videonun motiflerini tekrarlama.

Videolar `motor/` klasöründeki motorla kodla üretilir (Node + Chrome + ffmpeg). **İki görsel stil vardır, video başına seçilir** (19 Kasım 2026): **Hemdem Minyatür** (`motor/minyatur.js`, film dosyasında `style: 'minyatur'`; 15 Kasım'dan beri) ve **Hemdem Crayon** (mum boya; `motor/crayon.js`, `style: 'crayon'`; minyatür motorunun üstünde ince katman, çekim/geçiş/altyazı/figür kodu ortak). İçerik sahibi günün stilini Şef'e söyler ("bugün minyatür" / "bugün crayon"); Şef `durum.md`'ye `Stil:` olarak yazar, plan ve film o stille yapılır; belirtilmemişse görsel plan kapısında sorar. eski Hemdem Eskiz motoru (`motor/eskiz.js`) yalnızca eski videolar için durur. Hazır parçalar (`M.parcalar(g)`: defter, sandık, mendil, telefon, nazarlık, bebek, oturan figür…) ve müzik kütüphanesi (`motor/muzik/`) için kılavuz: `motor/README.md`. Görsel referanslar: `tasarim/REFERANSLAR.md`. **(3 Aralık: v2 bitti; Işık/Kesik Kâğıt danışman-konuk için artık kullanılmaz; Işık motoru durur.) Eski v2 stili: Hemdem Işık** (1 Aralık 2026, içerik sahibi; `motor/isik.js`, `style: 'isik'`, `durum.md`'de `Stil: Işık`): oda yalnızca çerçeve, videonun çoğu görsel benzetme sahnelerinde; ışıkla anlatılan tek görsel fikir, vakit serbest (gece zorunlu değil), gravür taraması, büyük beyaz altyazı; örnekler kalıp değildir. 2 Aralık'tan itibaren V videoları bununla yapılır. Ayrıntı: `motor/README.md` → "Hemdem Işık". **Eski v2 stili: Kesik Kâğıt** (24 Kasım 2026; `motor/kesik-kagit.js`, hazırlanıyor): yalnız Hemdem v2 (Danışman + Konuk) videolarında; `durum.md`'ne `Stil: Kesik Kâğıt` yazılır, stil sorulmaz. Ayrıntı: `MARKA.md` → 8 "Hemdem v2".

`<tarih>` her zaman `YYYY-AA-GG` biçimindedir (ör. `2026-11-12`).

## Arşivler

- `arsiv/islenen-konular.md`: Seçilen ve işlenen her konu. Tekrarı önlemek için agent'lar bunu okur.
- `arsiv/savlar.md`: Yayınlanan her videonun Sav'ı ve kapanış cümlesi. İleride ürün ve kitap için kullanılacak.
- `arsiv/dersler.md`: Sisteme dair kalıcı kararlar ve hatalardan çıkan dersler. Şef her gün başlarken okur; bir ders ancak ilgili talimat dosyasına işlenince `işlendi` olur.
- `arsiv/olcumler.md`: Her videonun ~48. saatteki Instagram rakamları (geçilme, izlenme süresi, gönderme, kaydetme…). Şef içerik sahibinin onayıyla okur ve yazar; her 5 videoda bir özetler.

## Kurallar

- Bir konu seçildiğinde `arsiv/islenen-konular.md` dosyasına satır eklenir (durum: `seçildi`). Video yayınlanınca durum `yayınlandı` olarak güncellenir.
- Bir video yayınlandığında Sav ve kapanış sorusu `arsiv/savlar.md` dosyasına eklenir.
- Agent'lar önceki adımların dosyalarını okur, onları değiştirmez. Düzeltme gerekiyorsa içerik sahibine sorulur.
- Paylaşımı **Şef yapar** (Claude in Chrome, içerik sahibinin kendi Instagram oturumu): yükler, açıklama ve kapağı koyar, "Paylaş"a basmadan önce ekranı gösterip içerik sahibinden açık onay alır. Yükleme için 10 MB altı `final-instagram.mp4` kullanılır. Yayıncı yalnızca paketi hazırlar, paylaşmaz.
- Seslendirme 15 Kasım 2026'dan itibaren **ElevenLabs** ile yapılır (Hemdem sesi: Hasan Yasin, `motor/ses-uret.js`). İçerik sahibi kaydetmez; dinler ve not verir. API anahtarı Windows'taki `ELEVENLABS_API_KEY` değişkenindedir; hiçbir dosyaya yazılmaz. Metinler sesli okunmaya uygun yazılır.
