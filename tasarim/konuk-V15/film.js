// V15 konuk önizleme (Arda, 17) — sentetik zamanlar, yalnızca görünüm denemesi.
window.FILM = {
  style: 'kesik-kagit', subs: 'ses', kapanis: 2.5, subKapat: false, seed: 15,
  konuk: {
    ad: 'Arda', cinsiyet: 'erkek', ten: 'bugday',
    sac: { stil: 'kisa-kivircik', renk: 'siyah' },
    ust: { tur: 'kapusonlu', renk: '#B4B6BA', kol: 'uzun' },
    alt: { tur: 'pantolon', renk: 'siyah' },
    ayakkabi: 'siyah',
    aksesuar: ['kulaklik-kulak', 'okul-cantasi-yer'],   // kulakta tek beyaz kapsül, ayak dibinde okul çantası
    elAcik: true, poz: 'cokuk', bacakSallan: true, kas: 'duz', agiz: 'dusuk',
  },
  plan: [
    { t0: 0, kadraj: 'genis', gecis: 'kesme', yaklas: .02 },
    { t0: 3.1, kadraj: 'konuk-yakin', gecis: 'kesme' },
    { t0: 9.2, kadraj: 'konuk-yakin', gecis: 'kesme' },
  ],
  tepki: [{ kim: 'konuk', t0: 9.2, t1: 13, agiz: 'uzgun' }],
};
