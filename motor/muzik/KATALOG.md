# Hemdem — Ud müzik kütüphanesi

Hemdem müziği sözsüz ve perkusyonsuzdur; ud taksimi (aşağıdaki tablo) ya da 26 Kasım'dan itibaren telifsiz kütüphane parçaları (en alttaki bölüm). Ud-ninni parçası bayıcı bulundu: son çare. Her videoya yeni parça üretmek yerine önce bu kataloğa bakılır; duygu uyuyorsa parça yeniden kullanılır (içerik sahibinin kararı, 16 Kasım 2026: "Konu çok farklı değilse eskisini kullanabilirsin").

**Seçim:** parçanın süresi videodan (`toplamSure` + kapanış payı) kısa olmamalı. Uzunsa `birlestir.js` videoda keser, girişte solar, çıkışta 2 sn solar. Duygu belirgin farklıysa ya da uygun parça yoksa yeni üretilir (en fazla 2 deneme, `--sure` videodan ~5 sn uzun); iyi çıkan parça buraya eklenir (dosya adı: `ud-<duygu>-<tempo>-<sn>s.mp3`).

| Dosya | Duygu | Tempo | Süre | LUFS | LRA | Kullanıldığı videolar | Not |
|---|---|---|---|---|---|---|---|
| `ud-sicak-ninni-53s.mp3` | sıcak, şefkatli, ninni gibi | çok yavaş | 53.1 sn | -13.6 | 9.9 | 2026-11-16 Z1 (babaannenin defteri), 2026-11-17 Z7 (Elalem ne der?), 2026-11-18 K2 (sıla), 2026-11-20 Z19 (mesaj bekleyen), 2026-11-20 Z2 (uzatılmış 80.6 sn sürüm), 2026-11-21 K4 (kuchisabishii), 2026-11-21 Z3 (sevinçten ağlamak), 2026-11-23 Ö (şakirt), 2026-11-26 V17 (buraya niye geldim?) | Kesintisiz çalar, sona kadar solmaz, son cümle havada kalır. Kaynak: `gunluk/2026-11-16/04-video-Z1/muzik.mp3` (= muzik-v6) |
| `ud-isikli-hafif-53s.mp3` | hafif, ışıklı, gülümseten; ortada kısa düşünceli an | orta-yavaş | 53.1 sn | -16.0 | 14.7 | 2026-11-17 K4 (yadigâr), 2026-11-18 Z8 (cute aggression) | LRA yüksek, 8.8 / 26.5 / 48.0 sn civarında kısa sessiz boşluklar var. Kaynak: `gunluk/2026-11-17/04-video-K4/muzik-v2.mp3` |
| `piyano-yalin-80s.mp3` | yalnızlık, içe dönük, hafif buruk ama sıcak; seyrek notalı yalın solo piyano (Hemdem v2 terapi odası) | çok yavaş | 80.0 sn | -17.3 | 9.1 | 2026-11-25 V13 (kalabalığın içinde yalnızlık), 2026-11-25 V14 (onay arayışı) | Başta ~2.2 sn sessizlik (karışımda kesilir); her cümlenin ilk vuruşu sivri atak. Kaynak: `gunluk/2026-11-25/04-video-V13/muzik-piyano-v1.mp3` |

## Telifsiz kütüphane (Pixabay, 26 Kasım 2026)

İçerik sahibi: ud-ninni parçası bayıcı, uyutuyor; 9 videoda tekrarlandı. **Soft ama uyutmayan** müzik isteniyor; enstrüman ud ya da piyanoyla sınırlı değil. Aşağıdaki parçalar içerik sahibinin seçimidir (Pixabay Content License: ticari kullanım serbest, atıf gerekmez; bazı parçalar yine de Content ID iddiası alabilir, iddia gelirse lisans gösterilir). Dosyalar `motor/muzik/telifsiz/`. Ölçümler 26 Kasım. **Dinleme notu (duygu/tempo) içerik sahibi ve Şef ilk kullanımda doldurur.**

| Dosya | Sanatçı / ad | Kaynak sayfa | Süre | LUFS | LRA | Not (etiket) | Kullanıldığı videolar |
|---|---|---|---|---|---|---|---|
| `telifsiz/paulyudin-inspirational-508965.mp3` | PaulYudin, Inspirational | pixabay.com/music/modern-classical-inspirational-508965/ | 105.7 sn | -14.0 | 1.8 | modern classical, zarif, hayalî; çok düz dinamik | — |
| `telifsiz/leberch-inspirational-piano-609437.mp3` | leberch, Inspirational Piano | pixabay.com/music/small-drama-inspirational-piano-609437/ | 130.0 sn | -22.2 | 5.7 | piyano; sessiz (karışımda LUFS düşük) | — |
| `telifsiz/luminewave-this-is-home-637005.mp3` | LumineWave, This Is Home | pixabay.com/music/beautiful-plays-this-is-home-637005/ | 72.0 sn | -14.4 | 11.7 | modern classical, zarif; dinamik yüksek, dikkat | — |
| `telifsiz/the_mountain-calm-637119.mp3` | The_Mountain, Calm | pixabay.com/music/orchestral-calm-637119/ | 154.3 sn | -10.3 | 5.3 | orkestral, build-up/epic etiketli: ilerleyen, daha dramatik; çok yüksek (-10.3) | — |
| `telifsiz/andriig-calm-calm-music-632887.mp3` | andriig, Calm - Calm Music | pixabay.com/music/acoustic-group-calm-calm-music-632887/ | 135.1 sn | -12.9 | 5.1 | akustik grup, folk | — |
| `telifsiz/andriig-calm-calm-music-572282.mp3` | andriig, Calm - Calm Music | pixabay.com/music/folk-calm-calm-music-572282/ | 129.1 sn | -17.1 | 9.8 | folk, akustik | — |
| `telifsiz/andriig-calm-calm-music-618660.mp3` | andriig, Calm - Calm Music | pixabay.com/music/acoustic-group-calm-calm-music-618660/ | 127.0 sn | -14.3 | 3.9 | akustik grup, folk | — |

**Kural (26 Kasım):** Aynı parça art arda iki videoda kullanılmaz; eski ud-ninni parçası listenin sonuna düşer, yalnızca duygu özellikle ninni gerektiriyorsa seçilir. Telifsiz parça seçilirse `birlestir.js` videoya göre keser; uzun parçalar (100+ sn) bu yüzden uygundur.

Boş duygular (ihtiyaç doğunca üretilir): hüzünlü-özlem, merak/hafif gerilim, hafif ve ışıklı (K videoları), ağır-yüzleşme.
