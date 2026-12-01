// konuk çeşitliliği denemesi (dar) — yalnızca görünüm, sentetik tek cümle.
window.FILM = {
  style: 'kesik-kagit', kapanis: 2.5, seed: 27, duration: 15,
  cumleler: [{ no: 1, konusmaci: 'danisman', bas: 20, son: 21, kelimeler: [] }],
  konuk: { ad: 'Kerem', cinsiyet: 'erkek', ten: 'esmer', yuz: 'ucgen-cene',
    sac: { stil: 'kel', renk: '#2B1A12' }, yasCizgi: 'orta', burun: 'iri', kas: 'ince-kavis',
    ust: { tur: 'tisort', renk: '#3E8E6B', kol: 'kisa' }, alt: { tur: 'pantolon', renk: '#26324A', kesim: 'dar' }, ayakkabi: '#E8DCC0', corapAlt: '#E9E2D0',
    aksesuar: ['keci', 'biyik-kalin', 'gozluk'], gozlukTur: 'kalin-kare', poz: 'rahat', agiz: 'duz' },
  plan: [
    { t0: 0, kadraj: 'genis', gecis: 'kesme', yaklas: .02 },
    { t0: 1.2, kadraj: 'konuk-yakin', gecis: 'kesme' },
  ],
};
