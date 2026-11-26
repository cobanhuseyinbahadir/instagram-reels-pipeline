<div align="center">

# instagram-reels-pipeline

🇬🇧 [English](README.md) · 🇹🇷 Türkçe

**Psikoloji ve felsefeyi Türkçe, sıcak ve kısa reels'lere dönüştüren, bir yapay zekâ ekibiyle çalışan üretim sistemi**

Sistemin ilk ve örnek markası **Hemdem**'dir. *Hemdem* (Osmanlıca): sırdaş, can yoldaşı; kelime anlamıyla "aynı nefesi paylaşan".

> *"Bunu yaşayan tek kişi sen değilsin."*

<img src="docs/ornek-V15/kapak.jpg" width="220" alt="Hemdem v2 kapak örneği: gri kapüşonlu bir genç, üzerinde kanca sorusu"> &nbsp; <img src="docs/ornek-V15/kavram-ani.jpg" width="220" alt="Terapi odasında danışman ve konuk, ekranda kavram adı"> &nbsp; <img src="docs/ornek-V15/acilis.jpg" width="220" alt="Danışmanın yakın planı">

</div>

---

## Bu nedir?

**instagram-reels-pipeline**, Türkçe Instagram reels'lerini **baştan sona** üreten bir sistemdir: konuyu bulur, metni yazar, doğrular, iki ya da tek sesle seslendirir, müziği seçer ya da besteler, sahneleri kurgular ve videoyu **kodla çizer**. Hiçbir adım bir video düzenleyicide yapılmaz.

Sistem, [Claude Code](https://claude.com/claude-code) üzerinde çalışan **bir Şef ve yedi uzman agent**'tan oluşur. Her agent tek bir işi yapar; bir sonraki adıma ancak içerik sahibi onay verince geçilir. İçerik sahibi yalnızca Şef'le konuşur.

İki üretim hattı vardır:

| | **v1** (eski düzen) | **v2** (Danışman + Konuk) |
|---|---|---|
| Kod | `Z` söz, `K` kelime, `Ö` özel gün | `V` |
| Fikir | Bir **Sav** (atasözü, dize, unutulmuş kelime) bugünün tanıdık bir anısıyla buluşur | Sabit bir **terapi odası**, sabit bir **kadın danışman**, her videoda yeni bir **konuk**; konuk derdini anlatır, danışman yansıtır ve bir psikolojik kavramın adını koyar |
| Süre | 40–45 sn (en fazla 50) | 50–60 sn (esnek) |
| Ses | Tek ses (anlatıcı) | İki ses (danışman ve konuk) |
| Stil | Hemdem Minyatür ya da Hemdem Crayon | **Kesik Kâğıt** |
| Kapanış | Cevap vermeyen, düşündüren soru ya da cümle | Aynı; kanca-sorunun halkayı kapatan karşılığı |

Üç şey değişmez: **tanıdık bir acı**, **tanıdık bir dil**, **teselli**. Hemdem sorar, söylemez; öğüt, hüküm ve teşhis vermez.

---

## Bir videonun bütün çıktıları

Aşağıdaki, v2 hattında üretilen bir videonun (**V15 · "Ben de güldüm"**, duygusal uyumsuzluk) gerçek çıktılarından alıntılardır. Her başlık, hattın bir adımının agent'ı ve ürettiği dosyadır. Tam dosyalar `gunluk/<tarih>/` altında durur (depoya girmez, bkz. [Depoda olmayanlar](#depoda-olmayanlar)).

### 2 · Senarist → konuk kartı ve metin &nbsp; `02-metin-V15.md`

Senarist, metinle birlikte **konuk karakterin kartını** da yazar: kim, derdi ne, hangi kavram, nasıl görünüyor, nasıl konuşuyor.

| Alan | |
|---|---|
| **Kim** | Arda, 17, lise 11. sınıf öğrencisi. Arkadaş grubunda "şakadan anlayan" biri. |
| **Dert** | Arkadaşları "seninle şakalaşmak çok rahat, hiç alınmıyorsun" diyor; canı yandığı hâlde "Aynen" diyor. |
| **Kavram** | **Duygusal uyumsuzluk:** içeride hissettiğinle dışarıya gösterdiğin duygunun birbirini tutmaması. |
| **Görünüm** | Kısa, koyu, hafif kıvırcık saç; bol açık gri kapüşonlu sweatshirt; ayağının dibinde kömür siyahı okul çantası, kulağında beyaz kablosuz kulaklık. |
| **Ses** | Genç erkek, hafif kısık, kendini şakaya vuran, yargısız. Danışman: Mia. |

Metnin ilk cümlesi danışmanın **kanca-sorusu** (aynı zamanda kapak yazısı), ikincisi konuğun çarpıcı itirafıdır. Kavram adı ve tanımı son üçte birde gelir.

> **Danışman:** Sen de üzülmene rağmen şakaya gülüyor musun?
> **Konuk:** Herkes güldü, ben de güldüm; en çok da ona bozuldum.
> **Danışman:** Neye bozuldun?
> **Konuk:** Canım yandı. Ama belli olmasın diye ben de kendimle dalga geçtim. […] Ben de "Aynen" dedim.
> **Danışman:** İçinden "Durun" geçerken, dışarıdan "Devam edebilirsiniz" gibi görünmüş. […] Buna duygusal uyumsuzluk deniyor. […]
> **Danışman:** Peki, senin hangi gülüşün "Keşke burada dursanız" diyor?

Kapanış kancayı aynen tekrar etmez, halkayı kapatır ("gülüyor musun" → "hangi gülüşün"; "Durun" → "Keşke burada dursanız").

### 2b · Doğrulayıcı (editör) → editör notu &nbsp; `02b-dogrulama-V15.md`

v2'de Doğrulayıcı, Senarist'in üst akıl hocasıdır: kancayı, cümle kalıplarını, hissiyatı ve sert ya da yanlış anlaşılabilecek cümleleri denetler; net bir karar verir.

> **Karar:** ⚠️ Düzeltme gerekli (küçük, isteğe bağlı). Kırmızı çizgi yok.
> **Terim:** Kaynak kavram *emotional dissonance* (Hochschild, *The Managed Heart*, 1983). Gündelik tanım doğru; klinik "uygunsuz duygulanım" ayrı bir kavram, karışma riski küçük.
> **Danışman dili:** Cümle 12'de "diyoruz" kurumsal çoğul → **"deniyor"** önerilir.
> **Ergen / zorbalık:** Şakanın içeriği verilmiyor, bedene ya da kimliğe saldırı yok ✅

Bu notu Şef içerik sahibine özetler; içerik sahibi "yalnız 'deniyor'" der, düzeltme uygulanır.

### 3 · Ses Yönetmeni → seslendirme yönergesi &nbsp; `02c-seslendirme-V15.md`

Her cümleye bir **ton etiketi** ve bir **durak** verilir. Sesi ElevenLabs üretir.

| # | Kim | Cümle | Ton | Durak |
|---|---|---|---|---|
| 1 | Danışman | Sen de üzülmene rağmen şakaya gülüyor musun? | `[warm, curious]` | 0,6 sn |
| 2 | Konuk | Herkes güldü, ben de güldüm; en çok da ona bozuldum. | `[sheepish, self-mocking]` | 0,6 sn |
| 7 | Konuk | Ben de "Aynen" dedim. | `[deflated, self-mocking]` | 0,6 sn |
| 12 | Danışman | Buna duygusal uyumsuzluk deniyor. | `[warm, with weight]` | 0,35 sn |
| 15 | Konuk | Ben de güldüm diye, üzülmeye hakkım yokmuş gibi geldi. | `[quietly, vulnerable]` | **1,5 sn** (kapanıştan önce) |

İçerik sahibi sesi dinler; düzeltme **cümle numarasıyla** gelir ("5 daha yorgun", "12'yi bir daha dene") ve yalnızca o cümleler yeniden üretilir. V15'te üçüncü sürümde 2, 4, 5, 6 ve 12 değişti, kalan on bir cümle ilk üretimle kaldı.

Üretim `hizalama.json` dosyasına **her kelimenin söylendiği saniyeyi** yazar; video bütün zamanlarını buradan alır.

### 3c · Görsel Yönetmen → görsel plan &nbsp; `03-gorsel-plan-V15.md`

Metni kamera planlarına çevirir: kim konuşuyor, kadraj ne, geçiş ne, **konuşmayan karakter ne yapıyor** (tepki), kavram adı ne zaman ekrana gelir. Konuk görünümü karttan doğrudan motor parametrelerine çevrilir.

| Kart satırı | Motor parametresi |
|---|---|
| saç | `sac: { stil: 'kisa-kivircik', renk: 'siyah' }` |
| üst | `ust: { tur: 'kapusonlu', renk: '#B4B6BA', kol: 'uzun' }` |
| aksesuar ve poz | `aksesuar: ['kulaklik-kulak','okul-cantasi-yer']`, `poz: 'cokuk'` |

| # | Zaman | Konuşan | Kadraj | Neden |
|---|---|---|---|---|
| 1 | 0–3,6 sn | danışman | `danisman-genis` | Kanca-soru ilk saniyede, danışmanın sesiyle |
| 2 | 3,6–6,9 | konuk | `konuk` | İtiraf konuğun yüzüne kesilir |
| 8 | 20,1–22,9 | konuk | `konuk` | "Aynen" ile hazır gülümseme belirir (tepki: `gulumse`) |
| 14 | 43,3–46,6 | danışman | `genis` (zoom-out) | **Kavram dönüm anı:** oda açılır, danışman adı koyarken tek el jesti |
| 18 | 63,0–68,5 | danışman | `genis` (yavaş zoom-out) | Kapanış sorusu iki kişiyle, 2,5 sn sakin son |

Plan, `film.js` içinde şu biçimde yazılır:

```js
plan: [
  { t0: 0,     kadraj: 'danisman-genis', giris: [0.3, 1.2] },                       // c1 kanca (danışman)
  { t0: 3.62,  kadraj: 'konuk', gecis: 'kesme' },                                   // c2 itiraf
  { t0: 43.32, kadraj: 'genis', gecis: 'zoom-out', gecisSure: 1.2, yaklas: .03 },   // c12 kavram anı
],
el:     [ { kim: 'danisman', t0: 44.0, t1: 45.9 } ],                                // kavram adı, tek jest
tepki:  [ { kim: 'konuk', t0: 21.0, t1: 22.8, agiz: 'gulumse' } ],                  // "Aynen"
```

### 4 · Video Üretici → kare dizisi (storyboard) ve ön izleme

Video üretici planı motorla çizer. Önce her çekimden bir kare alınıp **kare dizisi** olarak içerik sahibine sunulur, sesli ön izleme onaylanınca final üretilir. Aşağıda V15'in 18 çekimlik dizisi var; üstteki ekranda her kare, altta konuşmanın o anki parçası:

<div align="center">
<img src="docs/ornek-V15/kare-dizisi.jpg" width="760" alt="V15 kare dizisi: 18 çekimin storyboard'u">
</div>

Her çekim, "bir yabancı bu kareye bakınca ne görür?" sorusuyla denetlenir: yüz ve ağız güvenli alanda mı, altyazı bandına taşan öğe var mı, eller doğru mu çizilmiş.

### 5 · Yayıncı → paylaşım paketi &nbsp; `05-yayin-V15.md`

> Sen de üzülmene rağmen şakaya gülüyor musun?
>
> Canın yanıp yine de gülmek: içinden "durun" derken "aynen" demek. […]
>
> Gülüp geçtiğin ama aklından çıkmayan son şaka neydi? İstersen yorumlara yaz.
> Her şeyi şakaya vurduğu için kırılmıyor sanılan o arkadaşa bunu gönder.
>
> `#hemdem #duygusaluyumsuzluk #arkadaşlık #kırılmak #psikoloji`

İlk satırda anahtar kelime ve kanca, ilk ~125 karakterde ("devamını gör"den önce görünen kısım) yer alır. Açıklamada link yoktur, davet kalıp bir çağrı değil videonun anlattığı somut ilişkiye dokunan bir gönderme davetidir. Pakete ayrıca alt metin, kapak yazısı, paylaşım saati ve yapay zekâ etiketi hatırlatması girer. Yayıncı paylaşmaz; paylaşımı Şef, içerik sahibinin açık onayıyla yapar.

### Her videoda yeni bir konuk

Danışman ve oda sabittir; konuk her videoda **görünüşü, mesleği, yaşı ve sesiyle** öncekilerden ayrışır. Konuk görseli ses onayıyla birlikte, kimin geleceği daha kurguya girmeden görülür:

<div align="center">
<img src="docs/ornek-V15/konuk-gorseli.jpg" width="760" alt="Üç farklı konuk: gri kapüşonlu lise öğrencisi, bordo bomber ceketli genç, mor bluzlu yaşlı kadın; hepsi aynı terapi odasında, aynı danışmanla">
</div>

---

## Ekip

```mermaid
flowchart LR
    S(["👤 İçerik sahibi"]) <--> SEF["🍵 Şef"]
    SEF --> KA["🔭 Konu Avcısı"]
    SEF --> SE["✒️ Senarist"]
    SEF --> DO["🔍 Doğrulayıcı"]
    SEF --> SY["🎙️ Ses Yönetmeni"]
    SEF --> GY["🎨 Görsel Yönetmen"]
    SEF --> VU["🎬 Video Üretici"]
    SEF --> YA["📣 Yayıncı"]
```

| Agent | Ne yapar | Ürettiği |
|---|---|---|
| **Şef** | Hattı yönetir. İçerik üretmez; her çıktıyı [`sef-kriterleri.md`](sef-kriterleri.md)'ye göre değerlendirir, öneri sunar, onayı içerik sahibinden alır, günü kaydeder. Ders defterini her gün okur. Onaylı paketi Claude in Chrome ile paylaşır ("Paylaş"tan önce ekranı gösterip açık onay alır). | `gunluk/<tarih>/durum.md` |
| **Konu Avcısı** | **Haftada bir** 10–14 zamansız öneri getirir (sosyal baskı, düşünür sözü, iç duygu, unutulmuş bir Türkçe kelime, Türkçede karşılığı olmayan bir dünya kelimesi). Özel güne 1–2 gün kala kısa ek çalıştırmayla özel gün önerisi ekler. Haber ve trend takip etmez. v2 konuları ayrı havuzdadır. | `01-konular-hafta.md` |
| **Senarist** | v1: 40–45 sn'lik, Sav'lı seslendirme metni. v2: konuk kartı ve iki sesli 50–60 sn'lik metin, tek çalıştırmada. Yargılamaz, düşündürür. | `02-metin-<kod>.md` |
| **Doğrulayıcı** | **v1:** sözün aslı ve sahibi, telif, tarih ve olgu iddiaları, kırmızı çizgiler, TDK sorgusu. **v2:** editör; kanca vuruculuğu, dil ve hissiyat, sert ya da yanlış anlaşılabilecek cümle uyarıları, yapay zekâ kalıpları. Net karar verir: hazır / düzeltme gerekli / kullanma. | `02b-dogrulama-<kod>.md` |
| **Ses Yönetmeni** | Metni ElevenLabs ile cümle cümle, tonlu seslendirir; her kelimenin zamanını çıkarır. Yalnızca not verilen cümleyi yeniden üretir. Her videoya müzik seçer (kütüphaneden) ya da besteler. v2'de iki ses. | `ses.wav`, `hizalama.json`, `muzik.mp3` |
| **Görsel Yönetmen** | v1: 5–9 çekimlik sahne sahne akan kurgu. v2: konuşana kesme ve zoom planı, tepkiler, el jestleri, konuk görünümünün motor parametreleri. | `03-gorsel-plan-<kod>.md` |
| **Video Üretici** | Planı motorla **kodla çizer**: kare dizisi, sesli ön izleme, onaydan sonra final ve Instagram için 10 MB altı sürüm. | `film.js`, `onizleme.mp4`, `final.mp4` |
| **Yayıncı** | Anahtar kelimeli açıklama, 3–5 etiket, alt metin, kapak yazısı, paylaşım saati; ayrıca telefon paketi (video, kapak, açıklama bir klasörde). Paylaşmaz. | `05-yayin-<kod>.md` |

Konu avcısı, doğrulayıcı, yayıncı ve ses yönetmeni daha hafif bir modelde (`sonnet`), senarist, görsel yönetmen ve video üretici güçlü modelde çalışır. v2'de konu ve senaryo üretimi dışarıdan (ChatGPT) gelebilir; editör (Doğrulayıcı) her zaman Claude'dadır.

---

## Üretim hattı

```mermaid
flowchart TD
    A["1 · Konu<br/><i>Konu Avcısı</i>"] -->|konu seçilir| B["2 · Metin<br/><i>Senarist</i>"]
    B --> C["2b · Doğrulama / editör<br/><i>Doğrulayıcı</i>"]
    C -->|metin onaylanır| D["3 · Seslendirme yönergesi<br/><i>Ses Yönetmeni</i>"]
    C -->|metin onaylanır| F["3c · Görsel plan<br/><i>Görsel Yönetmen</i>"]
    D -->|yönerge onaylanır| E["3b · Ses + müzik<br/><i>ElevenLabs</i>"]
    E -->|ses onaylanır| G
    F -->|plan onaylanır| G["4 · Ön izleme + kare dizisi<br/><i>Video Üretici</i>"]
    G -->|ön izleme onaylanır| I["4c · Final video"]
    I -->|final onaylanır| Y["5 · Yayın paketi<br/><i>Yayıncı</i>"]
    Y --> J(["Şef paylaşır<br/><i>içerik sahibinin açık onayıyla</i>"])
```

- **Her okun üstünde bir kapı var:** içerik sahibi onaylamadan bir sonraki adım başlamaz.
- **Ses videodan önce gelir.** Video bütün zamanlarını gerçek sesten alır; altyazı, kamera ve hareketler kelimesi kelimesine sese oturur.
- **Revizyonda yalnızca sorunlu yer düzelir:** bir cümlenin tonu beğenilmezse yalnızca o cümle, bir çekim beğenilmezse yalnızca o çekim yeniden üretilir.
- **Kare dizisi ayrı bir kapı değildir;** ön izlemeyle birlikte sunulur.
- **v2'de metin ve konuk kartı tek kapıdır;** ses onayıyla birlikte konuk görseli de görülür.

### Günlük ritim

- Güncel ritim: **günde 1 video, akşam paylaşılır** (21:00–22:00). Hedef günde 2 video: öğlen hafif, akşam derin.
- **Her video yeni bir oturumda yürür;** Şef gün başında `durum.md`'den devam eder.
- Konu haftada bir toplu gelir; günlük işte bu listeden ve `arsiv/saklanan-oneriler.md`'den seçilir.
- Müzik için önce kütüphane ([`motor/muzik/KATALOG.md`](motor/muzik/KATALOG.md)); yeni müzik yalnızca duygu belirgin farklıysa ya da uygun parça yoksa, en fazla 2 denemeyle.

---

## Görsel stiller

Her video bir stille yapılır; stili içerik sahibi söyler, Şef `durum.md`'ye yazar.

| Stil | Kod | Ne için | Dil |
|---|---|---|---|
| **Hemdem Minyatür** | `style: 'minyatur'` | v1 | Osmanlı minyatür ve tezhip geleneği: düz pigment, kalın kontur, kandil ışığıyla uyanan altın varak, sahne sahne akan çekimler, altın gökyüzünde anılar |
| **Hemdem Crayon** | `style: 'crayon'` | v1 | Minyatür motorunun üstünde mum boya dokusu; çekim, geçiş ve altyazı kodu ortak |
| **Kesik Kâğıt** | `Stil: Kesik Kâğıt` | v2 | Kesilmiş kâğıt katmanları: sabit terapi odası, frontal kompozisyon, konuşana tek karakterli yüz zoom'u, ayrı ağız parçası, hayal bulutları |

Eski **Hemdem Eskiz** motoru yalnızca ilk videolar için durur. Stil referansları ve lisans notları: [`tasarim/REFERANSLAR.md`](tasarim/REFERANSLAR.md).

---

## Motor

Videolar bir video düzenleyiciyle değil, **kodla** üretilir: her film bir JavaScript dosyasıdır, motor onu Chrome'da kare kare çizip MP4'e çevirir (Node, Chrome, ffmpeg).

| Dosya | Görevi |
|---|---|
| [`motor/minyatur.js`](motor/minyatur.js) | Minyatür çizim kütüphanesi: pigment, altın varak, figürler, mekân öğeleri, kamera, çekimler ve geçişler, kartuş, altyazı |
| [`motor/crayon.js`](motor/crayon.js) | Mum boya katmanı |
| [`motor/kesik-kagit.js`](motor/kesik-kagit.js) | Kesik Kâğıt: terapi odası, danışman ve konuk, kadrajlar, tepki ve el jestleri, ağız parçası |
| [`motor/kesik-kagit-hayal.js`](motor/kesik-kagit-hayal.js) | Hayal bulutu ve zoom-out geçişleri |
| [`motor/render.js`](motor/render.js) | Film dosyasını Chrome'da çizer; tek kare (PNG) ya da video (MP4) |
| [`motor/ses-uret.js`](motor/ses-uret.js) | ElevenLabs ile cümle cümle tonlu seslendirme; kelime zamanları (`hizalama.json`) |
| [`motor/muzik-uret.js`](motor/muzik-uret.js) | ElevenLabs Music ile sözsüz solo ud ve piyano |
| [`motor/birlestir.js`](motor/birlestir.js) | Görüntü, ses ve müziği birleştirir; müziği ölçüp sesin altına oturtur, son karışım −14 LUFS |

Bir filmin iskeleti:

```js
window.FILM = {
  style: 'minyatur',
  subs: 'ses',            // altyazılar sesin kelime zamanlarından otomatik
  render(g, t, M) {
    M.cekimler(g, t, [
      { a: 0,          b: M.c(5).bas, ciz: oda, gecis: { tur: 'esles' } },
      { a: M.c(5).bas, b: M.c(6).bas, ciz: ani, gecis: { tur: 'silme', on: 'servi' } },
      { a: M.c(6).bas, b: 99,         ciz: kahvehane },
    ]);
  },
};
```

`M.c(5).bas` = 5. cümlenin söylendiği saniye. Hiçbir zaman elle yazılmaz. Ayrıntılı kılavuz: [`motor/README.md`](motor/README.md).

`atolye/` klasöründeki yerel sayfa, agent'ları çalışırken gösterir; `youtube-intro/` kanalın intro videosunun kaynağıdır.

---

## Hafıza ve öğrenme

| Dosya | İçeriği |
|---|---|
| [`MARKA.md`](MARKA.md) | Marka rehberi: kimlik, ton, reels iskeleti, kırmızı çizgiler, görsel kimlik, Hemdem v2. Bütün agent'ların ortak pusulası |
| [`sef-kriterleri.md`](sef-kriterleri.md) | Şef'in her adımı değerlendirdiği kriterler (🔴 kırmızı çizgiler) |
| [`arsiv/dersler.md`](arsiv/dersler.md) | **Ders defteri:** kalıcı kararlar ve hatalardan çıkan dersler. Bir ders ancak ilgili talimat dosyasına işlenince "işlendi" sayılır |
| [`arsiv/islenen-konular.md`](arsiv/islenen-konular.md) | İşlenen konular; tekrarı önler |
| [`arsiv/savlar.md`](arsiv/savlar.md) | Yayınlanan her videonun Sav'ı ve kapanışı; ileride kitap ve ürün için |
| [`arsiv/olcumler.md`](arsiv/olcumler.md) | Her videonun ~48. saatteki Instagram rakamları (geçilme, izlenme süresi, gönderme, kaydetme); her 5 videoda bir özetlenir |
| [`arsiv/saklanan-oneriler.md`](arsiv/saklanan-oneriler.md) | İçerik sahibinin ertesi güne bıraktığı konular |
| [`arsiv/hafta-plani.md`](arsiv/hafta-plani.md) | Haftanın konuları ve kancaları |
| [`arsiv/hemdem-v2-konular.md`](arsiv/hemdem-v2-konular.md) | v2 konu havuzu |

---

## Klasör yapısı

```
instagram-reels-pipeline/
├── CLAUDE.md               proje talimatı (ana oturum her zaman Şef'tir)
├── MARKA.md                marka rehberi
├── sef-kriterleri.md       değerlendirme kriterleri
├── .claude/
│   ├── agents/             yedi uzman agent
│   └── skills/sef/         Şef
├── motor/                  kodla video, ses ve müzik üretimi; müzik kataloğu
├── arsiv/                  ders defteri, konular, savlar, ölçümler
├── atolye/                 agent'ları çalışırken gösteren yerel sayfa
├── tasarim/                stil denemeleri ve referanslar
├── youtube-intro/          kanal intro'su
├── docs/ornek-V15/         bu README'deki örnek görseller
└── gunluk/<tarih>/         her günün üretimi (depoda yok)
```

---

## Kurulum

Gerekenler: [Claude Code](https://claude.com/claude-code), Node.js 20+, Google Chrome (ya da Edge), ffmpeg, bir ElevenLabs hesabı (seslendirme ve müzik için).

```bash
git clone https://github.com/cobanhuseyinbahadir/instagram-reels-pipeline.git
cd instagram-reels-pipeline/motor
npm install
```

ElevenLabs anahtarı koda ya da dosyaya yazılmaz; Windows'ta kullanıcı ortam değişkeni olarak tutulur:

```powershell
[Environment]::SetEnvironmentVariable('ELEVENLABS_API_KEY', 'sk_...', 'User')
```

Sonra proje klasöründe Claude Code'u açıp Şef'e seslenmek yeterli:

```
/sef günü başlat
```

---

## Depoda olmayanlar

Günlük üretim klasörü (`gunluk/`), ses, video ve görsel dosyaları ile API anahtarı bilerek depoya konmaz (bkz. [`.gitignore`](.gitignore)). Tek istisna `docs/` klasörüdür: README'deki örnek görseller orada durur. Medya dosyaları bilgisayarda kalır ve film dosyalarından yeniden üretilebilir.

<div align="center">

*Hemdem sorar, söylemez.*

</div>
