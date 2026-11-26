// Hemdem v2 — Kesik Kâğıt örnek film (V4 konuğu: Kaan, 27). Sessiz test; zamanlar yanındaki SENTETİK hizalama.json'dan.
// Çalıştırma (motor/ klasöründen):
//   node render.js ornekler/kesik-kagit/film.js --still 0.1 --out kare.png
//   node render.js ornekler/kesik-kagit/film.js --scale 0.5 --fps 24 --out onizleme.mp4 [--voice ses.wav --music muzik.mp3]
window.FILM = {
  style: 'kesik-kagit',
  subs: 'ses',            // altyazılar hizalama.json'dan (parşömen bant, minyatürle ortak)
  kapanis: 2.5,
  subKapat: false,
  seed: 11,
  konuk: {
    ad: 'Kaan', cinsiyet: 'erkek', ten: 'bugday',
    sac: { stil: 'kisa-dagin', renk: 'koyu-kahve' },                       // kısa, koyu kahverengi, hafif dağınık
    ust: { tur: 'bomber', renk: 'koyu-bordo', ic: 'tisort-beyaz', kol: 'uzun' },   // fermuarı yarı açık bomber; altında beyaz yuvarlak yaka tişört
    alt: { tur: 'pantolon', renk: 'koyu-gri' },
    ayakkabi: '#CFC8B8',
    aksesuar: ['kulaklik-boyun', 'telefon-diz'],                           // boynunda siyah kulaklık, dizinde ekranı kapalı telefon
    poz: 'one-egik',                                                       // hafif öne eğik, dirsekler dizde
    kas: 'kaygili', agiz: 'dusuk',
  },
  plan: 'oto',            // ya da elle: [{ t0: 0, kadraj: 'konuk', giris: [0.3, 1.2] }, { t0: 12.5, kadraj: 'danisman' }, ...]
  // el: [{ kim: 'danisman', t0: 14, t1: 17 }],   // elle jest (varsayılan: jest yok; yalnızca anahtar cümlede, az)
  // tepki: [{ kim: 'konuk', t0: 20, t1: 22, agiz: 'gulumse' }, { kim: 'konuk', t0: 30, t1: 30.6, tur: 'ege' }],
};
