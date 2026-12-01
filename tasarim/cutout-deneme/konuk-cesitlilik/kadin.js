// konuk çeşitliliği denemesi (kadin) — yalnızca görünüm, sentetik tek cümle.
window.FILM = {
  style: 'kesik-kagit', kapanis: 2.5, seed: 27, duration: 15,
  cumleler: [{ no: 1, konusmaci: 'danisman', bas: 20, son: 21, kelimeler: [] }],
  konuk: { ad: 'Hale', cinsiyet: 'kadin', ten: 'acik', yuz: 'genis-yanak',
    sac: { stil: 'uzun', renk: '#5A3A22', beyaz: 'sakak' }, yasCizgi: 'orta', burun: 'kucuk', kas: 'yay',
    ust: { tur: 'bluz', renk: '#D98A8A', kol: 'uzun' }, alt: { tur: 'pantolon', renk: '#6B4A7A', kesim: 'klasik' }, ayakkabi: '#2A2523', poz: 'rahat', agiz: 'duz' },
  plan: [
    { t0: 0, kadraj: 'genis', gecis: 'kesme', yaklas: .02 },
    { t0: 1.2, kadraj: 'konuk-yakin', gecis: 'kesme' },
  ],
};
